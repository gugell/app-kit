import type { ActionPick, ActionSheetRequest } from './types'

interface Pending {
  request: ActionSheetRequest
  choice: ActionPick | null
  settle(choice: ActionPick | null): void
}

/** Sheets waiting for the app's sheet screen, by id. A sheet settles when its screen goes away. */
export function createRequestStore() {
  const pending = new Map<string, Pending>()
  let next = 0

  return {
    /** Adds a request; the promise resolves with the pick once the sheet screen unmounts. */
    open(request: Omit<ActionSheetRequest, 'id'>): { id: string; settled: Promise<ActionPick | null> } {
      next += 1
      const id = `action-sheet-${next}`
      const settled = new Promise<ActionPick | null>((resolve) => {
        pending.set(id, { request: { ...request, id }, choice: null, settle: resolve })
      })
      return { id, settled }
    },
    get(id: string): ActionSheetRequest | null {
      return pending.get(id)?.request ?? null
    },
    choose(id: string, choice: ActionPick): void {
      const entry = pending.get(id)
      if (entry) entry.choice = choice
    },
    /** The sheet is gone: resolve with what was picked, or null. */
    close(id: string): void {
      const entry = pending.get(id)
      if (!entry) return
      pending.delete(id)
      entry.settle(entry.choice)
    },
  }
}

export type RequestStore = ReturnType<typeof createRequestStore>
