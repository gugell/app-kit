import { formEncode, type DirectionsTarget } from '@gugell/navigation-apps'
import type { LocationSubject } from './types'

/** The catalog's target for a place. */
export const targetOf = (subject: LocationSubject): DirectionsTarget => ({
  ...(subject.point && { point: subject.point }),
  ...(subject.address && { address: subject.address }),
  ...(subject.name && { name: subject.name }),
  ...(subject.transportMode && { transportMode: subject.transportMode }),
})

/** The coordinates as people paste them into a map: "48.2082, 16.3738". */
export const coordinatesText = (subject: LocationSubject): string | null =>
  subject.point ? `${subject.point.lat}, ${subject.point.lng}` : null

/** A link that opens the place in any browser or maps app (Google Maps' universal search link). */
export function placeLink(subject: LocationSubject): string | null {
  const query = coordinatesText(subject)?.replace(' ', '') ?? subject.address
  return query ? `https://www.google.com/maps/search/?api=1&query=${formEncode(query)}` : null
}
