import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { checkApp, formatReport, isComplete } from '../src'

const PLIST =
  '<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">\n<dict>\n\t<key>CFBundleName</key>\n\t<string>App</string>\n</dict>\n</plist>\n'
const MANIFEST =
  '<manifest xmlns:android="http://schemas.android.com/apk/res/android">\n  <application android:label="App">\n  </application>\n</manifest>\n'

function write(file: string, content: unknown): void {
  mkdirSync(join(file, '..'), { recursive: true })
  writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content))
}

let app = ''

// An app with a pack whose catalog is the pack's own dependency, and the app's own extra scheme.
beforeEach(() => {
  app = mkdtempSync(join(tmpdir(), 'nitro-app-'))
  write(join(app, 'package.json'), {
    name: 'my-app',
    dependencies: { pack: '1.0.0', unrelated: '1.0.0' },
    nitroApp: { queries: { ios: ['myapp-partner'] } },
  })
  write(join(app, 'node_modules/pack/package.json'), { name: 'pack', dependencies: { catalog: '1.0.0' } })
  write(join(app, 'node_modules/unrelated/package.json'), { name: 'unrelated' })
  write(join(app, 'node_modules/catalog/package.json'), {
    name: 'catalog',
    nitroApp: { queries: { ios: ['waze', 'uber'], android: { schemes: ['waze'], packages: ['com.ubercab'] } } },
  })
  write(join(app, 'ios/App/Info.plist'), PLIST)
  write(join(app, 'ios/Pods/Target/Info.plist'), PLIST)
  write(join(app, 'android/app/src/main/AndroidManifest.xml'), MANIFEST)
})

describe('nitro-app doctor and install', () => {
  it('finds every scheme, with the package that needs it, through dependencies of dependencies', () => {
    const report = checkApp({ appDir: app, write: false })
    expect(isComplete(report)).toBe(false)
    expect(report.files[0]).toMatchObject({ platform: 'ios', file: 'ios/App/Info.plist', needed: 3, written: false })
    expect(report.files[0]?.missing).toEqual([
      { value: 'myapp-partner', neededBy: ['my-app'] },
      { value: 'waze', neededBy: ['catalog'] },
      { value: 'uber', neededBy: ['catalog'] },
    ])
    expect(formatReport(report)).toContain('waze  (catalog)')
  })

  it('installs what is missing, then doctor passes and a second install changes nothing', () => {
    expect(isComplete(checkApp({ appDir: app, write: true }))).toBe(true)
    const plist = readFileSync(join(app, 'ios/App/Info.plist'), 'utf8')
    const manifest = readFileSync(join(app, 'android/app/src/main/AndroidManifest.xml'), 'utf8')
    expect(plist).toContain('<string>uber</string>')
    expect(manifest).toContain('<package android:name="com.ubercab" />')

    const doctor = checkApp({ appDir: app, write: false })
    expect(isComplete(doctor)).toBe(true)
    expect(formatReport(doctor)).toBe(
      'iOS ios/App/Info.plist: all 3 declared.\nAndroid android/app/src/main/AndroidManifest.xml: all 2 declared.',
    )

    checkApp({ appDir: app, write: true })
    expect(readFileSync(join(app, 'ios/App/Info.plist'), 'utf8')).toBe(plist)
    expect(readFileSync(join(app, 'android/app/src/main/AndroidManifest.xml'), 'utf8')).toBe(manifest)
  })

  it('skips a platform the app does not have', () => {
    rmSync(join(app, 'android'), { recursive: true })
    const report = checkApp({ appDir: app, write: false })
    expect(report.files[1]).toMatchObject({ platform: 'android', file: null, missing: [] })
    expect(formatReport(report)).toContain('Android: no project here, skipped.')
  })

  it('asks for XML when the plist is binary', () => {
    write(join(app, 'ios/App/Info.plist'), 'bplist00\u0000')
    expect(() => checkApp({ appDir: app, write: false })).toThrow(/plutil -convert xml1/)
  })

  it('fails loudly when a configured file is not there', () => {
    write(join(app, 'package.json'), { name: 'my-app', nitroApp: { android: { manifest: 'nowhere.xml' } } })
    expect(() => checkApp({ appDir: app, write: false })).toThrow(/nowhere\.xml/)
  })
})
