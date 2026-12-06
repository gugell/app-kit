/** A row's icon: an SF Symbol name on iOS, a Material symbol name on Android. The system sheet ignores it. */
export interface Glyph {
  sfSymbol?: string
  material?: string
}

/** One thing the person can do with the subject. */
export interface Action {
  /** Unique within its section. */
  id: string
  title: string
  subtitle?: string
  glyph?: Glyph
  /** Red on iOS: for an action that removes or can't be undone. */
  destructive?: boolean
  /** Runs after the sheet has closed. */
  run(): void | Promise<void>
}

/** A group of actions under an optional heading (the system sheet drops headings). */
export interface ActionSection {
  id: string
  title?: string
  actions: Action[]
}

/** The platform an action runs on. */
export type Platform = 'ios' | 'android'

/** Answers, for each URL, whether an installed app can open it. */
export type CanOpenURLs = (urls: string[]) => Promise<boolean[]>

/** Opens a URL; false when nothing could open it. */
export type OpenURL = (url: string) => Promise<boolean>

/** What a provider may use while it works out its actions. */
export interface ProviderContext {
  platform: Platform
  /** Batched: every call made by every provider in the same tick is one native call. */
  canOpenURLs: CanOpenURLs
  openURL: OpenURL
}

/** Works out the actions for a subject: a pack's whole job. */
export type ActionProvider<S> = (subject: S, context: ProviderContext) => Promise<ActionSection[]>

/** `sheet`: NitroUI's own sheet with detents, drawn by the app. `system`: the platform's action sheet. */
export type Presentation = 'sheet' | 'system'

/** How one sheet is shown. */
export interface PresentOptions {
  title?: string
  message?: string
  cancelTitle: string
  /** Overrides the configured presentation for this sheet. */
  presentation?: Presentation
  /** With exactly one action, run it without showing a sheet (one installed maps app opens directly). */
  openDirectlyWhenSingle?: boolean
}

/** Which action ran. */
export interface ActionPick {
  sectionId: string
  actionId: string
}

/** A sheet waiting for the app's sheet screen to draw it. */
export interface ActionSheetRequest {
  id: string
  title?: string
  message?: string
  cancelTitle: string
  sections: ActionSection[]
}

/** App-wide settings. */
export interface ActionSheetConfig {
  presentation: Presentation
  /** Opens the app's sheet route for a request (`navigate('Actions', { id })`). Without it, `sheet` falls back to `system`. */
  openSheet?: (requestId: string) => void
  /** How long the sheet takes to slide away before the picked action runs (a share sheet can't open over a closing one). */
  afterDismissMs: number
}

/** The platform services the engine runs on; the package binds the native ones, tests bind fakes. */
export interface ActionSheetNative {
  platform: Platform
  canOpenURLs: CanOpenURLs
  openURL: OpenURL
  showSystemSheet(options: SystemSheetShowOptions): Promise<number>
  wait(ms: number): Promise<void>
}

/** One row of the system sheet. */
export interface SystemSheetRow {
  title: string
  destructive: boolean
}

/** The system sheet's input, as the engine hands it over. */
export interface SystemSheetShowOptions {
  title?: string
  message?: string
  actions: SystemSheetRow[]
  cancelTitle: string
}

/** What the app's sheet screen gets from `useActionSheetRequest`. */
export interface ActionSheetView extends ActionSheetRequest {
  /** Picks an action: records it and closes the sheet; it runs once the sheet is gone. */
  pick(sectionId: string, actionId: string): void
  /** Closes the sheet without an action. */
  cancel(): void
}
