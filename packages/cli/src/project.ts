import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { NitroAppField } from './types'

const NOT_A_TARGET = new Set(['Pods', 'build', 'DerivedData'])

/** The app's Info.plist, relative to the app: configured, else the only `ios/<target>/Info.plist`. Null without an ios/ folder. */
export function findInfoPlist(appDir: string, config: NitroAppField | undefined): string | null {
  if (config?.ios?.infoPlist) return config.ios.infoPlist
  const iosDir = join(appDir, 'ios')
  if (!existsSync(iosDir)) return null
  const found = readdirSync(iosDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && !NOT_A_TARGET.has(entry.name))
    .filter((entry) => !/\.(xcodeproj|xcworkspace)$/.test(entry.name))
    .map((entry) => join('ios', entry.name, 'Info.plist'))
    .filter((file) => existsSync(join(appDir, file)))
  if (found.length > 1) {
    throw new Error(
      `Found ${found.join(', ')}. Name the app's one in package.json: "nitroApp": { "ios": { "infoPlist": "..." } }.`,
    )
  }
  return found[0] ?? null
}

/** The app's AndroidManifest.xml, relative to the app: configured, else the Gradle default. Null when there is none. */
export function findManifest(appDir: string, config: NitroAppField | undefined): string | null {
  if (config?.android?.manifest) return config.android.manifest
  const file = join('android', 'app', 'src', 'main', 'AndroidManifest.xml')
  return existsSync(join(appDir, file)) ? file : null
}
