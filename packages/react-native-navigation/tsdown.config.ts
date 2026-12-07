import { defineConfig } from 'tsdown'

// ESM + CJS for the RN binding; CJS also for the Expo config plugin, which Expo loads from Node.
export default defineConfig({
  entry: ['src/index.ts', 'src/expo.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  external: ['react-native', '@expo/config-plugins', '@gugell/navigation-apps'],
})
