import { describe, expect, it } from 'vitest'
import { copyAction, openURLAction } from '../src/actions'

describe('openURLAction', () => {
  it('tries the fallback when the URL fails, and reports what opened', async () => {
    const tried: string[] = []
    const opened: string[] = []
    const action = openURLAction({
      id: 'waze',
      title: 'Waze',
      url: 'waze://?ll=1,2',
      fallbackUrl: 'https://waze.com/ul?ll=1,2',
      openURL: async (url) => {
        tried.push(url)
        return url.startsWith('https')
      },
      onOpened: (url) => opened.push(url),
    })
    await action.run()
    expect(tried).toEqual(['waze://?ll=1,2', 'https://waze.com/ul?ll=1,2'])
    expect(opened).toEqual(['https://waze.com/ul?ll=1,2'])
  })
})

describe('copyAction', () => {
  it('copies and confirms', async () => {
    const copied: string[] = []
    const confirmed: string[] = []
    await copyAction({
      id: 'a',
      title: 'Copy',
      text: 'Ring 1',
      copy: (t) => void copied.push(t),
      onCopied: (t) => void confirmed.push(t),
    }).run()
    expect(copied).toEqual(['Ring 1'])
    expect(confirmed).toEqual(['Ring 1'])
  })
})
