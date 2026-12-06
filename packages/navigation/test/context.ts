import type { Platform, ProviderContext } from '@gugell/nitro-ui-action-sheet/pure'

/** A provider context where `installed` decides which probe URLs open, recording what was opened. */
export function fakeContext(platform: Platform, installed: (url: string) => boolean) {
  const opened: string[] = []
  const probes: string[][] = []
  const context: ProviderContext = {
    platform,
    canOpenURLs: async (urls) => {
      probes.push(urls)
      return urls.map(installed)
    },
    openURL: async (url) => {
      opened.push(url)
      return true
    },
  }
  return { context, opened, probes }
}
