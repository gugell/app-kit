import type { AppReport, FileReport } from './types'

const PLATFORM_NAME: Record<FileReport['platform'], string> = { ios: 'iOS', android: 'Android' }

function formatFile(file: FileReport): string[] {
  const name = PLATFORM_NAME[file.platform]
  if (!file.file) return [`${name}: no project here, skipped.`]
  if (file.needed === 0) return [`${name} ${file.file}: no package asks for any.`]
  const lines: string[] = []
  if (file.missing.length === 0) {
    lines.push(`${name} ${file.file}: all ${file.needed} declared.`)
  } else {
    const verb = file.written ? 'added' : 'missing'
    lines.push(`${name} ${file.file}: ${file.missing.length} of ${file.needed} ${verb}:`)
    for (const entry of file.missing) lines.push(`  ${entry.value}  (${entry.neededBy.join(', ')})`)
  }
  for (const warning of file.warnings) lines.push(`  warning: ${warning}`)
  return lines
}

/** The report as the CLI prints it. */
export function formatReport(report: AppReport): string {
  return report.files.flatMap(formatFile).join('\n')
}
