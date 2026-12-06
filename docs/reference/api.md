# API

## `@gugell/nitro-ui-action-sheet`

| Export                                                                                                     |                                                                                                      |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `configureActionSheet({ presentation, openSheet, afterDismissMs })`                                        | App-wide settings.                                                                                   |
| `presentActions(subject, provider, { title, message, cancelTitle, presentation, openDirectlyWhenSingle })` | Shows the actions and runs the pick. Resolves `{ sectionId, actionId }` or `null`.                   |
| `useActionSheetRequest(id, close)`                                                                         | For the `sheet` route's screen: `{ title, message, cancelTitle, sections, pick, cancel }` or `null`. |
| `composeProviders(...providers)`                                                                           | One provider from several; sections in order.                                                        |
| `openURLAction`, `copyAction`                                                                              | Ready-made actions.                                                                                  |
| `Action`, `ActionSection`, `ActionProvider`, `ProviderContext`, `Glyph`, `Presentation`                    | Types.                                                                                               |

`@gugell/nitro-ui-action-sheet/pure` exports the same helpers and types without the native module.
`@gugell/nitro-ui-action-sheet/engine` exports `createActionSheet(native)` for tests and other hosts.

## `@gugell/nitro-ui-action-sheet-navigation`

`openDirections`, `presentLocation`, `directionsProvider`, `locationProvider`, `coordinatesText`,
`placeLink`, the catalog's `IOS_QUERY_SCHEMES`, `ANDROID_QUERY_SCHEMES`, `ANDROID_QUERY_PACKAGES`.

## `@gugell/nitro-ui-action-sheet-share`

`presentShare`, `shareProvider`, `SHARE_TARGETS`, `messageOf`, `SHARE_IOS_QUERY_SCHEMES`,
`SHARE_ANDROID_QUERY_SCHEMES`, `SHARE_ANDROID_QUERY_PACKAGES`.

## `@gugell/navigation-apps`

`NavigationApp`, `APP_NAMES`, `APP_KINDS`, `isRideHail`, `buildAppUrl`, `getWebFallbackUrl`,
`buildAppleMapsWebUrl`, `buildGoogleMapsWebUrl`, `buildAddressAppUrl`, `getAddressWebFallbackUrl`,
`directionsUrl`, `directionsWebUrl`, `APP_PRESENTATION_ORDER`, `APPS_BY_PLATFORM`, `findAvailableApps`,
`bestApp`, `openNavigation`, `sortAvailableApps`, `probeUrl`, `query`, `formEncode`, the query lists.
