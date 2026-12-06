// Compose links for the apps a message can be shared to. Each is the app's documented
// "send this text" link; probing the same link tells whether the app is installed.
import type { Platform } from '@gugell/nitro-ui-action-sheet/pure'
import type { ShareContent, ShareTarget } from './types'

const enc = encodeURIComponent

/** The text and link as one message ("Porgy & Bess https://…"); null when there is nothing to send. */
export function messageOf(content: ShareContent): string | null {
  const parts = [content.text, content.url].filter((part): part is string => Boolean(part && part.trim()))
  return parts.length > 0 ? parts.join(' ') : null
}

const withMessage =
  (build: (message: string, content: ShareContent, platform: Platform) => string) =>
  (content: ShareContent, platform: Platform): string | null => {
    const message = messageOf(content)
    return message ? build(message, content, platform) : null
  }

const CHAT = { sfSymbol: 'bubble.left.and.bubble.right', material: 'chat' }

/** The apps the pack can compose in. Messages and Mail are system apps: named by `ShareLabels`. */
export const SHARE_TARGETS = {
  whatsapp: {
    id: 'whatsapp',
    title: 'WhatsApp',
    glyph: CHAT,
    scheme: 'whatsapp',
    androidPackage: 'com.whatsapp',
    link: withMessage((message) => `whatsapp://send?text=${enc(message)}`),
  },
  telegram: {
    id: 'telegram',
    title: 'Telegram',
    glyph: { sfSymbol: 'paperplane', material: 'send' },
    scheme: 'tg',
    androidPackage: 'org.telegram.messenger',
    link: withMessage((message, content) =>
      content.url
        ? `tg://msg_url?url=${enc(content.url)}${content.text ? `&text=${enc(content.text)}` : ''}`
        : `tg://msg?text=${enc(message)}`,
    ),
  },
  viber: {
    id: 'viber',
    title: 'Viber',
    glyph: CHAT,
    scheme: 'viber',
    androidPackage: 'com.viber.voip',
    link: withMessage((message) => `viber://forward?text=${enc(message)}`),
  },
  messenger: {
    id: 'messenger',
    title: 'Messenger',
    glyph: CHAT,
    scheme: 'fb-messenger',
    androidPackage: 'com.facebook.orca',
    // Messenger's share link takes a link and nothing else.
    link: (content: ShareContent) => (content.url ? `fb-messenger://share?link=${enc(content.url)}` : null),
  },
  x: {
    id: 'x',
    title: 'X',
    glyph: { sfSymbol: 'text.bubble', material: 'edit_note' },
    scheme: 'twitter',
    androidPackage: 'com.twitter.android',
    link: withMessage((message) => `twitter://post?message=${enc(message)}`),
  },
  messages: {
    id: 'messages',
    title: 'Messages',
    glyph: { sfSymbol: 'message', material: 'sms' },
    scheme: 'sms',
    // iOS reads the body after `&`, Android after `?`.
    link: withMessage((message, _content, platform) =>
      platform === 'ios' ? `sms:&body=${enc(message)}` : `sms:?body=${enc(message)}`,
    ),
  },
  mail: {
    id: 'mail',
    title: 'Mail',
    glyph: { sfSymbol: 'envelope', material: 'mail' },
    scheme: 'mailto',
    link: withMessage((message, content) => `mailto:?subject=${enc(content.title ?? '')}&body=${enc(message)}`),
  },
} satisfies Record<string, ShareTarget>

const BUILT_IN = Object.values(SHARE_TARGETS)

/** Schemes for `LSApplicationQueriesSchemes`: without them iOS answers "not installed" for every app. */
export const SHARE_IOS_QUERY_SCHEMES: readonly string[] = BUILT_IN.map((target) => target.scheme)

/** Schemes for Android `<queries>` (`<intent>` with `VIEW` and the scheme). */
export const SHARE_ANDROID_QUERY_SCHEMES: readonly string[] = BUILT_IN.map((target) => target.scheme)

/** Packages for Android `<queries>`. */
export const SHARE_ANDROID_QUERY_PACKAGES: readonly string[] = BUILT_IN.flatMap((target) =>
  'androidPackage' in target ? [target.androidPackage] : [],
)
