# @gugell/react-native-navigation-apps

## 0.3.1

### Patch Changes

- Updated dependencies []:
  - @gugell/navigation-apps@0.3.1

## 0.3.0

### Minor Changes

- [#2](https://github.com/gugell/app-kit/pull/2) [`857beb5`](https://github.com/gugell/app-kit/commit/857beb5c7727e332d6d33721a02b3c1a7e34382c) Thanks [@gugell](https://github.com/gugell)! - Google Maps on Android opens through the universal `https://www.google.com/maps/dir/?api=1` link
  instead of `google.navigation:`, which Waze also claims, so Android stopped asking which app to use.
  With no start, navigation begins at once (`dir_action=navigate`); a start is passed as `origin`. The
  probe keeps the intent scheme, since any browser opens the https link.
  
  New: `@gugell/react-native-navigation-apps`, the React Native binding (probe and open through
  `Linking`, options checked before anything opens) with an Expo config plugin for the query schemes.

### Patch Changes

- Updated dependencies [[`857beb5`](https://github.com/gugell/app-kit/commit/857beb5c7727e332d6d33721a02b3c1a7e34382c)]:
  - @gugell/navigation-apps@0.3.0
