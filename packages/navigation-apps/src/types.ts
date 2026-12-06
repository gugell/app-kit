/** Every app the catalog knows, by its stable id. Same keys and values as the enum it replaces. */
export const NavigationApp = {
  APPLE_MAPS: 'apple_maps',
  GOOGLE_MAPS: 'google_maps',
  WAZE: 'waze',
  CITYMAPPER: 'citymapper',
  NAVIGON: 'navigon',
  TRANSIT_APP: 'transit_app',
  YANDEX: 'yandex',
  UBER: 'uber',
  TOMTOM: 'tomtom',
  BING_MAPS: 'bing_maps',
  SYGIC: 'sygic',
  HERE_MAPS: 'here_maps',
  MOOVIT: 'moovit',
  LYFT: 'lyft',
  MAPS_ME: 'maps_me',
  CABIFY: 'cabify',
  BAIDU: 'baidu',
  TAXIS_99: 'taxis_99',
  GAODE: 'gaode',
} as const

export type NavigationApp = (typeof NavigationApp)[keyof typeof NavigationApp]

/** The platform a deep link is built for. */
export type AppPlatform = 'ios' | 'android'

/** A point on the map. */
export interface Coordinates {
  lat: number
  lng: number
}

/** How the person travels. Apps that don't know a mode fall back to driving. */
export type TransportMode = 'driving' | 'walking' | 'transit' | 'bicycling'

/** Directions to a point, optionally from another one. */
export interface NavigationOptions {
  destination: Coordinates
  destinationName?: string
  start?: Coordinates
  startName?: string
  transportMode?: TransportMode
}

/** Directions to a street address, for places with no point on the map. */
export interface AddressNavigationOptions {
  address: string
  destinationName?: string
  transportMode?: TransportMode
}

/** Where to go: a point when there is one, else the address. */
export interface DirectionsTarget {
  point?: Coordinates
  address?: string
  name?: string
  start?: Coordinates
  startName?: string
  transportMode?: TransportMode
}

/** What a navigation app is for, which decides how a picker groups it. */
export type AppKind = 'maps' | 'transit' | 'ride'

/** An app and whether this device has it. */
export interface AvailableApp {
  app: NavigationApp
  name: string
  isAvailable: boolean
}

/** Answers, for each URL, whether an installed app can open it (one native call for the whole list). */
export type CanOpenURLs = (urls: string[]) => Promise<boolean[]>

/** Opens a URL; false when nothing could open it. */
export type OpenURL = (url: string) => Promise<boolean>
