# @gugell/nitro-app

## 0.3.1

### Patch Changes

- [#4](https://github.com/gugell/app-kit/pull/4) [`1b6c36a`](https://github.com/gugell/app-kit/commit/1b6c36a8aa957b9e9ee0fdf9681de000e6873035) Thanks [@gugell](https://github.com/gugell)! - 0.3.0 shipped without its built `dist`, so the `nitro-app` command was missing. Every package with a
  build now builds in the release step and before it is packed.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes

- [`a1a76c2`](https://github.com/gugell/app-kit/commit/a1a76c2260b8026babd2082c2fa9f706d25a6938) Thanks [@gugell](https://github.com/gugell)! - New: the `nitro-app` CLI (`@gugell/nitro-app`). `nitro-app install` writes the URL schemes and
  Android packages your dependencies probe into Info.plist (`LSApplicationQueriesSchemes`) and the
  Android manifest (`<queries>`); `nitro-app doctor` checks them and exits 1 when one is missing.
  Packages list what they probe under `nitroApp.queries` in their package.json, as
  `@gugell/navigation-apps` and `@gugell/nitro-ui-action-sheet-share` now do. The repository moved to
  `gugell/app-kit`.
