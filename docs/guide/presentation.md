# Presentation

`presentation` is set once in `configureActionSheet` and can be overridden per sheet.

|                                    | `system`                                           | `sheet`                                                           |
| ---------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| iOS                                | UIAlertController action sheet (a popover on iPad) | NitroUI's stack sheet (`presentation: 'modal'`) with your detents |
| Android                            | A list dialog                                      | NitroUI's bottom sheet                                            |
| Section headings, icons, subtitles | No                                                 | Yes, drawn by your screen                                         |
| Setup                              | None                                               | One route and one screen                                          |

On iOS 26, in a release build of a NitroUI app:

| `sheet`: a place                                                              | `sheet`: share                                                                   | `system`: a place                                                                 |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![The place sheet in NitroUI's stack sheet](/screenshots/ios-place-sheet.png) | ![Share destinations, only the installed ones](/screenshots/ios-share-sheet.png) | ![The same actions in the system action sheet](/screenshots/ios-place-system.png) |

On iOS 26 the system sheet has no Cancel row: a tap outside it cancels.

## The `sheet` route

The core never draws rows itself: your screen does, with your own components, so the sheet looks
like the rest of the app.

```tsx
// App.tsx
;<Stack.Screen
  name="Actions"
  component={ActionsScreen}
  options={{ presentation: 'modal', headerShown: false, sheetGrabberVisible: true, sheetAllowedDetents: [0.5, 1] }}
/>

// at start
configureActionSheet({
  presentation: 'sheet',
  openSheet: (id) => navigationRef.navigate('Actions', { id }),
})
```

```tsx
// ActionsScreen.tsx
import { useActionSheetRequest } from '@gugell/nitro-ui-action-sheet'

export function ActionsScreen() {
  const { id } = useRoute().params
  const navigation = useNavigation()
  const sheet = useActionSheetRequest(id, () => navigation.goBack())
  if (!sheet) return null
  return <MySheet title={sheet.title} sections={sheet.sections} onPick={sheet.pick} onCancel={sheet.cancel} />
}
```

`pick(sectionId, actionId)` records the choice and closes the sheet. The action runs once the
screen has unmounted and `afterDismissMs` (350 ms by default) has passed, so a share sheet it opens
isn't presented over a sheet that is still closing. Swiping the sheet away is a cancel.

Without `openSheet`, `sheet` falls back to `system`.
