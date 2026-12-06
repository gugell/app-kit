import type { Action, ActionSheetNative, SystemSheetShowOptions } from '../src/types'

/** A native layer that records what it was asked and answers from a script. */
export function fakeNative(answers: { systemPick?: number; installed?: (url: string) => boolean } = {}) {
  const calls = { probes: [] as string[][], opened: [] as string[], sheets: [] as SystemSheetShowOptions[] }
  const native: ActionSheetNative = {
    platform: 'ios',
    canOpenURLs: async (urls) => {
      calls.probes.push(urls)
      return urls.map(answers.installed ?? (() => true))
    },
    openURL: async (url) => {
      calls.opened.push(url)
      return true
    },
    showSystemSheet: async (options) => {
      calls.sheets.push(options)
      return answers.systemPick ?? -1
    },
    wait: async () => undefined,
  }
  return { native, calls }
}

/** An action that records that it ran. */
export function recordingAction(id: string, ran: string[]): Action {
  return { id, title: id.toUpperCase(), run: () => void ran.push(id) }
}
