import type { CanOpenURLs } from './types'

interface Waiting {
  url: string
  resolve(answer: boolean): void
}

/**
 * Collects every URL asked for in the same tick into one native call, and answers a URL asked for
 * again from the first answer. One per sheet: installed apps can change between sheets.
 */
export function batchedProbe(probe: CanOpenURLs): CanOpenURLs {
  const answers = new Map<string, Promise<boolean>>()
  let waiting: Waiting[] = []

  const flush = async () => {
    const batch = waiting
    waiting = []
    const results = await probe(batch.map((entry) => entry.url)).catch(() => batch.map(() => false))
    batch.forEach((entry, i) => entry.resolve(results[i] === true))
  }

  const ask = (url: string): Promise<boolean> => {
    const known = answers.get(url)
    if (known) return known
    const answer = new Promise<boolean>((resolve) => {
      if (waiting.length === 0) void Promise.resolve().then(flush)
      waiting.push({ url, resolve })
    })
    answers.set(url, answer)
    return answer
  }

  return (urls) => Promise.all(urls.map(ask))
}
