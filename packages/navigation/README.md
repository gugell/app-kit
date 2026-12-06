# @gugell/nitro-ui-action-sheet-navigation

Directions and place actions for `@gugell/nitro-ui-action-sheet`: every installed maps, transit
and ride app (Apple Maps, Google Maps and Waze first; ride-hailing in its own section), copy the
address or coordinates, share the place. One installed app opens directly.

```ts
import { openDirections, presentLocation } from '@gugell/nitro-ui-action-sheet-navigation'

const place = { name: 'Porgy & Bess', point: { lat: 48.2047, lng: 16.3737 }, address: 'Riemergasse 11, 1010 Wien' }
await openDirections(place, { labels: { directions: 'Directions', ride: 'Ride' }, cancelTitle: 'Cancel' })
```

iOS and Android only report apps the host app declares: add `IOS_QUERY_SCHEMES` to
`LSApplicationQueriesSchemes` and `ANDROID_QUERY_SCHEMES` / `ANDROID_QUERY_PACKAGES` to the
manifest's `<queries>` ([setup](https://gugell.github.io/nitro-ui-action-sheet/guide/navigation)).
