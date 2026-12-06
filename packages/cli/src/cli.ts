#!/usr/bin/env node
import { resolve } from 'node:path'
import { checkApp, isComplete } from './check'
import { formatReport } from './format'

const USAGE = `nitro-app <command> [--cwd <app folder>]

Commands:
  doctor    Check that Info.plist and the Android manifest declare every URL scheme
            and package your dependencies probe. Exits 1 when something is missing.
  install   Write what is missing: LSApplicationQueriesSchemes in Info.plist, and one
            managed <queries> block in AndroidManifest.xml.

Packages list what they probe under "nitroApp": { "queries": { "ios": [...],
"android": { "schemes": [...], "packages": [...] } } } in their package.json; the app
can add its own there too.`

function option(args: string[], name: string): string | undefined {
  const at = args.indexOf(name)
  return at >= 0 ? args[at + 1] : undefined
}

function main(args: string[]): number {
  const [command, ...rest] = args
  const appDir = resolve(option(rest, '--cwd') ?? process.cwd())
  switch (command) {
    case 'doctor':
    case 'install': {
      const report = checkApp({ appDir, write: command === 'install' })
      process.stdout.write(`${formatReport(report)}\n`)
      return isComplete(report) ? 0 : 1
    }
    case undefined:
    case 'help':
    case '--help':
    case '-h':
      process.stdout.write(`${USAGE}\n`)
      return 0
    default:
      process.stderr.write(`Unknown command "${command}".\n\n${USAGE}\n`)
      return 2
  }
}

try {
  process.exitCode = main(process.argv.slice(2))
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
}
