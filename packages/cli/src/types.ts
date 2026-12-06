/** The URL schemes and Android packages one package (or the app) probes with canOpenURL. */
export interface AppQueries {
  /** iOS `LSApplicationQueriesSchemes`. */
  ios?: string[]
  android?: AndroidQueries
}

/** Android 11+ package visibility: `<queries>` intents by scheme, and packages by name. */
export interface AndroidQueries {
  schemes?: string[]
  packages?: string[]
}

/** The `nitroApp` field of a package.json: a package's queries, and for the app, where its native files are. */
export interface NitroAppField {
  queries?: AppQueries
  ios?: IosProject
  android?: AndroidProject
}

/** Where the app's iOS Info.plist is, relative to the app. Default: the one `ios/<target>/Info.plist`. */
export interface IosProject {
  infoPlist?: string
}

/** Where the app's Android manifest is, relative to the app. Default: `android/app/src/main/AndroidManifest.xml`. */
export interface AndroidProject {
  manifest?: string
}

/** Every entry an app needs, each with the packages that asked for it. */
export interface NeededQueries {
  ios: Map<string, string[]>
  androidSchemes: Map<string, string[]>
  androidPackages: Map<string, string[]>
}

/** One missing entry and who needs it. */
export interface MissingEntry {
  value: string
  neededBy: string[]
}

/** What `doctor` or `install` found for one native file. */
export interface FileReport {
  platform: 'ios' | 'android'
  /** Relative to the app; null when the app has no such file (no ios/ or android/ folder). */
  file: string | null
  needed: number
  /** Missing before this run. After `install` they are written, so `written` lists them. */
  missing: MissingEntry[]
  written: boolean
  warnings: string[]
}

export interface AppReport {
  appDir: string
  files: FileReport[]
}

/** Options for both commands. */
export interface RunOptions {
  /** The app's folder (has package.json, ios/, android/). */
  appDir: string
  /** true = install (write what's missing), false = doctor (only report). */
  write: boolean
}
