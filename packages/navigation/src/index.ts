// @gugell/nitro-ui-action-sheet-navigation: directions and place actions.
import { presentActions, type ActionPick } from '@gugell/nitro-ui-action-sheet'
import { directionsProvider, locationProvider } from './providers'
import type { DirectionsOptions, LocationOptions, LocationSubject, SheetOptions } from './types'

/**
 * Directions to a place. One installed app opens directly; several open the sheet. Resolves with
 * what ran, or null when cancelled (or nothing could take the place).
 */
export const openDirections = (
  subject: LocationSubject,
  options: DirectionsOptions & SheetOptions,
): Promise<ActionPick | null> =>
  presentActions(subject, directionsProvider(options), {
    title: subject.name ?? options.labels.directions,
    cancelTitle: options.cancelTitle,
    openDirectlyWhenSingle: true,
    ...(options.presentation && { presentation: options.presentation }),
  })

/** Everything for a place, under its name and address: directions, ride, copy, share. */
export const presentLocation = (
  subject: LocationSubject,
  options: LocationOptions & SheetOptions,
): Promise<ActionPick | null> =>
  presentActions(subject, locationProvider(options), {
    ...((subject.name ?? subject.address) && { title: subject.name ?? subject.address }),
    ...(subject.name && subject.address && { message: subject.address }),
    cancelTitle: options.cancelTitle,
    ...(options.presentation && { presentation: options.presentation }),
  })

export { directionsProvider, locationProvider } from './providers'
export { coordinatesText, placeLink } from './place'
export type * from './types'
export {
  ANDROID_QUERY_PACKAGES,
  ANDROID_QUERY_SCHEMES,
  IOS_QUERY_SCHEMES,
  NavigationApp,
  type Coordinates,
  type TransportMode,
} from '@gugell/navigation-apps'
