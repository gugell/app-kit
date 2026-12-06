# @gugell/nitro-app

iOS and Android only tell an app which other apps are installed when the app declares them first:
`LSApplicationQueriesSchemes` in Info.plist, `<queries>` in the Android manifest. A NitroUI package
can't add those itself, so `@gugell/nitro-app` does it from what your packages list.

```sh
npm install -D @gugell/nitro-app

npx nitro-app doctor    # what's missing, and which package needs it; exits 1 when something is
npx nitro-app install   # writes what's missing
```

```
iOS ios/NitroUI/Info.plist: all 25 declared.
Android android/app/src/main/AndroidManifest.xml: 2 of 36 missing:
  whatsapp  (@gugell/nitro-ui-action-sheet-share)
  com.whatsapp  (@gugell/nitro-ui-action-sheet-share)
```

Run `doctor` in CI and `install` after adding a package. Both take `--cwd <app folder>`.

## What it writes

- **iOS**: the missing schemes go at the end of `LSApplicationQueriesSchemes` (the key is added
  when there is none). Entries you added stay, and so does the rest of the file. It warns past
  50 schemes, the most iOS reads.
- **Android**: one `<queries>` block between two `nitro-app` comments, with what your own
  `<queries>` don't already declare. A second `install` replaces that block; it never adds another.

## Where the lists come from

Every dependency, direct or not, can list what it probes in its package.json:

```json
{
  "nitroApp": {
    "queries": {
      "ios": ["comgooglemaps", "waze"],
      "android": { "schemes": ["google.navigation", "waze"], "packages": ["com.waze"] }
    }
  }
}
```

The app's own package.json can do the same for schemes it probes itself.

## Configuration

By default the CLI uses the one `ios/<target>/Info.plist` and `android/app/src/main/AndroidManifest.xml`.
Name others in the app's package.json:

```json
{
  "nitroApp": {
    "ios": { "infoPlist": "ios/MyApp/Info.plist" },
    "android": { "manifest": "android/app/src/main/AndroidManifest.xml" }
  }
}
```

## In tests

The same checks are a library:

```ts
import { checkApp, isComplete, formatReport } from '@gugell/nitro-app'

const report = checkApp({ appDir: process.cwd(), write: false })
if (!isComplete(report)) throw new Error(formatReport(report))
```
