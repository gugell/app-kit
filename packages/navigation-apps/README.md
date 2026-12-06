# @gugell/navigation-apps

Every navigation and ride app a phone may have, with the deep link and web fallback for
directions to a place. Plain TypeScript (ESM and CommonJS), no runtime dependencies: React Native,
NitroUI, web pages and Node config files use the same catalog.

```ts
import { NavigationApp, buildAppUrl, findAvailableApps, IOS_QUERY_SCHEMES } from '@gugell/navigation-apps'

buildAppUrl(NavigationApp.WAZE, { destination: { lat: 48.2, lng: 16.37 } }, 'ios')
// 'waze://?ll=48.2,16.37&navigate=yes'

// Probing goes through a port: React Native's Linking, NitroUI's batched probe, a test fake.
const apps = await findAvailableApps('ios', (urls) => Promise.all(urls.map((u) => Linking.canOpenURL(u))))
```

On a web page, which can't ask what is installed, `directionsWebUrl` gives one link: to the
coordinates when there is a point, else the address, with the travel mode only when you pass one.

```ts
directionsWebUrl(NavigationApp.GOOGLE_MAPS, { point: { lat: 48.2, lng: 16.37 } })
// 'https://www.google.com/maps/dir/?api=1&destination=48.2%2C16.37'
```

Links are built with a standard form encoder (`query`), so every runtime writes the same bytes.
