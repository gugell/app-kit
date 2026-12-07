// Typecheck-only stand-in for the slice of react-native this package uses, so the repo builds
// without installing React Native. Consumers get react-native's own types.
declare module 'react-native' {
  export const Linking: {
    canOpenURL(url: string): Promise<boolean>
    openURL(url: string): Promise<void>
  }
  export const Platform: { OS: 'ios' | 'android' | 'web' | 'windows' | 'macos' }
}
