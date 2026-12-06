import { defineConfig } from 'tsdown'

// ESM for bundlers, CommonJS for Node config files (Expo's app.config, Gradle-adjacent scripts).
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
})
