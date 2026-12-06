/**
 * URL schemes the catalog probes on iOS. The host app must list them under
 * `LSApplicationQueriesSchemes` in Info.plist, or iOS answers "not installed" for every one.
 */
export const IOS_QUERY_SCHEMES: readonly string[] = [
  'comgooglemaps',
  'waze',
  'citymapper',
  'uber',
  'lyft',
  'navigon',
  'transit',
  'yandexnavi',
  'tomtomhome',
  'com.sygic.aura',
  'here.directions',
  'moovit',
  'mapsme',
  'cabify',
  'baidumap',
  'taxis99',
  'iosamap',
  'bingmaps',
]

/**
 * Android package visibility. Android 11+ answers "can't open" for any scheme the app has not
 * declared in `<queries>`, installed or not, so every scheme the Android deep links use is listed.
 * test/schemes.test.ts fails when this list stops covering them.
 */
export const ANDROID_QUERY_SCHEMES: readonly string[] = [
  // Generic map and web targets used for fallbacks.
  'geo',
  'http',
  'https',
  // One per app buildAppUrl targets on Android.
  'google.navigation',
  'waze',
  'citymapper',
  'uber',
  'lyft',
  'navigon',
  'transit',
  'yandexnavi',
  'tomtomhome',
  'com.sygic.aura',
  'here.directions',
  'moovit',
  'mapsme',
  'cabify',
  'baidumap',
  'taxis99',
  'iosamap',
  'bingmaps',
]

/**
 * Applications queried by package name rather than by scheme. Only confirmed ids are listed; an
 * unverified guess is worse than an absent entry, because it reads as a declaration.
 */
export const ANDROID_QUERY_PACKAGES: readonly string[] = [
  'com.google.android.apps.maps',
  'com.waze',
  'com.citymapper.app.release',
]
