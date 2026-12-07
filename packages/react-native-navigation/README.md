# @gugell/react-native-navigation-apps

Directions in React Native: every installed maps, transit and ride app from
[`@gugell/navigation-apps`](../navigation-apps), probed and opened through `Linking`, plus an Expo
config plugin that declares the query schemes. The NitroUI twin is
[`@gugell/nitro-ui-action-sheet-navigation`](../navigation).

```ts
import { getAvailableApps, navigate, navigateWithBestApp } from '@gugell/react-native-navigation-apps'
```

```json
{ "expo": { "plugins": ["@gugell/react-native-navigation-apps"] } }
```

Docs: https://gugell.github.io/app-kit/guide/react-native
