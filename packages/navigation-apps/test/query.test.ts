import { describe, expect, it } from 'vitest'
import { query } from '../src/query'

describe('query', () => {
  it('writes what URLSearchParams writes', () => {
    const params = { q: "Café & Bar / Ö (it's ~*-._!)", 'dropoff[latitude]': '48.2', emoji: '🍸 ok', empty: '' }
    expect(query(params)).toBe(new URLSearchParams(params).toString())
  })
})
