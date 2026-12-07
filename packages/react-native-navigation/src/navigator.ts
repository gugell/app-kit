// Directions on any runtime that can ask "can this URL open?" and "open it": the catalog decides
// which apps, in what order and with which links; the ports do the platform work. React Native
// binds them to its Linking in ./index.ts; tests bind them to fakes.
import {
  bestApp,
  buildAppUrl,
  findAvailableApps,
  openNavigation,
  probeUrl,
  type AppPlatform,
  type AvailableApp,
  type NavigationApp,
  type NavigationOptions,
} from '@gugell/navigation-apps'
import { assertNavigationOptions } from './validate'

/** What a navigator needs from the platform. */
export interface NavigatorPorts {
  platform: AppPlatform
  /** One answer per URL. */
  canOpenURLs(urls: string[]): Promise<boolean[]>
  /** `false` when the URL didn't open. */
  openURL(url: string): Promise<boolean>
}

/** The four calls an app makes, bound to one platform's ports. */
export interface Navigator {
  /** Whether one app is installed (Apple Maps on iOS always is). */
  isAppAvailable(app: NavigationApp): Promise<boolean>
  /** The installed apps, in presentation order (Apple, Google, Waze first), with one probe for all. */
  getAvailableApps(): Promise<AvailableApp[]>
  /** Opens directions in `app`, falling back to its web link. Throws when neither opens. */
  navigate(app: NavigationApp, options: NavigationOptions): Promise<true>
  /** Opens directions in the best installed app. Throws when none is installed or it won't open. */
  navigateWithBestApp(options: NavigationOptions): Promise<true>
}

export function createNavigator(ports: NavigatorPorts): Navigator {
  const { platform, canOpenURLs, openURL } = ports

  const getAvailableApps = () => findAvailableApps(platform, canOpenURLs)

  const navigate = async (app: NavigationApp, options: NavigationOptions): Promise<true> => {
    assertNavigationOptions(options)
    if (!buildAppUrl(app, options, platform)) throw new Error(`Unsupported navigation app: ${app}`)
    if (await openNavigation(app, options, platform, openURL)) return true
    throw new Error(`Cannot open ${app}. App may not be installed.`)
  }

  return {
    async isAppAvailable(app) {
      const url = probeUrl(app, platform)
      if (!url) return false
      const [available] = await canOpenURLs([url])
      return available === true
    },
    getAvailableApps,
    navigate,
    async navigateWithBestApp(options) {
      assertNavigationOptions(options)
      const app = bestApp(await getAvailableApps(), platform)
      if (!app) throw new Error('No navigation apps available')
      return navigate(app, options)
    },
  }
}
