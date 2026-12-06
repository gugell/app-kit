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

iOS and Android only tell an app about other apps it declares. NitroUI packages can't add these
for you, so the host app lists them:

- **iOS**: `LSApplicationQueriesSchemes` in `ios/NitroUI/Info.plist` holds every scheme in
  `IOS_QUERY_SCHEMES` (navigation) and `SHARE_IOS_QUERY_SCHEMES` (share).
- **Android**: `<queries>` in `AndroidManifest.xml` holds one `<intent>` (`VIEW` + `<data android:scheme>`)
  per scheme in `ANDROID_QUERY_SCHEMES` / `SHARE_ANDROID_QUERY_SCHEMES`, and one `<package>` per id
  in `ANDROID_QUERY_PACKAGES` / `SHARE_ANDROID_QUERY_PACKAGES`.

A scheme left out is not an error: the app just never appears. Keep a test that reads both files
and checks they cover the lists.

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
