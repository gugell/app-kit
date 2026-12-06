import { describe, expect, it } from 'vitest'
import { plistSchemes, withPlistSchemes } from '../src'

const plist = (body: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<plist version="1.0">\n<dict>\n\t<key>CFBundleName</key>\n\t<string>App</string>\n${body}</dict>\n</plist>\n`

describe('Info.plist', () => {
  it('reads the declared schemes', () => {
    const xml = plist(
      '\t<key>LSApplicationQueriesSchemes</key>\n\t<array>\n\t\t<string>waze</string>\n\t\t<string>uber</string>\n\t</array>\n',
    )
    expect(plistSchemes(xml)).toEqual(['waze', 'uber'])
    expect(plistSchemes(plist(''))).toEqual([])
    expect(plistSchemes(plist('\t<key>LSApplicationQueriesSchemes</key>\n\t<array/>\n'))).toEqual([])
  })

  it("adds the key before the top dict closes, in the file's indentation", () => {
    expect(withPlistSchemes(plist(''), ['waze'])).toBe(
      plist('\t<key>LSApplicationQueriesSchemes</key>\n\t<array>\n\t\t<string>waze</string>\n\t</array>\n'),
    )
  })

  it('rewrites only the array, leaving comments and the rest alone', () => {
    const before = plist(
      '\t<!-- ours -->\n\t<key>LSApplicationQueriesSchemes</key>\n\t<array>\n\t\t<string>waze</string>\n\t</array>\n',
    )
    const after = withPlistSchemes(before, ['waze', 'tg'])
    expect(after).toBe(
      plist(
        '\t<!-- ours -->\n\t<key>LSApplicationQueriesSchemes</key>\n\t<array>\n\t\t<string>waze</string>\n\t\t<string>tg</string>\n\t</array>\n',
      ),
    )
    expect(withPlistSchemes(plist('\t<key>LSApplicationQueriesSchemes</key>\n\t<array/>\n'), ['a&b'])).toContain(
      '<string>a&amp;b</string>',
    )
  })
})
