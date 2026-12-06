import { describe, expect, it } from 'vitest'
import pkg from '../package.json'
import { SHARE_ANDROID_QUERY_PACKAGES, SHARE_ANDROID_QUERY_SCHEMES, SHARE_IOS_QUERY_SCHEMES } from '../src/targets'

// `nitro-app install` reads this package.json field, not the code: keep the two the same.
describe('nitroApp.queries in package.json', () => {
  it('lists exactly the schemes and packages the share targets probe', () => {
    expect(pkg.nitroApp.queries).toEqual({
      ios: [...SHARE_IOS_QUERY_SCHEMES],
      android: { schemes: [...SHARE_ANDROID_QUERY_SCHEMES], packages: [...SHARE_ANDROID_QUERY_PACKAGES] },
    })
  })
})
