import type { AppKind } from '@gugell/navigation-apps'
import type { Glyph } from '@gugell/nitro-ui-action-sheet/pure'

/** One icon per kind of app: iOS can't read other apps' icons, and their logos are their owners'. */
export const KIND_GLYPHS: Record<AppKind, Glyph> = {
  maps: { sfSymbol: 'map', material: 'map' },
  transit: { sfSymbol: 'tram', material: 'directions_transit' },
  ride: { sfSymbol: 'car', material: 'local_taxi' },
}

export const BROWSER_GLYPH: Glyph = { sfSymbol: 'safari', material: 'public' }
export const COPY_GLYPH: Glyph = { sfSymbol: 'doc.on.doc', material: 'content_copy' }
export const PIN_GLYPH: Glyph = { sfSymbol: 'mappin.and.ellipse', material: 'pin_drop' }
export const SHARE_GLYPH: Glyph = { sfSymbol: 'square.and.arrow.up', material: 'share' }
