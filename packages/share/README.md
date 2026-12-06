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

Declare `SHARE_IOS_QUERY_SCHEMES` and `SHARE_ANDROID_QUERY_*` in the host app
([setup](https://gugell.github.io/nitro-ui-action-sheet/guide/share)).
