// @gugell/navigation-apps: every navigation and ride app, with deep links and web fallbacks.
export { NavigationApp } from './types'
export { formEncode, query } from './query'
export type {
  AddressNavigationOptions,
  AppKind,
  AppPlatform,
  AvailableApp,
  CanOpenURLs,
  Coordinates,
  DirectionsTarget,
  NavigationOptions,
  OpenURL,
  TransportMode,
} from './types'
export { APP_KINDS, APP_NAMES, isRideHail } from './names'
export { buildAppUrl, buildAppleMapsWebUrl, buildGoogleMapsWebUrl, getWebFallbackUrl } from './urls'
export { buildAddressAppUrl, directionsUrl, directionsWebUrl, getAddressWebFallbackUrl } from './address'
export { ANDROID_QUERY_PACKAGES, ANDROID_QUERY_SCHEMES, IOS_QUERY_SCHEMES } from './schemes'
export {
  APP_PRESENTATION_ORDER,
  APPS_BY_PLATFORM,
  PROBE_OPTIONS,
  bestApp,
  findAvailableApps,
  isAlwaysInstalled,
  openNavigation,
  probeUrl,
  sortAvailableApps,
} from './apps'
