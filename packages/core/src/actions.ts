// Ready-made actions packs build from.
import type { Action, Glyph, OpenURL } from './types'

/** Common fields of the ready-made actions. */
export interface ActionBase {
  id: string
  title: string
  subtitle?: string
  glyph?: Glyph
}

export interface OpenURLActionOptions extends ActionBase {
  url: string
  /** Tried when `url` can't be opened, such as the web page for an app link. */
  fallbackUrl?: string | null
  openURL: OpenURL
  onOpened?: (url: string) => void
}

/** Opens a URL, else its fallback. */
export function openURLAction({ url, fallbackUrl, openURL, onOpened, ...base }: OpenURLActionOptions): Action {
  return {
    ...base,
    async run() {
      for (const candidate of [url, fallbackUrl]) {
        // oxlint-disable-next-line no-await-in-loop -- the fallback is tried only after the link failed
        if (candidate && (await openURL(candidate))) {
          onOpened?.(candidate)
          return
        }
      }
    },
  }
}

export interface CopyActionOptions extends ActionBase {
  text: string
  /** The app's clipboard, e.g. `(text) => Clipboard.setString(text)` from nitro-ui-clipboard. */
  copy: (text: string) => void | Promise<void>
  onCopied?: (text: string) => void
}

/** Copies text to the clipboard. */
export function copyAction({ text, copy, onCopied, ...base }: CopyActionOptions): Action {
  return {
    ...base,
    async run() {
      await copy(text)
      onCopied?.(text)
    },
  }
}
