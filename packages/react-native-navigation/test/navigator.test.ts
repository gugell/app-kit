import { describe, expect, it } from 'vitest'
import { NavigationApp } from '@gugell/navigation-apps'
import { createNavigator, type NavigatorPorts } from '../src/navigator'
import { assertNavigationOptions } from '../src/validate'

const STEPHANSDOM = { destination: { lat: 48.2085, lng: 16.3731 }, destinationName: 'Stephansdom' }

function ports(platform: NavigatorPorts['platform'], installed: (url: string) => boolean, opens = true) {
  const probed: string[][] = []
  const opened: string[] = []
  const bound: NavigatorPorts = {
    platform,
    canOpenURLs: async (urls) => {
      probed.push(urls)
      return urls.map(installed)
    },
    openURL: async (url) => {
      opened.push(url)
      return opens || url.startsWith('https://')
    },
  }
  return { bound, probed, opened }
}

describe('createNavigator', () => {
  it('lists installed apps in presentation order with one probe call', async () => {
    const { bound, probed } = ports('android', (url) => url.startsWith('waze:') || url.startsWith('google.navigation:'))
    const apps = await createNavigator(bound).getAvailableApps()
    expect(apps.map((a) => a.app)).toEqual([NavigationApp.GOOGLE_MAPS, NavigationApp.WAZE])
    expect(probed).toHaveLength(1)
  })

  it('opens Google Maps on Android through the https link', async () => {
    const { bound, opened } = ports('android', () => true)
    await createNavigator(bound).navigate(NavigationApp.GOOGLE_MAPS, STEPHANSDOM)
    expect(opened).toEqual([
      'https://www.google.com/maps/dir/?api=1&destination=48.2085%2C16.3731&travelmode=driving&dir_action=navigate',
    ])
  })

  it('falls back to the web link when the app link fails', async () => {
    const { bound, opened } = ports('ios', () => true, false)
    await createNavigator(bound).navigate(NavigationApp.WAZE, STEPHANSDOM)
    expect(opened).toHaveLength(2)
    expect(opened[1]).toMatch(/^https:\/\/waze\.com\/ul\?/)
  })

  it('picks Apple Maps on iOS even with nothing probed', async () => {
    const { bound, opened } = ports('ios', () => false)
    await createNavigator(bound).navigateWithBestApp(STEPHANSDOM)
    expect(opened[0]).toMatch(/^http:\/\/maps\.apple\.com\//)
  })

  it('throws when no app is installed', async () => {
    const { bound } = ports('android', () => false)
    await expect(createNavigator(bound).navigateWithBestApp(STEPHANSDOM)).rejects.toThrow(
      'No navigation apps available',
    )
  })

  it('isAppAvailable asks the app probe only', async () => {
    const { bound, probed } = ports('android', (url) => url.startsWith('waze:'))
    expect(await createNavigator(bound).isAppAvailable(NavigationApp.WAZE)).toBe(true)
    expect(probed).toEqual([['waze://?ll=0,0&navigate=yes']])
  })
})

describe('assertNavigationOptions', () => {
  it('accepts a point, an optional start and a known mode', () => {
    expect(() =>
      assertNavigationOptions({ ...STEPHANSDOM, start: { lat: 0, lng: 0 }, transportMode: 'walking' }),
    ).not.toThrow()
  })

  it.each([
    ['no destination', {}],
    ['latitude off the globe', { destination: { lat: 91, lng: 0 } }],
    ['NaN longitude', { destination: { lat: 0, lng: Number.NaN } }],
    ['bad start', { destination: { lat: 0, lng: 0 }, start: { lat: 'x', lng: 0 } }],
    ['unknown mode', { destination: { lat: 0, lng: 0 }, transportMode: 'flying' }],
  ])('rejects %s', (_, options) => {
    expect(() => assertNavigationOptions(options)).toThrow(TypeError)
  })
})
