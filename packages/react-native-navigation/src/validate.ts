import type { Coordinates, NavigationOptions } from '@gugell/navigation-apps'

const TRANSPORT_MODES: readonly string[] = ['driving', 'walking', 'transit', 'bicycling']

function isPoint(value: unknown): value is Coordinates {
  if (typeof value !== 'object' || value === null) return false
  const { lat, lng } = value as Partial<Record<'lat' | 'lng', unknown>>
  return (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    lat >= -90 &&
    lat <= 90 &&
    typeof lng === 'number' &&
    Number.isFinite(lng) &&
    lng >= -180 &&
    lng <= 180
  )
}

/**
 * Throws a TypeError for options no app can route: a destination (or start) that isn't a point on
 * the globe, or an unknown travel mode. Data from a CMS or a deep link reaches here unchecked.
 */
export function assertNavigationOptions(options: unknown): asserts options is NavigationOptions {
  if (typeof options !== 'object' || options === null) throw new TypeError('Navigation options must be an object')
  const { destination, start, transportMode } = options as Partial<Record<keyof NavigationOptions, unknown>>
  if (!isPoint(destination)) throw new TypeError('destination must be { lat, lng } within -90..90 and -180..180')
  if (start !== undefined && !isPoint(start))
    throw new TypeError('start must be { lat, lng } within -90..90 and -180..180')
  if (transportMode !== undefined && !TRANSPORT_MODES.includes(String(transportMode))) {
    throw new TypeError(`transportMode must be one of ${TRANSPORT_MODES.join(', ')}`)
  }
}
