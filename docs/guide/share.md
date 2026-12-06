# Share pack

```ts
presentShare(
  { text: 'Porgy & Bess tonight', url: 'https://example.com/porgy', title: 'Porgy & Bess' },
  {
    destinations: ['whatsapp', 'telegram', 'messages', 'mail', 'copy', 'more'],
    labels: { messages: 'Messages', mail: 'Mail', copy: 'Copy link', more: 'More…' },
    copy: (text) => Clipboard.setString(text),
    share: (content) => Share.share(content),
    cancelTitle: 'Cancel',
  },
)
```

- Rows keep the order of `destinations`.
- An app row shows only when the app is installed and can take the content (Messenger takes only
  a link).
- `copy` copies the link (else the text); `more` opens the system share sheet. Each needs its port.

| Destination | Link                                            |
| ----------- | ----------------------------------------------- |
| `whatsapp`  | `whatsapp://send?text=`                         |
| `telegram`  | `tg://msg_url?url=&text=` (or `tg://msg?text=`) |
| `viber`     | `viber://forward?text=`                         |
| `messenger` | `fb-messenger://share?link=`                    |
| `x`         | `twitter://post?message=`                       |
| `messages`  | `sms:&body=` (iOS), `sms:?body=` (Android)      |
| `mail`      | `mailto:?subject=&body=`                        |

## Your own destinations

```ts
const line: ShareTarget = {
  id: 'line',
  title: 'LINE',
  scheme: 'line',
  link: (content) => (content.url ? `line://msg/text/${encodeURIComponent(content.url)}` : null),
}
presentShare(content, { destinations: [line, 'whatsapp', 'more'], labels, cancelTitle: 'Cancel' })
```

List its scheme in your app's package.json, `"nitroApp": { "queries": { "ios": ["line"], "android": { "schemes": ["line"] } } }`, and run `npx nitro-app install`.
