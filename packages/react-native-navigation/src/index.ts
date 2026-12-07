// React Native's binding of @gugell/navigation-apps: probes and opens through RN's Linking.
// The NitroUI twin is @gugell/nitro-ui-action-sheet-navigation; both draw on the same catalog.
import { Linking, Platform } from 'react-native'
import { createNavigator } from './navigator'

/** One answer per URL; a probe that throws reads as "not installed". */
const canOpenURLs = (urls: string[]) => Promise.all(urls.map((url) => Linking.canOpenURL(url).catch(() => false)))

const openURL = (url: string) =>
  Linking.openURL(url).then(
    () => true,
    () => false,
  )

const navigator = createNavigator({ platform: Platform.OS === 'ios' ? 'ios' : 'android', canOpenURLs, openURL })

export const { isAppAvailable, getAvailableApps, navigate, navigateWithBestApp } = navigator

export { createNavigator } from './navigator'
export type { Navigator, NavigatorPorts } from './navigator'
export { assertNavigationOptions } from './validate'
export * from '@gugell/navigation-apps'
export type { Coordinates as NavigationCoordinates } from '@gugell/navigation-apps'
