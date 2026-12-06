// @gugell/nitro-ui-action-sheet-share: share destinations in the order you choose.
import { presentActions, type ActionPick } from '@gugell/nitro-ui-action-sheet'
import { shareProvider } from './providers'
import type { ShareContent, ShareOptions, ShareSheetOptions } from './types'

/** Shows the share rows for the content; null when cancelled or nothing could take it. */
export const presentShare = (
  content: ShareContent,
  options: ShareOptions & ShareSheetOptions,
): Promise<ActionPick | null> =>
  presentActions(content, shareProvider(options), {
    ...(options.title !== undefined && { title: options.title }),
    cancelTitle: options.cancelTitle,
    ...(options.presentation && { presentation: options.presentation }),
  })

export { shareProvider } from './providers'
export {
  SHARE_ANDROID_QUERY_PACKAGES,
  SHARE_ANDROID_QUERY_SCHEMES,
  SHARE_IOS_QUERY_SCHEMES,
  SHARE_TARGETS,
  messageOf,
} from './targets'
export type * from './types'
