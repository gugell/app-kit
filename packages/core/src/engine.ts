// The action sheet without its native bindings: providers in, a pick out. index.ts binds the
// NitroUI natives; tests bind fakes.
import { batchedProbe } from './probe'
import { createRequestStore } from './requests'
import type {
  Action,
  ActionPick,
  ActionProvider,
  ActionSection,
  ActionSheetConfig,
  ActionSheetNative,
  PresentOptions,
  ProviderContext,
} from './types'

interface Row {
  section: ActionSection
  action: Action
}

const DEFAULT_CONFIG: ActionSheetConfig = { presentation: 'system', afterDismissMs: 350 }

/** Runs every provider at once and keeps their sections in order. */
export function composeProviders<S>(...providers: ActionProvider<S>[]): ActionProvider<S> {
  return async (subject, context) => (await Promise.all(providers.map((p) => p(subject, context)))).flat()
}

export function createActionSheet(native: ActionSheetNative) {
  const requests = createRequestStore()
  let config = DEFAULT_CONFIG

  const context = (): ProviderContext => ({
    platform: native.platform,
    canOpenURLs: batchedProbe(native.canOpenURLs),
    openURL: native.openURL,
  })

  /** The sections a subject gets, without the empty ones. */
  async function actionsFor<S>(subject: S, provider: ActionProvider<S>): Promise<ActionSection[]> {
    return (await provider(subject, context())).filter((section) => section.actions.length > 0)
  }

  async function pickInSystemSheet(rows: Row[], options: PresentOptions): Promise<Row | null> {
    const index = await native.showSystemSheet({
      ...(options.title !== undefined && { title: options.title }),
      ...(options.message !== undefined && { message: options.message }),
      actions: rows.map(({ action }) => ({ title: action.title, destructive: action.destructive === true })),
      cancelTitle: options.cancelTitle,
    })
    return rows[index] ?? null
  }

  async function pickInSheet(
    sections: ActionSection[],
    rows: Row[],
    options: PresentOptions,
    openSheet: (id: string) => void,
  ): Promise<Row | null> {
    const { id, settled } = requests.open({
      ...(options.title !== undefined && { title: options.title }),
      ...(options.message !== undefined && { message: options.message }),
      cancelTitle: options.cancelTitle,
      sections,
    })
    openSheet(id)
    const choice = await settled
    if (!choice) return null
    await native.wait(config.afterDismissMs)
    return rows.find((row) => row.section.id === choice.sectionId && row.action.id === choice.actionId) ?? null
  }

  async function choose(sections: ActionSection[], options: PresentOptions): Promise<Row | null> {
    const rows = sections.flatMap((section) => section.actions.map((action) => ({ section, action })))
    const [first] = rows
    if (!first) return null
    if (rows.length === 1 && options.openDirectlyWhenSingle) return first
    const presentation = options.presentation ?? config.presentation
    switch (presentation) {
      case 'sheet':
        return config.openSheet
          ? pickInSheet(sections, rows, options, config.openSheet)
          : pickInSystemSheet(rows, options)
      case 'system':
        return pickInSystemSheet(rows, options)
    }
  }

  return {
    requests,
    /** App-wide settings: the default presentation and how to open the app's sheet route. */
    configure(next: Partial<ActionSheetConfig>): void {
      config = { ...config, ...next }
    },
    actionsFor,
    /**
     * Shows the subject's actions and runs the one picked. Resolves with the pick, or null when the
     * person cancelled or there was nothing to show.
     */
    async present<S>(subject: S, provider: ActionProvider<S>, options: PresentOptions): Promise<ActionPick | null> {
      const sections = await actionsFor(subject, provider)
      const picked = await choose(sections, options)
      if (!picked) return null
      await picked.action.run()
      return { sectionId: picked.section.id, actionId: picked.action.id }
    },
  }
}

export type ActionSheet = ReturnType<typeof createActionSheet>
