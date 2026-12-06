import { describe, expect, it } from 'vitest'
import { composeProviders, createActionSheet } from '../src/engine'
import type { ActionProvider } from '../src/types'
import { fakeNative, recordingAction } from './fake'

const OPTIONS = { title: 'Directions', cancelTitle: 'Cancel' }
const emptyProvider: ActionProvider<string> = async () => [{ id: 'none', actions: [] }]

function providers(ran: string[]) {
  const maps: ActionProvider<string> = async () => [
    { id: 'maps', title: 'Maps', actions: [recordingAction('apple', ran), recordingAction('waze', ran)] },
  ]
  const copy: ActionProvider<string> = async () => [{ id: 'copy', actions: [recordingAction('address', ran)] }]
  return { maps, copy, empty: emptyProvider }
}

describe('present', () => {
  it('flattens every section into the system sheet and runs the pick', async () => {
    const ran: string[] = []
    const { native, calls } = fakeNative({ systemPick: 2 })
    const sheet = createActionSheet(native)
    const { maps, copy, empty } = providers(ran)
    const pick = await sheet.present('place', composeProviders(maps, empty, copy), OPTIONS)
    expect(calls.sheets[0]?.actions.map((row) => row.title)).toEqual(['APPLE', 'WAZE', 'ADDRESS'])
    expect(pick).toEqual({ sectionId: 'copy', actionId: 'address' })
    expect(ran).toEqual(['address'])
  })

  it('runs a single action directly when asked to', async () => {
    const ran: string[] = []
    const { native, calls } = fakeNative()
    const sheet = createActionSheet(native)
    const pick = await sheet.present('place', providers(ran).copy, { ...OPTIONS, openDirectlyWhenSingle: true })
    expect(calls.sheets).toEqual([])
    expect(pick).toEqual({ sectionId: 'copy', actionId: 'address' })
    expect(ran).toEqual(['address'])
  })

  it('shows nothing and answers null when there are no actions', async () => {
    const { native, calls } = fakeNative()
    const sheet = createActionSheet(native)
    expect(await sheet.present('place', providers([]).empty, OPTIONS)).toBeNull()
    expect(calls.sheets).toEqual([])
  })

  it('answers null and runs nothing when cancelled', async () => {
    const ran: string[] = []
    const { native } = fakeNative({ systemPick: -1 })
    const sheet = createActionSheet(native)
    expect(await sheet.present('place', providers(ran).maps, OPTIONS)).toBeNull()
    expect(ran).toEqual([])
  })

  it("hands the 'sheet' presentation to the app's screen and runs the pick once it closes", async () => {
    const ran: string[] = []
    const { native, calls } = fakeNative()
    const sheet = createActionSheet(native)
    const opened: string[] = []
    sheet.configure({ presentation: 'sheet', openSheet: (id) => opened.push(id) })
    const done = sheet.present('place', providers(ran).maps, OPTIONS)
    await new Promise((resolve) => setTimeout(resolve, 0))
    const [id] = opened
    if (!id) throw new Error('the sheet route was never opened')
    expect(sheet.requests.get(id)?.sections.map((s) => s.id)).toEqual(['maps'])
    sheet.requests.choose(id, { sectionId: 'maps', actionId: 'waze' })
    expect(ran).toEqual([])
    sheet.requests.close(id)
    expect(await done).toEqual({ sectionId: 'maps', actionId: 'waze' })
    expect(ran).toEqual(['waze'])
    expect(calls.sheets).toEqual([])
    expect(sheet.requests.get(id)).toBeNull()
  })

  it('falls back to the system sheet when no sheet route is configured', async () => {
    const { native, calls } = fakeNative({ systemPick: 0 })
    const sheet = createActionSheet(native)
    sheet.configure({ presentation: 'sheet' })
    await sheet.present('place', providers([]).maps, OPTIONS)
    expect(calls.sheets).toHaveLength(1)
  })
})
