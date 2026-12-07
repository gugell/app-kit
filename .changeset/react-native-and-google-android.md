---
'@gugell/navigation-apps': minor
'@gugell/react-native-navigation-apps': minor
---

Google Maps on Android opens through the universal `https://www.google.com/maps/dir/?api=1` link
instead of `google.navigation:`, which Waze also claims, so Android stopped asking which app to use.
With no start, navigation begins at once (`dir_action=navigate`); a start is passed as `origin`. The
probe keeps the intent scheme, since any browser opens the https link.

New: `@gugell/react-native-navigation-apps`, the React Native binding (probe and open through
`Linking`, options checked before anything opens) with an Expo config plugin for the query schemes.
