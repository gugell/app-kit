# @gugell/nitro-ui-action-sheet-share

Share destinations for `@gugell/nitro-ui-action-sheet`, in the order you choose: WhatsApp,
Telegram, Viber, Messenger, X, Messages, Mail, copy link and the system share sheet. Apps that
aren't installed are left out; your own destinations (LINE, Signal…) take the same shape.

```ts
import { presentShare } from '@gugell/nitro-ui-action-sheet-share'

await presentShare(
  { text: 'Porgy & Bess tonight', url: 'https://example.com/porgy' },
  {
    destinations: ['whatsapp', 'telegram', 'messages', 'copy', 'more'],
    labels: { messages: 'Messages', mail: 'Mail', copy: 'Copy link', more: 'More…' },
    cancelTitle: 'Cancel',
  },
)
```

The host app declares the schemes it probes: `npx nitro-app install`
([`@gugell/nitro-app`](https://www.npmjs.com/package/@gugell/nitro-app)) writes them
([setup](https://gugell.github.io/app-kit/guide/share)).
