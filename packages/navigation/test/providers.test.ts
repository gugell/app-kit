import { describe, expect, it } from 'vitest'
import { directionsProvider, locationProvider } from '../src/providers'
import { fakeContext } from './context'

const labels = { directions: 'Directions', ride: 'Ride', browser: 'In the browser' }
const placeLabels = { ...labels, copyAddress: 'Copy address', copyCoordinates: 'Copy coordinates', share: 'Share' }
const porgy = { name: 'Porgy & Bess', point: { lat: 48.2047, lng: 16.3737 }, address: 'Riemergasse 11, 1010 Wien' }
const has =
  (...schemes: string[]) =>
  (url: string) =>
    schemes.some((scheme) => url.startsWith(`${scheme}:`))

describe('directionsProvider', () => {
  it('lists installed apps in presentation order, ride apps in their own section, in one probe', async () => {
    const { context, probes } = fakeContext('ios', has('waze', 'uber', 'comgooglemaps', 'citymapper'))
    const sections = await directionsProvider({ labels })(porgy, context)
    expect(probes).toHaveLength(1)
    expect(sections.map((s) => [s.id, s.actions.map((a) => a.title)])).toEqual([
      ['directions', ['Apple Maps', 'Google Maps', 'Waze', 'Citymapper']],
      ['ride', ['Uber']],
    ])
  })

  it('opens the app with directions to the place', async () => {
    const { context, opened } = fakeContext('android', has('google.navigation'))
    const [section] = await directionsProvider({ labels })(porgy, context)
    await section?.actions[0]?.run()
    expect(opened).toEqual([
      'https://www.google.com/maps/dir/?api=1&destination=48.2047%2C16.3737&travelmode=driving&dir_action=navigate',
    ])
  })

  it('offers only apps that take an address for a place without a point', async () => {
    const { context } = fakeContext('ios', () => true)
    const sections = await directionsProvider({ labels })({ address: porgy.address }, context)
    expect(sections.flatMap((s) => s.actions.map((a) => a.id))).toEqual([
      'apple_maps',
      'google_maps',
      'waze',
      'citymapper',
      'uber',
    ])
  })

  it('can leave out ride apps', async () => {
    const { context } = fakeContext('ios', () => true)
    const sections = await directionsProvider({ labels, withoutRide: true })(porgy, context)
    expect(sections.find((s) => s.id === 'ride')?.actions).toEqual([])
  })

  it('offers the browser when nothing is installed', async () => {
    const { context, opened } = fakeContext('android', () => false)
    const sections = await directionsProvider({ labels })(porgy, context)
    expect(sections.flatMap((s) => s.actions.map((a) => a.title))).toEqual(['In the browser'])
    await sections[0]?.actions[0]?.run()
    expect(opened[0]).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\//)
  })
})

describe('locationProvider', () => {
  it('adds copy and share rows after directions, each only with its port', async () => {
    const copied: string[] = []
    const shared: unknown[] = []
    const { context } = fakeContext('ios', () => false)
    const sections = await locationProvider({
      labels: placeLabels,
      copy: (text) => void copied.push(text),
      share: async (content) => shared.push(content),
    })(porgy, context)
    const place = sections.find((s) => s.id === 'place')
    expect(place?.actions.map((a) => a.id)).toEqual(['copy-address', 'copy-coordinates', 'share'])
    await Promise.all((place?.actions ?? []).map((action) => action.run()))
    expect(copied).toEqual(['Riemergasse 11, 1010 Wien', '48.2047, 16.3737'])
    expect(shared).toEqual([
      {
        url: 'https://www.google.com/maps/search/?api=1&query=48.2047%2C16.3737',
        text: 'Porgy & Bess\nRiemergasse 11, 1010 Wien',
        title: 'Porgy & Bess',
      },
    ])
    const { context: bare } = fakeContext('ios', () => false)
    const without = await locationProvider({ labels: placeLabels })(porgy, bare)
    expect(without.find((s) => s.id === 'place')?.actions).toEqual([])
  })
})
