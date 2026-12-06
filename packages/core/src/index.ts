// @gugell/nitro-ui-action-sheet: a predefined sheet of actions for a subject, on NitroUI.
import { createActionSheet } from './engine'
import { nitroNative } from './native'
import { useRequestFrom } from './useActionSheetRequest'
import type { ActionPick, ActionProvider, ActionSheetConfig, ActionSheetView, PresentOptions } from './types'

const sheet = createActionSheet(nitroNative)

/** App-wide settings: the default presentation and how to open the app's sheet route. Call once at start. */
export const configureActionSheet = (config: Partial<ActionSheetConfig>): void => sheet.configure(config)

/** Shows the subject's actions and runs the one picked; null when cancelled or there was nothing to show. */
export const presentActions = <S>(
  subject: S,
  provider: ActionProvider<S>,
  options: PresentOptions,
): Promise<ActionPick | null> => sheet.present(subject, provider, options)

/** For the app's sheet screen: the request to draw. `close` is the screen's own goBack. */
export const useActionSheetRequest = (id: string, close: () => void): ActionSheetView | null =>
  useRequestFrom(sheet.requests, id, close)

export * from './pure'
