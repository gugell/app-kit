# Getting started

## Install

```bash
bun add @gugell/nitro-ui-action-sheet @gugell/nitro-ui-action-sheet-navigation @gugell/nitro-ui-action-sheet-share
```

The core has a small native module (the system sheet and the URL probe). Add it to `app.json`:

```json
{ "modules": ["node_modules/@gugell/nitro-ui-action-sheet"] }
```

The packs are plain TypeScript on top of the core.

## Declare the apps you probe

iOS and Android only tell an app about other apps it declares, and a NitroUI package can't add
the declarations itself. The [`nitro-app` CLI](./cli) writes them from what your packages list:

```sh
npm install -D @gugell/nitro-app
npx nitro-app install   # LSApplicationQueriesSchemes in Info.plist, <queries> in AndroidManifest.xml
npx nitro-app doctor    # in CI: exits 1 when a scheme is missing
```

A scheme left out is not an error at runtime: the app just never appears. That is why `doctor`
belongs in CI.

## Show a sheet

```ts
import { configureActionSheet } from '@gugell/nitro-ui-action-sheet'
import { openDirections } from '@gugell/nitro-ui-action-sheet-navigation'

configureActionSheet({ presentation: 'system' })

await openDirections(
  { name: 'Porgy & Bess', point: { lat: 48.2047, lng: 16.3737 }, address: 'Riemergasse 11, 1010 Wien' },
  { labels: { directions: 'Directions', ride: 'Ride' }, cancelTitle: 'Cancel' },
)
```

Next: draw it in [NitroUI's own sheet](./presentation).
