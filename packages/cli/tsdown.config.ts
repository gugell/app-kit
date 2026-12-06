import { defineConfig } from 'tsdown'

// ESM only: a CLI for Node 18+, plus the same checks as a library for an app's own tests.
export default defineConfig({
  entry: ['src/cli.ts', 'src/index.ts'],
  format: ['esm'],
  dts: true,
  clean: true,
})
