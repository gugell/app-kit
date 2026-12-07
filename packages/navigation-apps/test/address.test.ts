import { describe, expect, it } from 'vitest'
import { NavigationApp, buildAppUrl, directionsUrl, directionsWebUrl } from '../src'

const address = 'Stephansplatz 1, 1010 Wien'

describe('directions to an address', () => {
  it('links the apps that take an address', () => {
    expect(directionsUrl(NavigationApp.APPLE_MAPS, { address, name: 'Dom' }, 'ios')).toBe(
      'http://maps.apple.com/?daddr=Stephansplatz+1%2C+1010+Wien&q=Dom',
    )
    expect(directionsUrl(NavigationApp.GOOGLE_MAPS, { address }, 'ios')).toBe(
      'comgooglemaps://?daddr=Stephansplatz+1%2C+1010+Wien&directionsmode=driving',
    )
    expect(directionsUrl(NavigationApp.GOOGLE_MAPS, { address, transportMode: 'walking' }, 'android')).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=Stephansplatz+1%2C+1010+Wien&travelmode=walking&dir_action=navigate',
    )
    expect(directionsUrl(NavigationApp.WAZE, { address }, 'ios')).toBe(
      'waze://?q=Stephansplatz%201%2C%201010%20Wien&navigate=yes',
    )
  })

  it('leaves out the apps that only take a point', () => {
    expect(directionsUrl(NavigationApp.LYFT, { address }, 'ios')).toBeNull()
    expect(directionsUrl(NavigationApp.MOOVIT, { address }, 'android')).toBeNull()
  })

  it('prefers the point when there is one', () => {
    const point = { lat: 48.2085, lng: 16.373 }
    expect(directionsUrl(NavigationApp.WAZE, { point, address, name: 'Dom' }, 'ios')).toBe(
      buildAppUrl(NavigationApp.WAZE, { destination: point, destinationName: 'Dom' }, 'ios'),
    )
  })

  it('falls back to the web, and to nothing without a place', () => {
    expect(directionsWebUrl(NavigationApp.LYFT, { address })).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=Stephansplatz+1%2C+1010+Wien',
    )
    expect(directionsWebUrl(NavigationApp.WAZE, {})).toBeNull()
    expect(directionsWebUrl(NavigationApp.GOOGLE_MAPS, { address: '' })).toBeNull()
  })

  it('points the web link at the coordinates, never the name', () => {
    const point = { lat: 48.2085, lng: 16.373 }
    expect(directionsWebUrl(NavigationApp.GOOGLE_MAPS, { point, address, name: 'Dom' })).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=48.2085%2C16.373',
    )
    expect(directionsWebUrl(NavigationApp.APPLE_MAPS, { point, name: 'Dom', transportMode: 'walking' })).toBe(
      'https://maps.apple.com/?daddr=48.2085%2C16.373&q=Dom&dirflg=w',
    )
    expect(directionsWebUrl(NavigationApp.WAZE, { point })).toBe('https://waze.com/ul?ll=48.2085%2C16.373&navigate=yes')
  })

  it('sets the travel mode only when asked', () => {
    expect(directionsWebUrl(NavigationApp.GOOGLE_MAPS, { address, transportMode: 'transit' })).toBe(
      'https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=Stephansplatz+1%2C+1010+Wien',
    )
  })
})
