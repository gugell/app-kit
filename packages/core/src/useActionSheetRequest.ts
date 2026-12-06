import { useEffect, useState } from 'react'
import type { RequestStore } from './requests'
import type { ActionSheetView } from './types'

/**
 * For the app's sheet screen: the request to draw, and `pick` / `cancel`. The screen closes itself
 * through `close` (its navigation's goBack); when it unmounts, the sheet settles and the picked
 * action runs. Null for an unknown or finished request.
 */
export function useRequestFrom(store: RequestStore, id: string, close: () => void): ActionSheetView | null {
  const [request] = useState(() => store.get(id))
  useEffect(() => () => store.close(id), [store, id])
  if (!request) return null
  return {
    ...request,
    pick(sectionId, actionId) {
      store.choose(id, { sectionId, actionId })
      close()
    },
    cancel: close,
  }
}
