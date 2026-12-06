import { NavigationApp } from './types'
import type { AppKind } from './types'

/** Each app's own name. Proper nouns: never translated. */
export const APP_NAMES: Record<NavigationApp, string> = {
  [NavigationApp.APPLE_MAPS]: 'Apple Maps',
  [NavigationApp.GOOGLE_MAPS]: 'Google Maps',
  [NavigationApp.WAZE]: 'Waze',
  [NavigationApp.CITYMAPPER]: 'Citymapper',
  [NavigationApp.NAVIGON]: 'Navigon',
  [NavigationApp.TRANSIT_APP]: 'Transit App',
  [NavigationApp.YANDEX]: 'Yandex Navigator',
  [NavigationApp.UBER]: 'Uber',
  [NavigationApp.TOMTOM]: 'Tomtom',
  [NavigationApp.BING_MAPS]: 'Bing Maps',
  [NavigationApp.SYGIC]: 'Sygic',
  [NavigationApp.HERE_MAPS]: 'HERE Maps',
  [NavigationApp.MOOVIT]: 'Moovit',
  [NavigationApp.LYFT]: 'Lyft',
  [NavigationApp.MAPS_ME]: 'MAPS.ME',
  [NavigationApp.CABIFY]: 'Cabify',
  [NavigationApp.BAIDU]: 'Baidu Maps',
  [NavigationApp.TAXIS_99]: '99 Taxi',
  [NavigationApp.GAODE]: 'Gaode Maps (Amap)',
}

/** What each app is for: a picker lists `ride` apps in their own group. */
export const APP_KINDS: Record<NavigationApp, AppKind> = {
  [NavigationApp.APPLE_MAPS]: 'maps',
  [NavigationApp.GOOGLE_MAPS]: 'maps',
  [NavigationApp.WAZE]: 'maps',
  [NavigationApp.CITYMAPPER]: 'transit',
  [NavigationApp.NAVIGON]: 'maps',
  [NavigationApp.TRANSIT_APP]: 'transit',
  [NavigationApp.YANDEX]: 'maps',
  [NavigationApp.UBER]: 'ride',
  [NavigationApp.TOMTOM]: 'maps',
  [NavigationApp.BING_MAPS]: 'maps',
  [NavigationApp.SYGIC]: 'maps',
  [NavigationApp.HERE_MAPS]: 'maps',
  [NavigationApp.MOOVIT]: 'transit',
  [NavigationApp.LYFT]: 'ride',
  [NavigationApp.MAPS_ME]: 'maps',
  [NavigationApp.CABIFY]: 'ride',
  [NavigationApp.BAIDU]: 'maps',
  [NavigationApp.TAXIS_99]: 'ride',
  [NavigationApp.GAODE]: 'maps',
}

/** True for ride-hailing apps (Uber, Lyft, Cabify, 99 Taxi). */
export const isRideHail = (app: NavigationApp): boolean => APP_KINDS[app] === 'ride'
