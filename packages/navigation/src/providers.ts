// The navigation pack's providers: pure, so they run in tests and under any presenter.
import {
  APP_KINDS,
  APP_NAMES,
  APPS_BY_PLATFORM,
  NavigationApp,
  directionsUrl,
  directionsWebUrl,
  findAvailableApps,
  isRideHail,
} from '@gugell/navigation-apps'
import {
  composeProviders,
  copyAction,
  openURLAction,
  type Action,
  type ActionProvider,
  type ActionSection,
} from '@gugell/nitro-ui-action-sheet/pure'
import { BROWSER_GLYPH, COPY_GLYPH, KIND_GLYPHS, PIN_GLYPH, SHARE_GLYPH } from './glyphs'
import { coordinatesText, placeLink, targetOf } from './place'
import type { DirectionsOptions, LocationOptions, LocationSubject } from './types'

/** An installed app and its row. */
interface AppRow {
  app: NavigationApp
  action: Action
}

/**
 * Directions in every installed app that can take the place: maps and transit apps under
 * "directions", ride-hailing under "ride", in presentation order (Apple, Google, Waze first). With
 * no app installed, one row opens directions in the browser when `labels.browser` is given.
 */
export function directionsProvider(options: DirectionsOptions): ActionProvider<LocationSubject> {
  return async (subject, context) => {
    const target = targetOf(subject)
    const offered = (options.apps ?? APPS_BY_PLATFORM[context.platform]).filter(
      (app) => !(options.withoutRide && isRideHail(app)) && directionsUrl(app, target, context.platform) !== null,
    )
    const installed = await findAvailableApps(context.platform, context.canOpenURLs, offered)
    const rows = installed.flatMap(({ app }): AppRow[] => {
      const url = directionsUrl(app, target, context.platform)
      if (!url) return []
      const action = openURLAction({
        id: app,
        title: APP_NAMES[app],
        glyph: KIND_GLYPHS[APP_KINDS[app]],
        url,
        fallbackUrl: directionsWebUrl(app, target),
        openURL: context.openURL,
        onOpened: () => options.onOpened?.(app),
      })
      return [{ app, action }]
    })
    const browser = directionsWebUrl(NavigationApp.GOOGLE_MAPS, target)
    if (rows.length === 0 && options.labels.browser && browser) {
      return [
        {
          id: 'directions',
          actions: [
            openURLAction({
              id: 'browser',
              title: options.labels.browser,
              glyph: BROWSER_GLYPH,
              url: browser,
              openURL: context.openURL,
              onOpened: () => options.onOpened?.('browser'),
            }),
          ],
        },
      ]
    }
    const byRide = (ride: boolean) => rows.filter((row) => isRideHail(row.app) === ride).map((row) => row.action)
    return [
      { id: 'directions', title: options.labels.directions, actions: byRide(false) },
      { id: 'ride', title: options.labels.ride, actions: byRide(true) },
    ]
  }
}

/** A place's own actions: copy its address and coordinates, share it. Each needs its port. */
function placeActions(options: LocationOptions): ActionProvider<LocationSubject> {
  return async (subject) => {
    const { labels, copy, onCopied, share } = options
    const coordinates = coordinatesText(subject)
    const link = placeLink(subject)
    const actions: Action[] = [
      ...(copy && subject.address
        ? [
            copyAction({
              id: 'copy-address',
              title: labels.copyAddress,
              subtitle: subject.address,
              glyph: COPY_GLYPH,
              text: subject.address,
              copy,
              ...(onCopied && { onCopied }),
            }),
          ]
        : []),
      ...(copy && coordinates
        ? [
            copyAction({
              id: 'copy-coordinates',
              title: labels.copyCoordinates,
              subtitle: coordinates,
              glyph: PIN_GLYPH,
              text: coordinates,
              copy,
              ...(onCopied && { onCopied }),
            }),
          ]
        : []),
      ...(share && link
        ? [
            {
              id: 'share',
              title: labels.share,
              glyph: SHARE_GLYPH,
              run: async () => {
                const text = [subject.name, subject.address].filter(Boolean).join('\n')
                await share({ url: link, ...(text && { text }), ...(subject.name && { title: subject.name }) })
              },
            },
          ]
        : []),
    ]
    const section: ActionSection = { id: 'place', actions }
    return [section]
  }
}

/** Everything for a place: directions, ride, then copy and share. */
export const locationProvider = (options: LocationOptions): ActionProvider<LocationSubject> =>
  composeProviders(directionsProvider(options), placeActions(options))
