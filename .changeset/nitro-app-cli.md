---
'@gugell/nitro-app': minor
'@gugell/navigation-apps': minor
'@gugell/nitro-ui-action-sheet-share': minor
---

New: the `nitro-app` CLI (`@gugell/nitro-app`). `nitro-app install` writes the URL schemes and
Android packages your dependencies probe into Info.plist (`LSApplicationQueriesSchemes`) and the
Android manifest (`<queries>`); `nitro-app doctor` checks them and exits 1 when one is missing.
Packages list what they probe under `nitroApp.queries` in their package.json, as
`@gugell/navigation-apps` and `@gugell/nitro-ui-action-sheet-share` now do. The repository moved to
`gugell/app-kit`.
