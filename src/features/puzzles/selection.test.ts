import 'fake-indexeddb/auto'
import { db } from '../../db/db'
import { dailyPuzzle, localDay, pickPuzzle, themeCounts } from './selection'
import { makePuzzle } from './testData'

beforeAll(async () => {
  await db.puzzles.clear()
  await db.puzzles.bulkPut([
    makePuzzle('p1', 800, ['fork']),
    makePuzzle('p2', 1450, ['pin']),
    makePuzzle('p3', 1520, ['fork', 'mateIn2']),
    makePuzzle('p4', 2100, ['fork']),
  ])
})

describe('výběr puzzlu', () => {
  it('vybere puzzle v okně kolem ratingu', async () => {
    const p = await pickPuzzle({ rating: 1500, random: () => 0 })
    expect(['p2', 'p3']).toContain(p?.id)
  })

  it('vynechá vyřešené a rozšíří okno', async () => {
    const p = await pickPuzzle({ rating: 1100, exclude: new Set(['p2', 'p3']) })
    expect(p?.id).toBe('p1')
  })

  it('filtr podle tématu', async () => {
    const p = await pickPuzzle({ rating: 2000, theme: 'fork' })
    expect(p?.id).toBe('p4')
    expect(await pickPuzzle({ rating: 1500, theme: 'zugzwang' })).toBeUndefined()
  })

  it('denní puzzle je pro daný den stálý', async () => {
    const a = await dailyPuzzle('2026-12-05')
    const b = await dailyPuzzle('2026-12-05')
    expect(a?.id).toBe(b?.id)
    expect(['p2', 'p3']).toContain(a?.id)
  })

  it('počty témat a formát dne', async () => {
    expect(await themeCounts(['fork', 'pin'])).toEqual({ fork: 3, pin: 1 })
    expect(localDay(new Date(2026, 0, 7))).toBe('2026-01-07')
  })
})
