// The share pack's provider: pure, so it runs in tests and under any presenter.
import {
  copyAction,
  openURLAction,
  type Action,
  type ActionProvider,
  type Platform,
} from '@gugell/nitro-ui-action-sheet/pure'
import { SHARE_TARGETS, messageOf } from './targets'
import type { ShareContent, ShareDestination, ShareOptions, ShareTarget } from './types'

const COPY_GLYPH = { sfSymbol: 'link', material: 'link' }
const MORE_GLYPH = { sfSymbol: 'ellipsis', material: 'more_horiz' }

/** An app row: shown only once the probe says the app is installed. */
interface AppCandidate {
  kind: 'app'
  target: ShareTarget
  url: string
}

/** A row that needs no probe: copy, or the system share sheet. */
interface RowCandidate {
  kind: 'row'
  action: Action
}

/** A destination's row, if it can take this content and its port is there. */
type Candidate = AppCandidate | RowCandidate

function targetFor(destination: ShareDestination, options: ShareOptions): ShareTarget | null {
  if (typeof destination !== 'string') return destination
  switch (destination) {
    case 'messages':
      return { ...SHARE_TARGETS.messages, title: options.labels.messages }
    case 'mail':
      return { ...SHARE_TARGETS.mail, title: options.labels.mail }
    case 'copy':
    case 'more':
      return null
    default:
      return SHARE_TARGETS[destination]
  }
}

function candidate(
  destination: ShareDestination,
  content: ShareContent,
  options: ShareOptions,
  platform: Platform,
): Candidate | null {
  const { copy, onCopied, share, onShared, labels } = options
  if (destination === 'copy') {
    const text = content.url ?? messageOf(content)
    if (!copy || !text) return null
    return {
      kind: 'row',
      action: copyAction({
        id: 'copy',
        title: labels.copy,
        glyph: COPY_GLYPH,
        text,
        copy,
        onCopied: (copied) => {
          onCopied?.(copied)
          onShared?.('copy')
        },
      }),
    }
  }
  if (destination === 'more') {
    if (!share || !messageOf(content)) return null
    return {
      kind: 'row',
      action: {
        id: 'more',
        title: labels.more,
        glyph: MORE_GLYPH,
        run: async () => {
          await share(content)
          onShared?.('more')
        },
      },
    }
  }
  const target = targetFor(destination, options)
  const url = target?.link(content, platform)
  return target && url ? { kind: 'app', target, url } : null
}

/**
 * The share rows, in the order given: each app only when it is installed and can take the content,
 * copy and "more" only with their ports. All apps are probed in one call.
 */
export function shareProvider(options: ShareOptions): ActionProvider<ShareContent> {
  return async (content, context) => {
    const candidates = options.destinations
      .map((destination) => candidate(destination, content, options, context.platform))
      .filter((row): row is Candidate => row !== null)
    const links = candidates.flatMap((row) => (row.kind === 'app' ? [row.url] : []))
    const answers = await context.canOpenURLs(links)
    const installed = new Set(links.filter((_, i) => answers[i] === true))
    const actions = candidates.flatMap((row): Action[] => {
      switch (row.kind) {
        case 'row':
          return [row.action]
        case 'app':
          return installed.has(row.url)
            ? [
                openURLAction({
                  id: row.target.id,
                  title: row.target.title,
                  ...(row.target.glyph && { glyph: row.target.glyph }),
                  url: row.url,
                  openURL: context.openURL,
                  onOpened: () => options.onShared?.(row.target.id),
                }),
              ]
            : []
      }
    })
    return [{ id: 'share', actions }]
  }
}
