// Deep links and web fallbacks for directions to a point. Ported unchanged from Yayando's
// navigation launcher: test/frozen.test.ts holds every URL it produced, and must keep passing.
import { query } from './query'
import { NavigationApp } from './types'
import type { AppPlatform, NavigationOptions, TransportMode } from './types'

const GOOGLE_WEB_MODE: Record<TransportMode, string> = {
  driving: 'driving',
  walking: 'walking',
  bicycling: 'bicycling',
  transit: 'transit',
}
const BAIDU_MODE: Record<TransportMode, string> = {
  driving: 'driving',
  walking: 'walking',
  transit: 'transit',
  bicycling: 'riding',
}
const GAODE_MODE: Record<TransportMode, string> = { driving: '0', walking: '1', transit: '2', bicycling: '3' }

/** Apple's `dirflg`: walking and transit only; driving is the default. */
export function appleDirFlag(mode: TransportMode): Record<string, string> {
  switch (mode) {
    case 'walking':
      return { dirflg: 'w' }
    case 'transit':
      return { dirflg: 'r' }
    default:
      return {}
  }
}

/** Universal Google Maps web URL (works when the native app scheme is blocked or missing). */
export function buildGoogleMapsWebUrl(options: NavigationOptions): string {
  const { destination, destinationName, transportMode = 'driving' } = options
  const params = query({
    api: '1',
    travelmode: GOOGLE_WEB_MODE[transportMode],
    destination: destinationName ?? `${destination.lat},${destination.lng}`,
  })
  return `https://www.google.com/maps/dir/?${params}`
}

/**
 * Google Maps on Android: the universal https link. Google Maps owns it as a verified app link, so
 * it opens Maps directly; the `google.navigation:` intent it replaces is also claimed by Waze, so
 * Android asked which app to use. Navigation starts at once from the current location (no `start`).
 */
export function googleMapsAndroidUrl(destination: string, start: string, transportMode: TransportMode): string {
  const params = query({
    api: '1',
    ...(start && { origin: start }),
    destination,
    travelmode: GOOGLE_WEB_MODE[transportMode],
    ...(!start && { dir_action: 'navigate' }),
  })
  return `https://www.google.com/maps/dir/?${params}`
}

/** Apple Maps web URL fallback (Safari / in-app browser). */
export function buildAppleMapsWebUrl(options: NavigationOptions): string {
  const { destination, destinationName, transportMode = 'driving' } = options
  const params = query({
    daddr: `${destination.lat},${destination.lng}`,
    ...(destinationName && { q: destinationName }),
    ...appleDirFlag(transportMode),
  })
  return `https://maps.apple.com/?${params}`
}

/** Best-effort web fallback when the native app URL cannot be opened. */
export function getWebFallbackUrl(app: NavigationApp, options: NavigationOptions): string | null {
  switch (app) {
    case NavigationApp.APPLE_MAPS:
      return buildAppleMapsWebUrl(options)
    case NavigationApp.WAZE: {
      const { destination, destinationName } = options
      const ll = `${destination.lat},${destination.lng}`
      if (destinationName) {
        return `https://waze.com/ul?q=${encodeURIComponent(destinationName)}&ll=${encodeURIComponent(ll)}&navigate=yes`
      }
      return `https://waze.com/ul?ll=${encodeURIComponent(ll)}&navigate=yes`
    }
    default:
      return buildGoogleMapsWebUrl(options)
  }
}

/** Native deep link / intent URL for a navigation app; null for an app the catalog can't link. */
export function buildAppUrl(app: NavigationApp, options: NavigationOptions, platform: AppPlatform): string | null {
  const { destination, destinationName, start, transportMode = 'driving' } = options
  const daddr = `${destination.lat},${destination.lng}`
  const saddr = start ? `${start.lat},${start.lng}` : ''

  switch (app) {
    case NavigationApp.APPLE_MAPS: {
      const params = query({
        daddr,
        ...(destinationName && { q: destinationName }),
        ...appleDirFlag(transportMode),
      })
      return `http://maps.apple.com/?${params}`
    }

    case NavigationApp.GOOGLE_MAPS: {
      if (platform === 'android') return googleMapsAndroidUrl(daddr, saddr, transportMode)
      const params = query({ daddr, ...(saddr && { saddr }), directionsmode: transportMode })
      return `comgooglemaps://?${params}`
    }

    case NavigationApp.WAZE:
      if (destinationName) return `waze://?q=${encodeURIComponent(destinationName)}&ll=${daddr}&navigate=yes`
      return `waze://?ll=${daddr}&navigate=yes`

    case NavigationApp.CITYMAPPER: {
      const params = query({
        endcoord: daddr,
        ...(destinationName && { endname: destinationName }),
        ...(start && { startcoord: saddr }),
      })
      return `citymapper://directions?${params}`
    }

    case NavigationApp.UBER: {
      const params = query({
        action: 'setPickup',
        'dropoff[latitude]': destination.lat.toString(),
        'dropoff[longitude]': destination.lng.toString(),
        ...(destinationName && { 'dropoff[nickname]': destinationName }),
      })
      return `uber://?${params}`
    }

    case NavigationApp.LYFT: {
      const params = query({
        'destination[latitude]': destination.lat.toString(),
        'destination[longitude]': destination.lng.toString(),
      })
      return `lyft://ridetype?${params}`
    }

    case NavigationApp.NAVIGON:
      return `navigon://coordinate/${destinationName || 'Destination'}/${destination.lng}/${destination.lat}`

    case NavigationApp.TRANSIT_APP: {
      const params = query({ to: daddr, ...(start && { from: saddr }) })
      return `transit://directions?${params}`
    }

    case NavigationApp.YANDEX:
      return `yandexnavi://build_route_on_map?lat_to=${destination.lat}&lon_to=${destination.lng}`

    case NavigationApp.TOMTOM:
      return `tomtomhome://geo:action=navigateto&lat=${destination.lat}&long=${destination.lng}&name=${encodeURIComponent(destinationName || 'Destination')}`

    case NavigationApp.SYGIC: {
      const mode = platform === 'ios' && transportMode === 'walking' ? 'walk' : 'drive'
      return `com.sygic.aura://coordinate|${destination.lng}|${destination.lat}|${mode}`
    }

    case NavigationApp.HERE_MAPS: {
      const params = query({ destination: daddr, ...(destinationName && { name: destinationName }) })
      return `here.directions://v1.0/mylocation/${daddr}?${params}`
    }

    case NavigationApp.MOOVIT: {
      const params = query({
        dest_lat: destination.lat.toString(),
        dest_lon: destination.lng.toString(),
        ...(destinationName && { dest_name: destinationName }),
        ...(start && { orig_lat: start.lat.toString(), orig_lon: start.lng.toString() }),
      })
      return `moovit://directions?${params}`
    }

    case NavigationApp.MAPS_ME:
      return `mapsme://route?sll=${start ? saddr : ''}&saddr=${options.startName || ''}&dll=${daddr}&daddr=${destinationName || ''}&type=${transportMode}`

    case NavigationApp.CABIFY: {
      const params = query({
        latitude: destination.lat.toString(),
        longitude: destination.lng.toString(),
        ...(destinationName && { address: destinationName }),
      })
      return `cabify://journey?${params}`
    }

    case NavigationApp.BAIDU:
      return `baidumap://map/direction?destination=latlng:${destination.lat},${destination.lng}|name:${destinationName || 'Destination'}&mode=${BAIDU_MODE[transportMode]}`

    case NavigationApp.TAXIS_99: {
      const params = query({
        'drop-latitude': destination.lat.toString(),
        'drop-longitude': destination.lng.toString(),
        ...(destinationName && { 'drop-address': destinationName }),
      })
      return `taxis99://request?${params}`
    }

    case NavigationApp.GAODE: {
      const params = query({
        dlat: destination.lat.toString(),
        dlon: destination.lng.toString(),
        dname: destinationName || 'Destination',
        dev: '0',
        t: GAODE_MODE[transportMode],
      })
      return `iosamap://path?${params}`
    }

    case NavigationApp.BING_MAPS:
      return `bingmaps:?rtp=~pos.${destination.lat}_${destination.lng}_${destinationName || 'Destination'}`

    default:
      return null
  }
}
