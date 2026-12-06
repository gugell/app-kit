// Yayando's navigation launcher output, frozen before its rules moved here
// (yayando-hybrid plugins/navigation-launcher/src/__frozen__/navigation.frozen.json, copied
// unchanged). Every URL and list must come out byte for byte the same.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  ANDROID_QUERY_PACKAGES,
  ANDROID_QUERY_SCHEMES,
  APP_NAMES,
  IOS_QUERY_SCHEMES,
  NavigationApp,
  buildAppleMapsWebUrl,
  buildAppUrl,
  buildGoogleMapsWebUrl,
  findAvailableApps,
  getWebFallbackUrl,
  type AppPlatform,
  type NavigationOptions,
} from '../src'

const frozen: unknown = JSON.parse(readFileSync(new URL('./fixtures/yayando.frozen.json', import.meta.url), 'utf8'))

const BASE = { destination: { lat: 48.2082, lng: 16.3738 } }
const START = { start: { lat: 48.1986, lng: 16.3695 }, startName: 'Hotel Sacher' }
const NAME = { destinationName: 'Café & Bar / Ö' }
const CASES: Record<string, NavigationOptions> = {
  coords: BASE,
  named: { ...BASE, ...NAME },
  withStart: { ...BASE, ...NAME, ...START },
  driving: { ...BASE, ...NAME, transportMode: 'driving' },
  walking: { ...BASE, ...NAME, transportMode: 'walking' },
  transit: { ...BASE, ...NAME, transportMode: 'transit' },
  bicycling: { ...BASE, ...NAME, transportMode: 'bicycling' },
}
const everyInstalled = async (urls: string[]) => urls.map(() => true)
const presented = async (platform: AppPlatform) =>
  (await findAvailableApps(platform, everyInstalled)).map((row) => row.app)

describe("Yayando's frozen output", () => {
  it('comes out unchanged', async () => {
    const urls = Object.fromEntries(
      Object.entries(CASES).map(([name, options]) => [
        name,
        {
          appleWeb: buildAppleMapsWebUrl(options),
          googleWeb: buildGoogleMapsWebUrl(options),
          apps: Object.fromEntries(
            Object.values(NavigationApp).map((app) => [
              app,
              {
                ios: buildAppUrl(app, options, 'ios'),
                android: buildAppUrl(app, options, 'android'),
                webFallback: getWebFallbackUrl(app, options),
              },
            ]),
          ),
        },
      ]),
    )
    expect({
      names: APP_NAMES,
      iosQuerySchemes: IOS_QUERY_SCHEMES,
      androidQuerySchemes: ANDROID_QUERY_SCHEMES,
      androidQueryPackages: ANDROID_QUERY_PACKAGES,
      presented: { ios: await presented('ios'), android: await presented('android') },
      urls,
    }).toEqual(frozen)
  })
})
