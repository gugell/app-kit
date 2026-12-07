# React Native

`@gugell/react-native-navigation-apps` is the React Native twin of the navigation pack: the same
catalog (`@gugell/navigation-apps`) decides which apps, in what order and with which links; this
package probes and opens them through React Native's `Linking`. It draws no UI: list the apps in
your own sheet.

```sh
npm install @gugell/react-native-navigation-apps
```

```ts
import { getAvailableApps, navigate, navigateWithBestApp, isRideHail } from '@gugell/react-native-navigation-apps'

const apps = await getAvailableApps() // installed, in presentation order, one probe for all
await navigate(apps[0].app, { destination: { lat: 48.2085, lng: 16.3731 }, destinationName: 'Stephansdom' })
await navigateWithBestApp({ destination: { lat: 48.2085, lng: 16.3731 } }) // Apple Maps on iOS, else Google, Waze…
```

- Options are checked before anything opens: a destination off the globe, a `NaN` or an unknown
  travel mode throws a `TypeError` (data from a CMS or a deep link arrives unchecked).
- An app link that fails opens the app's web page instead; `navigate` throws when neither opens.
- Google Maps on Android opens through `https://www.google.com/maps/dir/?api=1…`, which Google Maps
  owns, so Android doesn't ask which app to use (Waze also claims `google.navigation:`).
- `createNavigator({ platform, canOpenURLs, openURL })` binds the same calls to other ports (tests,
  another runtime).

## Query schemes (Expo)

`canOpenURL` answers `false` for a scheme the app hasn't declared, installed or not. The Expo config
plugin declares the catalog's lists (iOS `LSApplicationQueriesSchemes`, Android `<queries>`), merged
into what the app already has:

```json
{ "expo": { "plugins": ["@gugell/react-native-navigation-apps"] } }
```

Pass `{ iosSchemes, androidSchemes, androidPackages }` to declare fewer. Apps that write their native
config another way read the lists from the catalog: `IOS_QUERY_SCHEMES`, `ANDROID_QUERY_SCHEMES`,
`ANDROID_QUERY_PACKAGES`. A NitroUI app runs `nitro-app install` instead.
