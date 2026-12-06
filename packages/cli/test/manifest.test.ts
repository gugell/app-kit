import { describe, expect, it } from 'vitest'
import { MANAGED_START, manifestQueries, withManagedQueries } from '../src'

const manifest = (queries: string): string =>
  `<manifest xmlns:android="http://schemas.android.com/apk/res/android">\n${queries}  <application android:label="App">\n  </application>\n</manifest>\n`

const own =
  '  <queries>\n    <intent><action android:name="android.intent.action.VIEW" /><data android:scheme="geo" /></intent>\n    <package android:name="com.waze" />\n  </queries>\n'

describe('AndroidManifest.xml', () => {
  it('reads every <queries> element', () => {
    expect(manifestQueries(manifest(own))).toEqual({ schemes: ['geo'], packages: ['com.waze'] })
    expect(manifestQueries(manifest(''))).toEqual({ schemes: [], packages: [] })
  })

  it('writes one managed block before <application>, and replaces it on the next run', () => {
    const once = withManagedQueries(manifest(own), { schemes: ['waze'], packages: [] })
    expect(once).toContain(
      `${own}  ${MANAGED_START}\n  <queries>\n    <intent><action android:name="android.intent.action.VIEW" /><data android:scheme="waze" /></intent>\n  </queries>`,
    )
    const twice = withManagedQueries(once, { schemes: ['waze', 'tg'], packages: ['org.telegram.messenger'] })
    expect(twice.split(MANAGED_START)).toHaveLength(2)
    expect(manifestQueries(twice)).toEqual({
      schemes: ['geo', 'waze', 'tg'],
      packages: ['com.waze', 'org.telegram.messenger'],
    })
  })

  it('drops the block when nothing is left for it', () => {
    const once = withManagedQueries(manifest(own), { schemes: ['waze'] })
    expect(withManagedQueries(once, { schemes: [], packages: [] })).toBe(manifest(own))
  })
})
