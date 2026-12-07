import { describe, expect, it } from 'vitest'
import { ANDROID_QUERY_PACKAGES, ANDROID_QUERY_SCHEMES, IOS_QUERY_SCHEMES } from '@gugell/navigation-apps'
import { withManifestQueries, withQuerySchemes } from '../src/expo'

describe('iOS query schemes', () => {
  it('adds the catalog after what the app declares, once each', () => {
    const schemes = withQuerySchemes(['whatsapp', 'waze'], IOS_QUERY_SCHEMES)
    expect(schemes.slice(0, 2)).toEqual(['whatsapp', 'waze'])
    expect(schemes.filter((s) => s === 'waze')).toHaveLength(1)
    expect(new Set(schemes)).toEqual(new Set(['whatsapp', ...IOS_QUERY_SCHEMES]))
  })

  it('starts a list when the plist has none', () => {
    expect(withQuerySchemes(undefined, ['waze'])).toEqual(['waze'])
  })
})

describe('Android queries', () => {
  const manifest = {
    $: { 'xmlns:android': 'http://schemas.android.com/apk/res/android' },
    queries: [
      {
        package: [{ $: { 'android:name': 'com.whatsapp' } }, { $: { 'android:name': 'com.waze' } }],
        intent: [
          {
            action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
            data: [{ $: { 'android:scheme': 'geo' } }],
          },
        ],
      },
    ],
  }

  it('declares every scheme and package once, keeping the app’s own', () => {
    const out = withManifestQueries(manifest, ANDROID_QUERY_SCHEMES, ANDROID_QUERY_PACKAGES)
    const queries = out.queries?.[0]
    const packages = (queries?.package ?? []).map((p) => p.$?.['android:name'])
    const schemes = (queries?.intent ?? []).flatMap((i) => (i.data ?? []).map((d) => d.$?.['android:scheme']))
    expect(packages[0]).toBe('com.whatsapp')
    expect(new Set(packages)).toEqual(new Set(['com.whatsapp', ...ANDROID_QUERY_PACKAGES]))
    expect(packages).toHaveLength(new Set(packages).size)
    expect(new Set(schemes)).toEqual(new Set(ANDROID_QUERY_SCHEMES))
    expect(schemes).toHaveLength(new Set(schemes).size)
  })

  it('is idempotent', () => {
    const once = withManifestQueries(manifest, ANDROID_QUERY_SCHEMES, ANDROID_QUERY_PACKAGES)
    expect(withManifestQueries(once, ANDROID_QUERY_SCHEMES, ANDROID_QUERY_PACKAGES)).toEqual(once)
  })
})
