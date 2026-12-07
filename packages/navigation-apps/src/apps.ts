// Which apps a platform offers, in what order, and how to find the installed ones and open one.
// The probing and opening go through ports, so React Native's Linking, NitroUI's native module
// or a test fake all run the same rules.
import { APP_NAMES } from './names'
import { buildAppUrl, getWebFallbackUrl } from './urls'
import { NavigationApp } from './types'
import type { AppPlatform, AvailableApp, CanOpenURLs, NavigationOptions, OpenURL } from './types'

/** Presentation order: Apple / Google / Waze first, then the rest. */
export const APP_PRESENTATION_ORDER: readonly NavigationApp[] = [
  NavigationApp.APPLE_MAPS,
  NavigationApp.GOOGLE_MAPS,
  NavigationApp.WAZE,
  NavigationApp.CITYMAPPER,
  NavigationApp.TRANSIT_APP,
  NavigationApp.MOOVIT,
  NavigationApp.HERE_MAPS,
  NavigationApp.SYGIC,
  NavigationApp.YANDEX,
  NavigationApp.TOMTOM,
  NavigationApp.NAVIGON,
  NavigationApp.UBER,
  NavigationApp.LYFT,
  NavigationApp.CABIFY,
  NavigationApp.TAXIS_99,
  NavigationApp.BAIDU,
  NavigationApp.GAODE,
  NavigationApp.MAPS_ME,
  NavigationApp.BING_MAPS,
]

/** The apps each platform can deep-link to. */
export const APPS_BY_PLATFORM: Record<AppPlatform, readonly NavigationApp[]> = {
  ios: [
    NavigationApp.APPLE_MAPS,
    NavigationApp.GOOGLE_MAPS,
    NavigationApp.WAZE,
    NavigationApp.CITYMAPPER,
    NavigationApp.NAVIGON,
    NavigationApp.TRANSIT_APP,
    NavigationApp.YANDEX,
    NavigationApp.UBER,
    NavigationApp.TOMTOM,
    NavigationApp.SYGIC,
    NavigationApp.HERE_MAPS,
    NavigationApp.MOOVIT,
    NavigationApp.LYFT,
    NavigationApp.MAPS_ME,
    NavigationApp.CABIFY,
    NavigationApp.BAIDU,
    NavigationApp.TAXIS_99,
    NavigationApp.GAODE,
  ],
  android: [
    NavigationApp.GOOGLE_MAPS,
    NavigationApp.CITYMAPPER,
    NavigationApp.UBER,
    NavigationApp.WAZE,
    NavigationApp.YANDEX,
    NavigationApp.SYGIC,
    NavigationApp.HERE_MAPS,
    NavigationApp.MOOVIT,
    NavigationApp.LYFT,
    NavigationApp.MAPS_ME,
    NavigationApp.CABIFY,
    NavigationApp.BAIDU,
    NavigationApp.TAXIS_99,
    NavigationApp.GAODE,
  ],
}

/** Probe coordinates for "is it installed" checks (any valid point). */
export const PROBE_OPTIONS: NavigationOptions = { destination: { lat: 0, lng: 0 } }

/** The URL whose openability says the app is installed; null for an app with no deep link. */
/**
 * Google Maps on Android opens through an https link any browser can open, so it is probed by its
 * intent scheme instead (declared in its queries).
 */
const GOOGLE_ANDROID_PROBE = 'google.navigation:q=0,0&mode=d'

export const probeUrl = (app: NavigationApp, platform: AppPlatform): string | null =>
  platform === 'android' && app === NavigationApp.GOOGLE_MAPS
    ? GOOGLE_ANDROID_PROBE
    : buildAppUrl(app, PROBE_OPTIONS, platform)

/** Apple Maps ships with iOS: it is never probed. */
export const isAlwaysInstalled = (app: NavigationApp, platform: AppPlatform): boolean =>
  platform === 'ios' && app === NavigationApp.APPLE_MAPS

const rank = (app: NavigationApp): number => {
  const i = APP_PRESENTATION_ORDER.indexOf(app)
  return i === -1 ? APP_PRESENTATION_ORDER.length + 1 : i
}

/** Sorts apps into presentation order (name order between apps the order doesn't rank). */
export function sortAvailableApps<T extends { app: NavigationApp; name: string }>(apps: readonly T[]): T[] {
  // oxlint-disable-next-line unicorn/no-array-sort -- copied first; toSorted is missing on older Hermes (React Native)
  return [...apps].sort((a, b) => rank(a.app) - rank(b.app) || a.name.localeCompare(b.name))
}

/** The installed apps out of `apps`, in presentation order, with one probe call for all of them. */
export async function findAvailableApps(
  platform: AppPlatform,
  canOpenURLs: CanOpenURLs,
  apps: readonly NavigationApp[] = APPS_BY_PLATFORM[platform],
): Promise<AvailableApp[]> {
  const probes = apps.flatMap((app) => {
    if (isAlwaysInstalled(app, platform)) return []
    const url = probeUrl(app, platform)
    return url ? [{ app, url }] : []
  })
  const answers = await canOpenURLs(probes.map((probe) => probe.url)).catch(() => probes.map(() => false))
  const installed = new Set(probes.filter((_, i) => answers[i] === true).map((probe) => probe.app))
  const available = apps
    .filter((app) => isAlwaysInstalled(app, platform) || installed.has(app))
    .map((app) => ({ app, name: APP_NAMES[app], isAvailable: true }))
  return sortAvailableApps(available)
}

/** The default app: Apple Maps on iOS, else Google Maps, else Waze, else the first installed; null when none is. */
export function bestApp(available: readonly { app: NavigationApp }[], platform: AppPlatform): NavigationApp | null {
  const has = (app: NavigationApp) => available.some((row) => row.app === app)
  if (platform === 'ios' && has(NavigationApp.APPLE_MAPS)) return NavigationApp.APPLE_MAPS
  if (has(NavigationApp.GOOGLE_MAPS)) return NavigationApp.GOOGLE_MAPS
  if (has(NavigationApp.WAZE)) return NavigationApp.WAZE
  return available[0]?.app ?? null
}

/** Opens directions in `app`, falling back to its web URL; false when neither opened. */
export async function openNavigation(
  app: NavigationApp,
  options: NavigationOptions,
  platform: AppPlatform,
  openURL: OpenURL,
): Promise<boolean> {
  const url = buildAppUrl(app, options, platform)
  if (url && (await openURL(url))) return true
  const fallback = getWebFallbackUrl(app, options)
  return fallback ? openURL(fallback) : false
}
