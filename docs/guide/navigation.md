# Navigation pack

`@gugell/nitro-ui-action-sheet-navigation` works on a `LocationSubject`:

```ts
interface LocationSubject {
  name?: string
  point?: { lat: number; lng: number }
  address?: string
  transportMode?: 'driving' | 'walking' | 'transit' | 'bicycling'
}
```

## Directions

```ts
openDirections(place, {
  labels: { directions: 'Directions', ride: 'Ride', browser: 'Maps in the browser' },
  cancelTitle: 'Cancel',
})
```

- Every app the platform links is probed in one call; Apple Maps on iOS is never probed.
- Order: Apple Maps, Google Maps, Waze, Citymapper, Transit, Moovit, HERE, Sygic, Yandex, TomTom…
- Ride-hailing apps (Uber, Lyft, Cabify, 99 Taxi) get their own section (`withoutRide` drops them).
- One installed app opens directly, without a sheet.
- A place with only an address is offered to the apps that take one (Apple Maps, Google Maps,
  Waze, Citymapper, Uber).
- An app link that fails opens the app's web page instead. With no app at all, `labels.browser`
  adds one row for Google Maps in the browser.

## Everything for a place

```ts
presentLocation(place, {
  labels: {
    directions: 'Directions',
    ride: 'Ride',
    copyAddress: 'Copy address',
    copyCoordinates: 'Copy coordinates',
    share: 'Share',
  },
  copy: (text) => Clipboard.setString(text),
  share: (content) => Share.share(content),
  cancelTitle: 'Cancel',
})
```

Copy and share are ports: pass `nitro-ui-clipboard` and `nitro-ui-share` (or anything else), and
leave one out to drop its rows.

## Declarations

`npx nitro-app install` writes every scheme the catalog probes (`IOS_QUERY_SCHEMES`,
`ANDROID_QUERY_SCHEMES`, `ANDROID_QUERY_PACKAGES`) into Info.plist and the Android manifest; see the
[CLI](./cli). By hand, it is:

```xml
<!-- Info.plist -->
<key>LSApplicationQueriesSchemes</key>
<array>
  <string>comgooglemaps</string>
  <string>waze</string>
  <!-- …every IOS_QUERY_SCHEMES entry -->
</array>
```

```xml
<!-- AndroidManifest.xml -->
<queries>
  <intent><action android:name="android.intent.action.VIEW" /><data android:scheme="google.navigation" /></intent>
  <!-- …one per ANDROID_QUERY_SCHEMES entry -->
  <package android:name="com.google.android.apps.maps" />
</queries>
```

The catalog is its own package, [`@gugell/navigation-apps`](https://www.npmjs.com/package/@gugell/navigation-apps),
for React Native apps or anything else that needs the same links.
