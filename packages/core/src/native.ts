// The NitroUI bindings: the system sheet and URL probe from this package's native module, and
// opening URLs through nitro-ui-core's Linking.
import { Linking, Platform } from 'nitro-ui-core'
import { SystemActionSheet } from './specs/SystemActionSheet.nitro'
import { URLProbe } from './specs/URLProbe.nitro'
import type { ActionSheetNative } from './types'

// The Hermes lib NitroUI types against has no timers; NitroUI installs the global at runtime.
// A function declaration merges with DOM's or Node's when an app includes them.
declare global {
  function setTimeout(callback: () => void, ms: number): unknown
}

export const nitroNative: ActionSheetNative = {
  platform: Platform.OS,
  canOpenURLs: (urls) => (urls.length === 0 ? Promise.resolve([]) : URLProbe.canOpenURLs(urls)),
  openURL: (url) =>
    Linking.openURL(url).then(
      () => true,
      () => false,
    ),
  showSystemSheet: (options) => SystemActionSheet.show(options),
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
}
