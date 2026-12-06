import { describe, expect, it } from 'vitest'
import {
  ANDROID_QUERY_SCHEMES,
  IOS_QUERY_SCHEMES,
  NavigationApp,
  buildAddressAppUrl,
  buildAppUrl,
  type AppPlatform,
} from '../src'

const schemeOf = (url: string) => url.slice(0, url.indexOf(':'))

// A scheme missing here is not a build error: Android 11+ and iOS both answer "can't open" for an
// undeclared scheme, so the app silently disappears from the picker on a device that has it.
describe('package visibility declarations', () => {
  it.each([
    ['android', ANDROID_QUERY_SCHEMES],
    ['ios', IOS_QUERY_SCHEMES],
  ] as const)('declares every scheme the deep links use on %s', (platform: AppPlatform, declared) => {
    const produced = new Set(
      Object.values(NavigationApp)
        .flatMap((app) => [
          buildAppUrl(app, { destination: { lat: 0, lng: 0 } }, platform),
          buildAddressAppUrl(app, { address: 'Stephansplatz 1, Wien' }, platform),
        ])
        .filter((url): url is string => url !== null)
        .map(schemeOf)
        // http(s) URLs are opened, never probed for a specific app.
        .filter((scheme) => scheme !== 'http' && scheme !== 'https'),
    )
    expect([...produced].filter((scheme) => !declared.includes(scheme))).toEqual([])
  })
})
