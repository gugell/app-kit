# app-kit

Building blocks for [NitroUI](https://nitro-ui.com) apps on iOS and Android, one package per job.
The first ones: action sheets, a predefined sheet of actions for whatever the person picked. Give it a subject (a place, something to share) and a pack works out
the actions: directions in every installed maps app, copy the address, share to WhatsApp…

| Package                                                           | What                                                                                                                                                                     |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`@gugell/nitro-ui-action-sheet`](packages/core)                  | The core: providers in, a pick out. Shown in NitroUI's own sheet with detents, or the system action sheet. Batched `canOpenURLs` (one native call for every app probed). |
| [`@gugell/nitro-ui-action-sheet-navigation`](packages/navigation) | Directions in every installed maps, transit and ride app; copy address or coordinates; share the place.                                                                  |
| [`@gugell/nitro-ui-action-sheet-share`](packages/share)           | Share destinations in the order you choose: WhatsApp, Telegram, Viber, Messenger, X, Messages, Mail, copy link, the system share sheet.                                  |
| [`@gugell/navigation-apps`](packages/navigation-apps)             | The app catalog behind the navigation pack: deep links, web fallbacks, presentation order, query schemes. Plain TypeScript, also used from React Native.                 |
| [`@gugell/nitro-app`](packages/cli)                               | The `nitro-app` CLI: `install` writes the URL schemes your packages probe into Info.plist and the Android manifest, `doctor` checks them.                                |

| A place, in NitroUI's sheet                                                               | Share destinations                                                                           | The system action sheet                                                                            |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| <img src="docs/public/screenshots/ios-place-sheet.png" width="260" alt="The place sheet"> | <img src="docs/public/screenshots/ios-share-sheet.png" width="260" alt="Share destinations"> | <img src="docs/public/screenshots/ios-place-system.png" width="260" alt="The system action sheet"> |

iOS 26 simulator, release build. Share lists only the apps that are installed.

```ts
import { configureActionSheet } from '@gugell/nitro-ui-action-sheet'
import { openDirections } from '@gugell/nitro-ui-action-sheet-navigation'

configureActionSheet({ presentation: 'system' })

await openDirections(
  { name: 'Porgy & Bess', point: { lat: 48.2047, lng: 16.3737 } },
  { labels: { directions: 'Directions', ride: 'Ride' }, cancelTitle: 'Cancel' },
)
```

Docs: https://gugell.github.io/app-kit/

## Develop

```bash
pnpm install
pnpm test        # builds the catalog, then every package's tests
pnpm typecheck
pnpm lint && pnpm format:check
pnpm specs       # regenerate the native bindings after changing a *.nitro.ts spec
pnpm docs:dev
```

A change to a package ships with a changeset (`pnpm changeset`). Releases publish to npm with
trusted publishing from `.github/workflows/release.yml`.

MIT licensed.
