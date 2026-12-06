import { describe, expect, it } from 'vitest'
import { shareProvider } from '../src/providers'
import { SHARE_ANDROID_QUERY_SCHEMES, SHARE_IOS_QUERY_SCHEMES, SHARE_TARGETS } from '../src/targets'
import type { ShareTarget } from '../src/types'
import { fakeContext } from './context'

const labels = { messages: 'Messages', mail: 'Mail', copy: 'Copy link', more: 'More…' }
const content = {
  text: 'Porgy & Bess tonight',
  url: 'https://nightly.example/en/vienna/p/porgy',
  title: 'Porgy & Bess',
}
const has =
  (...schemes: string[]) =>
  (url: string) =>
    schemes.some((scheme) => url.startsWith(`${scheme}:`))

describe('shareProvider', () => {
  it('keeps the order given and shows only installed apps, probing once', async () => {
    const { context, probes } = fakeContext('ios', has('tg', 'sms'))
    const [section] = await shareProvider({
      destinations: ['whatsapp', 'telegram', 'messages', 'copy', 'more'],
      labels,
      copy: () => undefined,
      share: async () => undefined,
    })(content, context)
    expect(probes).toHaveLength(1)
    expect(section?.actions.map((a) => a.title)).toEqual(['Telegram', 'Messages', 'Copy link', 'More…'])
  })

  it('builds each app its own compose link', async () => {
    const { context, opened } = fakeContext('android', () => true)
    const [section] = await shareProvider({ destinations: ['whatsapp', 'telegram', 'messages', 'mail'], labels })(
      content,
      context,
    )
    await Promise.all((section?.actions ?? []).map((action) => action.run()))
    expect(opened).toEqual([
      'whatsapp://send?text=Porgy%20%26%20Bess%20tonight%20https%3A%2F%2Fnightly.example%2Fen%2Fvienna%2Fp%2Fporgy',
      'tg://msg_url?url=https%3A%2F%2Fnightly.example%2Fen%2Fvienna%2Fp%2Fporgy&text=Porgy%20%26%20Bess%20tonight',
      'sms:?body=Porgy%20%26%20Bess%20tonight%20https%3A%2F%2Fnightly.example%2Fen%2Fvienna%2Fp%2Fporgy',
      'mailto:?subject=Porgy%20%26%20Bess&body=Porgy%20%26%20Bess%20tonight%20https%3A%2F%2Fnightly.example%2Fen%2Fvienna%2Fp%2Fporgy',
    ])
  })

  it('leaves out an app that cannot take the content, and rows without their port', async () => {
    const { context } = fakeContext('ios', () => true)
    const [section] = await shareProvider({ destinations: ['messenger', 'copy', 'more'], labels })(
      { text: 'no link' },
      context,
    )
    expect(section?.actions).toEqual([])
  })

  it("takes an app's own destination", async () => {
    const line: ShareTarget = {
      id: 'line',
      title: 'LINE',
      scheme: 'line',
      link: (c) => (c.url ? `line://msg/text/${encodeURIComponent(c.url)}` : null),
    }
    const { context, opened } = fakeContext('ios', has('line'))
    const shared: string[] = []
    const [section] = await shareProvider({ destinations: [line, 'x'], labels, onShared: (d) => shared.push(d) })(
      content,
      context,
    )
    expect(section?.actions.map((a) => a.id)).toEqual(['line'])
    await section?.actions[0]?.run()
    expect(opened).toEqual(['line://msg/text/https%3A%2F%2Fnightly.example%2Fen%2Fvienna%2Fp%2Fporgy'])
    expect(shared).toEqual(['line'])
  })

  it('copies the link, and hands everything to the system sheet under "more"', async () => {
    const copied: string[] = []
    const systemShared: unknown[] = []
    const { context } = fakeContext('ios', () => false)
    const [section] = await shareProvider({
      destinations: ['copy', 'more'],
      labels,
      copy: (t) => void copied.push(t),
      share: async (c) => systemShared.push(c),
    })(content, context)
    await Promise.all((section?.actions ?? []).map((action) => action.run()))
    expect(copied).toEqual([content.url])
    expect(systemShared).toEqual([content])
  })
})

describe('query declarations', () => {
  it('declare every built-in scheme', () => {
    const schemes = Object.values(SHARE_TARGETS).map((target) => target.scheme)
    expect(SHARE_IOS_QUERY_SCHEMES).toEqual(schemes)
    expect(SHARE_ANDROID_QUERY_SCHEMES).toEqual(schemes)
    for (const target of Object.values(SHARE_TARGETS)) {
      const link = target.link(content, 'ios')
      expect(link?.startsWith(`${target.scheme}:`)).toBe(true)
    }
  })
})
