import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { collectQueries, readManifest } from './collect'
import { manifestQueries, withManagedQueries, withoutManagedQueries } from './manifest'
import { IOS_QUERY_LIMIT, plistSchemes, withPlistSchemes } from './plist'
import { findInfoPlist, findManifest } from './project'
import type { AppReport, FileReport, MissingEntry, NeededQueries, RunOptions } from './types'

function missingFrom(needed: Map<string, string[]>, present: string[]): MissingEntry[] {
  return [...needed].filter(([value]) => !present.includes(value)).map(([value, neededBy]) => ({ value, neededBy }))
}

function checkIos(appDir: string, file: string | null, needed: NeededQueries, write: boolean): FileReport {
  const report: FileReport = {
    platform: 'ios',
    file,
    needed: needed.ios.size,
    missing: [],
    written: false,
    warnings: [],
  }
  if (!file) return report
  const path = join(appDir, file)
  const xml = readFileSync(path, 'utf8')
  if (xml.startsWith('bplist')) {
    throw new Error(`${file} is a binary plist. Convert it to XML first: plutil -convert xml1 ${file}`)
  }
  const present = plistSchemes(xml)
  report.missing = missingFrom(needed.ios, present)
  const total = present.length + report.missing.length
  if (total > IOS_QUERY_LIMIT) {
    report.warnings.push(
      `${total} schemes: iOS reads only the first ${IOS_QUERY_LIMIT} of LSApplicationQueriesSchemes.`,
    )
  }
  if (write && report.missing.length > 0) {
    writeFileSync(path, withPlistSchemes(xml, [...present, ...report.missing.map((m) => m.value)]))
    report.written = true
  }
  return report
}

function checkAndroid(appDir: string, file: string | null, needed: NeededQueries, write: boolean): FileReport {
  const size = needed.androidSchemes.size + needed.androidPackages.size
  const report: FileReport = { platform: 'android', file, needed: size, missing: [], written: false, warnings: [] }
  if (!file) return report
  const path = join(appDir, file)
  const xml = readFileSync(path, 'utf8')
  const present = manifestQueries(xml)
  report.missing = [
    ...missingFrom(needed.androidSchemes, present.schemes),
    ...missingFrom(needed.androidPackages, present.packages),
  ]
  if (write && report.missing.length > 0) {
    // The block holds what the app's own <queries> don't: rewrite it from the needs, not appended to.
    const own = manifestQueries(withoutManagedQueries(xml))
    const block = {
      schemes: [...needed.androidSchemes.keys()].filter((s) => !own.schemes.includes(s)),
      packages: [...needed.androidPackages.keys()].filter((p) => !own.packages.includes(p)),
    }
    writeFileSync(path, withManagedQueries(xml, block))
    report.written = true
  }
  return report
}

/** `doctor` (write: false) or `install` (write: true) for one app. */
export function checkApp({ appDir, write }: RunOptions): AppReport {
  const config = readManifest(appDir).nitroApp
  const needed = collectQueries(appDir)
  return {
    appDir,
    files: [
      checkIos(appDir, findInfoPlist(appDir, config), needed, write),
      checkAndroid(appDir, findManifest(appDir, config), needed, write),
    ],
  }
}

/** True when nothing is missing (after `install`, when everything missing was written). */
export const isComplete = (report: AppReport): boolean =>
  report.files.every((file) => file.missing.length === 0 || file.written)
