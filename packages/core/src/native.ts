// The NitroUI bindings: the system sheet and URL probe from this package's native module, and
// opening URLs through nitro-ui-core's Linking.
import { Linking, Platform } from 'nitro-ui-core'
import { SystemActionSheet } from './specs/SystemActionSheet.nitro'
import { URLProbe } from './specs/URLProbe.nitro'
import type { ActionSheetNative } from './types'

/**
 * The runtime's timer. The Hermes lib NitroUI types against declares none, though NitroUI installs
 * one; read from globalThis so no global type is declared (one would clash with an app's DOM or
 * Node timer types).
 */
interface TimerHost {
  setTimeout(callback: () => void, ms: number): unknown
}
const timers = globalThis as unknown as TimerHost

export const nitroNative: ActionSheetNative = {
  platform: Platform.OS,
  canOpenURLs: (urls) => (urls.length === 0 ? Promise.resolve([]) : URLProbe.canOpenURLs(urls)),
  openURL: (url) =>
    Linking.openURL(url).then(
      () => true,
      () => false,
    ),
  showSystemSheet: (options) => SystemActionSheet.show(options),
  wait: (ms) => new Promise((resolve) => timers.setTimeout(() => resolve(), ms)),
}
