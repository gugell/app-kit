# @gugell/navigation-apps

## 0.2.0

### Minor Changes

- [`a1a76c2`](https://github.com/gugell/app-kit/commit/a1a76c2260b8026babd2082c2fa9f706d25a6938) Thanks [@gugell](https://github.com/gugell)! - New: the `nitro-app` CLI (`@gugell/nitro-app`). `nitro-app install` writes the URL schemes and
  Android packages your dependencies probe into Info.plist (`LSApplicationQueriesSchemes`) and the
  Android manifest (`<queries>`); `nitro-app doctor` checks them and exits 1 when one is missing.
  Packages list what they probe under `nitroApp.queries` in their package.json, as
  `@gugell/navigation-apps` and `@gugell/nitro-ui-action-sheet-share` now do. The repository moved to
  `gugell/app-kit`.

- [`69c81cf`](https://github.com/gugell/app-kit/commit/69c81cf3f351fbb9c34f3e2c1ee903654e26b93a) Thanks [@gugell](https://github.com/gugell)! - `directionsWebUrl` is the link for a web page: it points at the coordinates when there is a point
  (never the name, which Google searches for), else the address, and sets the travel mode only when
  one is given, so the maps app keeps the visitor's own choice. The navigation pack's browser row and
  fallback use it too. `getWebFallbackUrl` (Yayando's frozen launcher fallback) is unchanged.
