# @gugell/navigation-apps

## 0.3.1

No changes in this release.

## 0.3.0

### Minor Changes

- [#2](https://github.com/gugell/app-kit/pull/2) [`857beb5`](https://github.com/gugell/app-kit/commit/857beb5c7727e332d6d33721a02b3c1a7e34382c) Thanks [@gugell](https://github.com/gugell)! - Google Maps on Android opens through the universal `https://www.google.com/maps/dir/?api=1` link
  instead of `google.navigation:`, which Waze also claims, so Android stopped asking which app to use.
  With no start, navigation begins at once (`dir_action=navigate`); a start is passed as `origin`. The
  probe keeps the intent scheme, since any browser opens the https link.
  
  New: `@gugell/react-native-navigation-apps`, the React Native binding (probe and open through
  `Linking`, options checked before anything opens) with an Expo config plugin for the query schemes.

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
