# @gugell/nitro-ui-action-sheet

A predefined sheet of actions for a subject, in NitroUI apps on iOS and Android. Packs
(`-navigation`, `-share`, your own) turn a subject into sections of actions; the core shows them
and runs the one picked.

- **Two presentations, one switch:** `sheet` is NitroUI's own stack sheet with detents, drawn by
  your screen; `system` is UIAlertController's action sheet on iOS and a list dialog on Android.
- **`canOpenURLs` in one hop:** every URL every provider asks about in the same tick is one native
  call.

```bash
bun add @gugell/nitro-ui-action-sheet
```

Add `node_modules/@gugell/nitro-ui-action-sheet` to `modules` in `app.json`.

```ts
import { configureActionSheet, presentActions, type ActionProvider } from '@gugell/nitro-ui-action-sheet'

const provider: ActionProvider<string> = async (text) => [
  { id: 'text', actions: [{ id: 'log', title: 'Log it', run: () => console.warn(text) }] },
]
await presentActions('hello', provider, { title: 'Hello', cancelTitle: 'Cancel' })
```

See the [docs](https://gugell.github.io/nitro-ui-action-sheet/) for the sheet route and packs.
