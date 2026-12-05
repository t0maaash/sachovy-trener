import 'fake-indexeddb/auto'
import { db } from '../../db/db'
import { addLine, deleteLine, listLines, movesFromPgn, recordDrill } from './repertoire'

beforeEach(async () => {
  await db.repertoire.clear()
})

describe('repertoár', () => {
  it('přidá, nezduplikuje a smaže variantu', async () => {
    const line = {
      name: 'Italská',
      color: 'white' as const,
      moves: ['e4', 'e5'],
      source: 'kurz' as const,
    }
    expect(await addLine(line)).toBe(true)
    expect(await addLine(line)).toBe(false)
    expect(await addLine({ ...line, color: 'black' })).toBe(true)
    const all = await listLines()
    expect(all).toHaveLength(2)
    await deleteLine(all[0].id)
    expect(await listLines()).toHaveLength(1)
  })

  it('zaznamená procvičení', async () => {
    await addLine({ name: 'x', color: 'white', moves: ['d4'], source: 'pgn' })
    const [l] = await listLines()
    await recordDrill(l.id, 2)
    const [after] = await listLines()
    expect(after.drillCount).toBe(1)
    expect(after.lastMistakes).toBe(2)
  })
})

describe('movesFromPgn', () => {
  it('převede PGN na tahy', () => {
    expect(movesFromPgn('1. e4 c6 2. d4 d5')).toEqual(['e4', 'c6', 'd4', 'd5'])
  })

  it('odmítne pozici, která nezačíná ze základního postavení', () => {
    expect(() =>
      movesFromPgn('[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1"]\n\n1. e4'),
    ).toThrow()
  })
})
