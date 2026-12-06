// Directions to a street address, for places with no point on the map. Only apps with a documented
// address parameter build one; every other app answers null and is left out of the picker.
import { query } from './query'
import { appleDirFlag, buildAppUrl, getWebFallbackUrl } from './urls'
import { NavigationApp } from './types'
import type { AddressNavigationOptions, AppPlatform, DirectionsTarget, NavigationOptions, TransportMode } from './types'

const GOOGLE_ANDROID_MODE: Record<TransportMode, string> = { driving: 'd', walking: 'w', bicycling: 'b', transit: 'r' }

function appleParams(address: string, name: string | undefined, mode: TransportMode): string {
  return query({ daddr: address, ...(name && { q: name }), ...appleDirFlag(mode) })
}

/** A deep link with directions to an address; null for an app that can't take one. */
export function buildAddressAppUrl(
  app: NavigationApp,
  options: AddressNavigationOptions,
  platform: AppPlatform,
): string | null {
  const { address, destinationName, transportMode = 'driving' } = options
  switch (app) {
    case NavigationApp.APPLE_MAPS:
      return `http://maps.apple.com/?${appleParams(address, destinationName, transportMode)}`
    case NavigationApp.GOOGLE_MAPS:
      if (platform === 'android') {
        return `google.navigation:q=${encodeURIComponent(address)}&mode=${GOOGLE_ANDROID_MODE[transportMode]}`
      }
      return `comgooglemaps://?${query({ daddr: address, directionsmode: transportMode })}`
    case NavigationApp.WAZE:
      return `waze://?q=${encodeURIComponent(address)}&navigate=yes`
    case NavigationApp.CITYMAPPER:
      return `citymapper://directions?${query({ endaddress: address, ...(destinationName && { endname: destinationName }) })}`
    case NavigationApp.UBER:
      return `uber://?${query({ action: 'setPickup', pickup: 'my_location', 'dropoff[formatted_address]': address, ...(destinationName && { 'dropoff[nickname]': destinationName }) })}`
    default:
      return null
  }
}

/** The web fallback for directions to an address. */
export function getAddressWebFallbackUrl(app: NavigationApp, options: AddressNavigationOptions): string {
  const { address, destinationName, transportMode = 'driving' } = options
  switch (app) {
    case NavigationApp.APPLE_MAPS:
      return `https://maps.apple.com/?${appleParams(address, destinationName, transportMode)}`
    case NavigationApp.WAZE:
      return `https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`
    default:
      return `https://www.google.com/maps/dir/?${query({ api: '1', travelmode: transportMode, destination: address })}`
  }
}

function pointOptions(target: DirectionsTarget): NavigationOptions | null {
  if (!target.point) return null
  return {
    destination: target.point,
    ...(target.name !== undefined && { destinationName: target.name }),
    ...(target.start && { start: target.start }),
    ...(target.startName !== undefined && { startName: target.startName }),
    ...(target.transportMode && { transportMode: target.transportMode }),
  }
}

function addressOptions(target: DirectionsTarget): AddressNavigationOptions | null {
  if (!target.address) return null
  return {
    address: target.address,
    ...(target.name !== undefined && { destinationName: target.name }),
    ...(target.transportMode && { transportMode: target.transportMode }),
  }
}

/** The deep link for a target: by its point when it has one, else by its address; null when the app can't take it. */
export function directionsUrl(app: NavigationApp, target: DirectionsTarget, platform: AppPlatform): string | null {
  const point = pointOptions(target)
  if (point) return buildAppUrl(app, point, platform)
  const address = addressOptions(target)
  return address ? buildAddressAppUrl(app, address, platform) : null
}

/** The web fallback for a target; null when it has neither a point nor an address. */
export function directionsWebUrl(app: NavigationApp, target: DirectionsTarget): string | null {
  const point = pointOptions(target)
  if (point) return getWebFallbackUrl(app, point)
  const address = addressOptions(target)
  return address ? getAddressWebFallbackUrl(app, address) : null
}
