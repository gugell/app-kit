// Directions to a street address, for places with no point on the map. Only apps with a documented
// address parameter build one; every other app answers null and is left out of the picker.
import { query } from './query'
import { appleDirFlag, buildAppUrl } from './urls'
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

/** Where a web link points: the coordinates when there is a point, else the address; null without either. */
function webDestination(target: DirectionsTarget): string | null {
  if (target.point) return `${target.point.lat},${target.point.lng}`
  return target.address || null
}

/**
 * Directions on the web, for a page that can't ask which apps are installed: to the point when
 * there is one (never the name, which Google would search for), else to the address. The travel
 * mode goes in only when given, so the maps app keeps the visitor's own choice. Null without a
 * point or an address.
 *
 * Not the fallback Yayando's launcher froze: that is `getWebFallbackUrl`, which names the place
 * and defaults to driving.
 */
export function directionsWebUrl(app: NavigationApp, target: DirectionsTarget): string | null {
  const destination = webDestination(target)
  if (!destination) return null
  const mode = target.transportMode
  switch (app) {
    case NavigationApp.APPLE_MAPS:
      return `https://maps.apple.com/?${query({
        daddr: destination,
        ...(target.name && { q: target.name }),
        ...(mode && appleDirFlag(mode)),
      })}`
    case NavigationApp.WAZE:
      return `https://waze.com/ul?${query(target.point ? { ll: destination, navigate: 'yes' } : { q: destination, navigate: 'yes' })}`
    default:
      return `https://www.google.com/maps/dir/?${query({ api: '1', ...(mode && { travelmode: mode }), destination })}`
  }
}
