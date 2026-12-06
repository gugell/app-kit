import { describe, expect, it, vi } from 'vitest'
import { batchedProbe } from '../src/probe'
import type { CanOpenURLs } from '../src/types'

describe('batchedProbe', () => {
  it('asks once for every URL asked in the same tick, and answers repeats from memory', async () => {
    const probe = vi.fn<CanOpenURLs>(async (urls) => urls.map((url) => url.startsWith('waze')))
    const canOpen = batchedProbe(probe)
    const [a, b] = await Promise.all([canOpen(['waze://', 'uber://']), canOpen(['comgooglemaps://', 'waze://'])])
    expect(a).toEqual([true, false])
    expect(b).toEqual([false, true])
    expect(probe).toHaveBeenCalledTimes(1)
    expect(probe.mock.calls[0]?.[0]).toEqual(['waze://', 'uber://', 'comgooglemaps://'])
    expect(await canOpen(['waze://'])).toEqual([true])
    expect(probe).toHaveBeenCalledTimes(1)
  })

  it('answers false when the probe fails', async () => {
    const canOpen = batchedProbe(async () => {
      throw new Error('no activity')
    })
    expect(await canOpen(['waze://'])).toEqual([false])
  })
})
