import { describe, expect, it } from 'vitest'
import pkg from '../package.json'
import { ANDROID_QUERY_PACKAGES, ANDROID_QUERY_SCHEMES, IOS_QUERY_SCHEMES } from '../src'

// `nitro-app install` reads this package.json field, not the code: keep the two the same.
describe('nitroApp.queries in package.json', () => {
  it('lists exactly the schemes and packages the catalog probes', () => {
    expect(pkg.nitroApp.queries).toEqual({
      ios: [...IOS_QUERY_SCHEMES],
      android: { schemes: [...ANDROID_QUERY_SCHEMES], packages: [...ANDROID_QUERY_PACKAGES] },
    })
  })
})
