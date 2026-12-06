// Android <queries> in an AndroidManifest.xml. What the CLI adds goes in one block between two
// marker comments, so a second `install` replaces it instead of piling up, and the app's own
// <queries> stay as written.
import type { AndroidQueries } from './types'

export const MANAGED_START =
  '<!-- nitro-app: queries (written by `nitro-app install`; list yours in package.json nitroApp.queries) -->'
export const MANAGED_END = '<!-- /nitro-app -->'

/** Android queries with both lists present. */
export interface ManifestQueries {
  schemes: string[]
  packages: string[]
}

const MANAGED = new RegExp(`[ \\t]*${escapeRegExp(MANAGED_START)}[\\s\\S]*?${escapeRegExp(MANAGED_END)}[ \\t]*\\n?`)

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** The schemes and packages every <queries> element in the manifest declares. */
export function manifestQueries(xml: string): ManifestQueries {
  const schemes: string[] = []
  const packages: string[] = []
  for (const block of xml.matchAll(/<queries>([\s\S]*?)<\/queries>/g)) {
    const body = block[1] ?? ''
    for (const m of body.matchAll(/android:scheme="([^"]+)"/g)) if (m[1] && !schemes.includes(m[1])) schemes.push(m[1])
    for (const m of body.matchAll(/<package\s+android:name="([^"]+)"/g))
      if (m[1] && !packages.includes(m[1])) packages.push(m[1])
  }
  return { schemes, packages }
}

/** The manifest without the CLI's block. */
export function withoutManagedQueries(xml: string): string {
  return xml.replace(MANAGED, '')
}

function renderBlock(queries: AndroidQueries, indent: string): string {
  const step = indent.includes('\t') ? '\t' : '  '
  const rows = [
    ...(queries.schemes ?? []).map(
      (scheme) =>
        `${indent}${step}<intent><action android:name="android.intent.action.VIEW" /><data android:scheme="${scheme}" /></intent>`,
    ),
    ...(queries.packages ?? []).map((name) => `${indent}${step}<package android:name="${name}" />`),
  ]
  return `${indent}${MANAGED_START}\n${indent}<queries>\n${rows.join('\n')}\n${indent}</queries>\n${indent}${MANAGED_END}\n`
}

/** The manifest with the CLI's block holding exactly these queries (no block when both lists are empty). */
export function withManagedQueries(xml: string, queries: AndroidQueries): string {
  const base = withoutManagedQueries(xml)
  if ((queries.schemes ?? []).length === 0 && (queries.packages ?? []).length === 0) return base
  const anchor = base.search(/<application[\s>]/)
  const at = anchor >= 0 ? anchor : base.lastIndexOf('</manifest>')
  if (at < 0) throw new Error('This AndroidManifest.xml has no <manifest> element.')
  const lineStart = base.lastIndexOf('\n', at - 1) + 1
  const indent = anchor >= 0 ? (/^[ \t]*/.exec(base.slice(lineStart, at))?.[0] ?? '  ') : '  '
  return `${base.slice(0, lineStart)}${renderBlock(queries, indent)}${base.slice(lineStart)}`
}
