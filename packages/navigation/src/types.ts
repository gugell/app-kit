import type { Coordinates, NavigationApp, TransportMode } from '@gugell/navigation-apps'
import type { Presentation } from '@gugell/nitro-ui-action-sheet/pure'

/** A place: a point on the map, a street address, or both. */
export interface LocationSubject {
  name?: string
  point?: Coordinates
  address?: string
  transportMode?: TransportMode
}

/** Section headings for directions. App names are never translated. */
export interface DirectionsLabels {
  /** The heading over maps and transit apps, and the sheet's title when the place has no name. */
  directions: string
  /** The heading over ride-hailing apps. */
  ride: string
  /** The one row shown when no app is installed: directions in the browser. Leave it out to show nothing. */
  browser?: string
}

export interface DirectionsOptions {
  labels: DirectionsLabels
  /** The apps to offer, in any order (they are shown in presentation order). Defaults to every app the platform links. */
  apps?: readonly NavigationApp[]
  /** Leave out ride-hailing apps. */
  withoutRide?: boolean
  /** After an app (or its web fallback) opened. */
  onOpened?: (app: NavigationApp | 'browser') => void
}

/** What the system share sheet gets, as nitro-ui-share's `Share.share` takes it. */
export interface ShareLocationContent {
  text?: string
  url?: string
  title?: string
}

/** Labels for a place's own actions. */
export interface LocationLabels extends DirectionsLabels {
  copyAddress: string
  copyCoordinates: string
  share: string
}

export interface LocationOptions extends Omit<DirectionsOptions, 'labels'> {
  labels: LocationLabels
  /** The app's clipboard; without it there are no copy rows. */
  copy?: (text: string) => void | Promise<void>
  onCopied?: (text: string) => void
  /** The system share sheet; without it there is no share row. */
  share?: (content: ShareLocationContent) => Promise<unknown>
}

/** How the sheet is shown. */
export interface SheetOptions {
  cancelTitle: string
  presentation?: Presentation
}
