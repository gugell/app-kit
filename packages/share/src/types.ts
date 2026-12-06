import type { Glyph, Platform, Presentation } from '@gugell/nitro-ui-action-sheet/pure'

/** What to share: a message, a link, or both. */
export interface ShareContent {
  text?: string
  url?: string
  /** The subject line in mail, and Android's chooser title. */
  title?: string
}

/** A destination the pack knows. */
export type BuiltInDestination =
  | 'whatsapp'
  | 'telegram'
  | 'viber'
  | 'messenger'
  | 'x'
  | 'messages'
  | 'mail'
  | 'copy'
  | 'more'

/**
 * An app a message can be composed in through a link. Built-ins are in `SHARE_TARGETS`; an app adds
 * its own (say, LINE or Signal) with the same shape, and declares its scheme in Info.plist and
 * `<queries>` like the built-ins.
 */
export interface ShareTarget {
  id: string
  /** The app's own name (never translated). */
  title: string
  glyph?: Glyph
  /** The compose link; null when this content can't go there (Messenger takes only links). */
  link(content: ShareContent, platform: Platform): string | null
  /** For the host app's Info.plist (`LSApplicationQueriesSchemes`) and Android `<queries>`. */
  scheme: string
  /** Android package, declared in `<queries>` next to the scheme. */
  androidPackage?: string
}

/** A row in the share sheet: a built-in by name, or an app's own target. */
export type ShareDestination = BuiltInDestination | ShareTarget

/** Words for the rows that aren't an app's name. */
export interface ShareLabels {
  messages: string
  mail: string
  copy: string
  /** The system share sheet with every other app. */
  more: string
}

export interface ShareOptions {
  /** The rows, in order. Rows for apps that aren't installed are left out. */
  destinations: readonly ShareDestination[]
  labels: ShareLabels
  /** The app's clipboard; without it there is no copy row. */
  copy?: (text: string) => void | Promise<void>
  onCopied?: (text: string) => void
  /** The system share sheet (nitro-ui-share's `Share.share`); without it there is no "more" row. */
  share?: (content: ShareContent) => Promise<unknown>
  /** After a destination opened (or the text was copied, or the system sheet showed). */
  onShared?: (destination: string) => void
}

/** How the sheet is shown. */
export interface ShareSheetOptions {
  title?: string
  cancelTitle: string
  presentation?: Presentation
}
