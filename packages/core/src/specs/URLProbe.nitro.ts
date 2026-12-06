import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/URLProbe'

/** Asks the system which URLs an installed app can open. */
@iOS({ language: 'swift', implementation: { className: 'HybridURLProbe' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridURLProbe' } })
export declare class URLProbe extends HybridObject {
  /**
   * One answer per URL, in order, in a single call. iOS answers false for a scheme missing from
   * `LSApplicationQueriesSchemes`, and Android 11+ for one missing from `<queries>`.
   */
  static canOpenURLs(urls: string[]): Promise<boolean[]>
}
