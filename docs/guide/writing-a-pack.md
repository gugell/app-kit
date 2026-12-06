# Writing a pack

A pack is an `ActionProvider<S>`: a subject in, sections of actions out.

```ts
import { openURLAction, type ActionProvider } from '@gugell/nitro-ui-action-sheet/pure'

export const calendarProvider: ActionProvider<CalendarEvent> = async (event, context) => {
  const [google] = await context.canOpenURLs(['comgooglecalendar://'])
  return [
    {
      id: 'calendar',
      title: 'Add to calendar',
      actions: google
        ? [openURLAction({ id: 'google', title: 'Google Calendar', url: googleLink(event), openURL: context.openURL })]
        : [],
    },
  ]
}
```

- Import from `@gugell/nitro-ui-action-sheet/pure` so the provider runs in tests without the native module.
- `context.canOpenURLs` is batched: probes from every provider in the sheet are one native call.
- Empty sections are dropped; a sheet with no actions isn't shown.
- Combine packs with `composeProviders(a, b)`: sections keep the order of the providers.
- List every scheme the pack probes in its package.json, so `nitro-app install` declares them in the
  app: `"nitroApp": { "queries": { "ios": [...], "android": { "schemes": [...], "packages": [...] } } }`.
  Keep a test that the field matches the lists in code (as `navigation-apps` and `share` do).
