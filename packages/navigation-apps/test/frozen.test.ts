// Yayando's navigation launcher output, frozen before its rules moved here
// (yayando-hybrid plugins/navigation-launcher/src/__frozen__/navigation.frozen.json, copied
// unchanged). Every URL and list must come out byte for byte the same, except the decided
// differences below, each listed with its reason.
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
/**
 * Decided differences from the frozen output (0.3.0): Google Maps on Android opens through the
 * universal https link, not `google.navigation:`, which Waze also claims, so Android asked which
 * app to use. With no start, navigation begins at once (`dir_action=navigate`); a start is now
 * passed as `origin` (the intent dropped it).
 */
const GOOGLE_ANDROID: Record<string, string> = {
  coords: 'https://www.google.com/maps/dir/?api=1&destination=48.2082%2C16.3738&travelmode=driving&dir_action=navigate',
  named: 'https://www.google.com/maps/dir/?api=1&destination=48.2082%2C16.3738&travelmode=driving&dir_action=navigate',
  withStart:
    'https://www.google.com/maps/dir/?api=1&origin=48.1986%2C16.3695&destination=48.2082%2C16.3738&travelmode=driving',
  driving:
    'https://www.google.com/maps/dir/?api=1&destination=48.2082%2C16.3738&travelmode=driving&dir_action=navigate',
  walking:
    'https://www.google.com/maps/dir/?api=1&destination=48.2082%2C16.3738&travelmode=walking&dir_action=navigate',
  transit:
    'https://www.google.com/maps/dir/?api=1&destination=48.2082%2C16.3738&travelmode=transit&dir_action=navigate',
  bicycling:
    'https://www.google.com/maps/dir/?api=1&destination=48.2082%2C16.3738&travelmode=bicycling&dir_action=navigate',
}

/** The part of the frozen output the decided differences touch. */
type FrozenAppUrls = Record<string, { android: string | null }>
type FrozenOutput = { urls: Record<string, { apps: FrozenAppUrls }> }

/** The frozen output with the decided differences applied. */
function expected(): unknown {
  const out = structuredClone(frozen) as FrozenOutput
  for (const [name, url] of Object.entries(GOOGLE_ANDROID)) out.urls[name].apps[NavigationApp.GOOGLE_MAPS].android = url
  return out
}

const everyInstalled = async (urls: string[]) => urls.map(() => true)
const presented = async (platform: AppPlatform) =>
  (await findAvailableApps(platform, everyInstalled)).map((row) => row.app)

describe("Yayando's frozen output", () => {
  it('comes out unchanged but for the decided differences', async () => {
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
    }).toEqual(expected())
  })
})

describe('Google Maps on Android', () => {
  it('is still probed by its intent scheme, since a browser opens the https link', async () => {
    const asked: string[] = []
    await findAvailableApps('android', async (urls) => {
      asked.push(...urls)
      return urls.map(() => true)
    })
    expect(asked).toContain('google.navigation:q=0,0&mode=d')
    expect(asked.some((url) => url.startsWith('https://'))).toBe(false)
  })
})
