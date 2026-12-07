// The Expo config plugin: declares the query schemes the probe needs (iOS LSApplicationQueriesSchemes,
// Android <queries>). Without them canOpenURL answers false whether or not an app is installed.
// The NitroUI twin is `nitro-app install` (@gugell/nitro-app). Merges into what the app already
// declares; never removes an entry.
import { withAndroidManifest, withInfoPlist, type ConfigPlugin } from '@expo/config-plugins'
import type { AndroidManifest } from '@expo/config-plugins'
import { ANDROID_QUERY_PACKAGES, ANDROID_QUERY_SCHEMES, IOS_QUERY_SCHEMES } from '@gugell/navigation-apps'

/** Which entries to declare; each defaults to the catalog's whole list. */
export interface NavigationQueriesOptions {
  iosSchemes?: readonly string[]
  androidSchemes?: readonly string[]
  androidPackages?: readonly string[]
}

type Manifest = AndroidManifest['manifest']
type ManifestQueries = NonNullable<Manifest['queries']>[number]

/** The plist's LSApplicationQueriesSchemes with `schemes` added once each, in order. */
export function withQuerySchemes(existing: unknown, schemes: readonly string[]): string[] {
  const current = Array.isArray(existing) ? existing.filter((s): s is string => typeof s === 'string') : []
  return [...new Set([...current, ...schemes])]
}

const nameOf = (entry: { $?: Record<string, string | undefined> }) => entry.$?.['android:name']

/** The manifest with a VIEW intent per scheme and a package entry per package, each declared once. */
export function withManifestQueries(
  manifest: Manifest,
  schemes: readonly string[],
  packages: readonly string[],
): Manifest {
  const queries: ManifestQueries = manifest.queries?.[0] ?? {}
  const declaredPackages = new Set((queries.package ?? []).map(nameOf))
  const declaredSchemes = new Set(
    (queries.intent ?? []).flatMap((intent) => (intent.data ?? []).map((d) => d.$?.['android:scheme'])),
  )
  const packageEntries = [
    ...(queries.package ?? []),
    ...packages.filter((p) => !declaredPackages.has(p)).map((p) => ({ $: { 'android:name': p } })),
  ]
  const intentEntries = [
    ...(queries.intent ?? []),
    ...schemes
      .filter((s) => !declaredSchemes.has(s))
      .map((scheme) => ({
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        data: [{ $: { 'android:scheme': scheme } }],
      })),
  ]
  return {
    ...manifest,
    queries: [{ ...queries, package: packageEntries, intent: intentEntries }, ...(manifest.queries ?? []).slice(1)],
  }
}

const withNavigationApps: ConfigPlugin<NavigationQueriesOptions | void> = (config, options) => {
  const ios = options?.iosSchemes ?? IOS_QUERY_SCHEMES
  const schemes = options?.androidSchemes ?? ANDROID_QUERY_SCHEMES
  const packages = options?.androidPackages ?? ANDROID_QUERY_PACKAGES
  const withIos = withInfoPlist(config, (c) => {
    c.modResults.LSApplicationQueriesSchemes = withQuerySchemes(c.modResults.LSApplicationQueriesSchemes, ios)
    return c
  })
  return withAndroidManifest(withIos, (c) => {
    c.modResults.manifest = withManifestQueries(c.modResults.manifest, schemes, packages)
    return c
  })
}

export default withNavigationApps
