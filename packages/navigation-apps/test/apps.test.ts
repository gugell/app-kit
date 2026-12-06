import { describe, expect, it, vi } from 'vitest'
import { NavigationApp, bestApp, findAvailableApps, openNavigation, type CanOpenURLs } from '../src'

const rows = (...apps: NavigationApp[]) => apps.map((app) => ({ app }))

describe('findAvailableApps', () => {
  it('probes every app in one call and never probes Apple Maps on iOS', async () => {
    const canOpenURLs = vi.fn<CanOpenURLs>(async (urls) => urls.map((url) => url.startsWith('waze:')))
    const apps = await findAvailableApps('ios', canOpenURLs)
    expect(canOpenURLs).toHaveBeenCalledTimes(1)
    expect(canOpenURLs.mock.calls[0]?.[0].some((url) => url.includes('maps.apple.com'))).toBe(false)
    expect(apps.map((row) => row.app)).toEqual([NavigationApp.APPLE_MAPS, NavigationApp.WAZE])
  })

  it('treats a failed probe as nothing installed', async () => {
    const apps = await findAvailableApps('android', async () => {
      throw new Error('no activity')
    })
    expect(apps).toEqual([])
  })
})

describe('bestApp', () => {
  it('picks Apple on iOS, then Google, then Waze, then the first', () => {
    expect(bestApp(rows(NavigationApp.GOOGLE_MAPS, NavigationApp.APPLE_MAPS), 'ios')).toBe(NavigationApp.APPLE_MAPS)
    expect(bestApp(rows(NavigationApp.WAZE, NavigationApp.GOOGLE_MAPS), 'android')).toBe(NavigationApp.GOOGLE_MAPS)
    expect(bestApp(rows(NavigationApp.UBER, NavigationApp.WAZE), 'android')).toBe(NavigationApp.WAZE)
    expect(bestApp(rows(NavigationApp.UBER), 'android')).toBe(NavigationApp.UBER)
    expect(bestApp([], 'ios')).toBeNull()
  })
})

describe('openNavigation', () => {
  const options = { destination: { lat: 1, lng: 2 } }
  it('falls back to the web URL when the app link fails', async () => {
    const opened: string[] = []
    const ok = await openNavigation(NavigationApp.WAZE, options, 'ios', async (url) => {
      opened.push(url)
      return url.startsWith('https:')
    })
    expect(ok).toBe(true)
    expect(opened).toEqual(['waze://?ll=1,2&navigate=yes', 'https://waze.com/ul?ll=1%2C2&navigate=yes'])
  })

  it('answers false when nothing opens', async () => {
    expect(await openNavigation(NavigationApp.UBER, options, 'android', async () => false)).toBe(false)
  })
})
