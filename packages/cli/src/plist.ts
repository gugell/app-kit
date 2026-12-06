// LSApplicationQueriesSchemes in an XML Info.plist, edited as text so the rest of the file (its
// indentation, its comments) stays as the app wrote it.

const BLOCK = /(<key>LSApplicationQueriesSchemes<\/key>\s*)(<array\s*\/>|<array>([\s\S]*?)<\/array>)/

/** iOS reads at most 50 entries of LSApplicationQueriesSchemes; the rest are ignored. */
export const IOS_QUERY_LIMIT = 50

const escapeXml = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

const unescapeXml = (value: string): string =>
  value.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')

/** The whitespace a line starts with, up to `index`. */
function indentAt(text: string, index: number): string {
  const lineStart = text.lastIndexOf('\n', index - 1) + 1
  return /^[ \t]*/.exec(text.slice(lineStart, index))?.[0] ?? ''
}

function renderArray(schemes: string[], indent: string): string {
  if (schemes.length === 0) return '<array/>'
  const step = indent.includes('\t') || indent === '' ? '\t' : '  '
  const rows = schemes.map((scheme) => `${indent}${step}<string>${escapeXml(scheme)}</string>`)
  return `<array>\n${rows.join('\n')}\n${indent}</array>`
}

/** The schemes the plist declares, in its order. */
export function plistSchemes(xml: string): string[] {
  const match = BLOCK.exec(xml)
  if (!match) return []
  return [...(match[3] ?? '').matchAll(/<string>([^<]*)<\/string>/g)].map((m) => unescapeXml((m[1] ?? '').trim()))
}

/** The plist with exactly these schemes in LSApplicationQueriesSchemes (added before the top dict closes when absent). */
export function withPlistSchemes(xml: string, schemes: string[]): string {
  const match = BLOCK.exec(xml)
  if (match) {
    const indent = indentAt(xml, match.index)
    return `${xml.slice(0, match.index)}${match[1]}${renderArray(schemes, indent)}${xml.slice(match.index + match[0].length)}`
  }
  const close = xml.lastIndexOf('</dict>')
  if (close < 0) throw new Error('This Info.plist has no top-level <dict>.')
  const firstKey = xml.indexOf('<key>')
  const indent = firstKey >= 0 ? indentAt(xml, firstKey) : '\t'
  const lineStart = xml.lastIndexOf('\n', close - 1) + 1
  const block = `${indent}<key>LSApplicationQueriesSchemes</key>\n${indent}${renderArray(schemes, indent)}\n`
  return `${xml.slice(0, lineStart)}${block}${xml.slice(lineStart)}`
}
