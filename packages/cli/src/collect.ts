import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { AppQueries, NeededQueries, NitroAppField } from './types'

/** A package.json as far as the CLI reads it. */
export interface PackageManifest {
  name?: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
  nitroApp?: NitroAppField
}

export function readManifest(dir: string): PackageManifest {
  return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as PackageManifest
}

/** Node's lookup: `node_modules/<name>` in this folder or any folder above it. */
export function findPackageDir(name: string, fromDir: string): string | null {
  let dir = fromDir
  for (;;) {
    const candidate = join(dir, 'node_modules', name)
    if (existsSync(join(candidate, 'package.json'))) return realpathSync(candidate)
    const parent = dirname(dir)
    if (parent === dir) return null
    dir = parent
  }
}

function add(map: Map<string, string[]>, values: string[] | undefined, from: string): void {
  for (const value of values ?? []) {
    const by = map.get(value)
    if (by) {
      if (!by.includes(from)) by.push(from)
    } else map.set(value, [from])
  }
}

function addQueries(needed: NeededQueries, queries: AppQueries | undefined, from: string): void {
  add(needed.ios, queries?.ios, from)
  add(needed.androidSchemes, queries?.android?.schemes, from)
  add(needed.androidPackages, queries?.android?.packages, from)
}

const dependencyNames = (manifest: PackageManifest, withDev: boolean): string[] => [
  ...Object.keys(manifest.dependencies ?? {}),
  ...Object.keys(manifest.optionalDependencies ?? {}),
  ...(withDev ? Object.keys(manifest.devDependencies ?? {}) : []),
]

/**
 * Every query the app needs: its own `nitroApp.queries`, then those of every package it depends
 * on, directly or not (a pack's catalog is a dependency of the pack). In dependency order.
 */
export function collectQueries(appDir: string): NeededQueries {
  const needed: NeededQueries = { ios: new Map(), androidSchemes: new Map(), androidPackages: new Map() }
  const app = readManifest(appDir)
  addQueries(needed, app.nitroApp?.queries, app.name ?? 'the app')

  const seen = new Set<string>()
  const queue = dependencyNames(app, true).map((name) => ({ name, from: appDir }))
  while (queue.length > 0) {
    const next = queue.shift()
    if (!next) break
    const dir = findPackageDir(next.name, next.from)
    if (!dir || seen.has(dir)) continue
    seen.add(dir)
    const manifest = readManifest(dir)
    addQueries(needed, manifest.nitroApp?.queries, manifest.name ?? next.name)
    for (const name of dependencyNames(manifest, false)) queue.push({ name, from: dir })
  }
  return needed
}
