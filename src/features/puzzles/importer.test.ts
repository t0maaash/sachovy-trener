import 'fake-indexeddb/auto'
import { db } from '../../db/db'
import { importPuzzles, puzzlesReady, rowToPuzzle, type PuzzleRow } from './importer'

const ROWS: PuzzleRow[] = [
  ['aaa', '8/8/8/8/8/8/8/K6k w - - 0 1', 'a1a2 h1h2', 900, 'endgame short'],
  ['bbb', '8/8/8/8/8/8/8/K6k b - - 0 1', 'h1h2 a1a2', 1700, ''],
]

function fakeFetch(version: string) {
  const files: Record<string, unknown> = {
    'index.json': { version, count: 2, packs: [{ file: 'pack-1.json', count: 2 }] },
    'pack-1.json': ROWS,
  }
  const calls: string[] = []
  const fetcher = (async (url: string) => {
    calls.push(url)
    const name = url.split('/').pop()!
    return new Response(JSON.stringify(files[name]), { status: name in files ? 200 : 404 })
  }) as typeof fetch
  return { fetcher, calls }
}

beforeEach(async () => {
  await Promise.all([db.puzzles.clear(), db.kv.clear()])
})

describe('import puzzlů', () => {
  it('převede řádek balíku', () => {
    expect(rowToPuzzle(ROWS[0])).toMatchObject({
      id: 'aaa',
      moves: ['a1a2', 'h1h2'],
      rating: 900,
      themes: ['endgame', 'short'],
    })
    expect(rowToPuzzle(ROWS[1]).themes).toEqual([])
  })

  it('naimportuje balíky s průběhem a podruhé už nestahuje', async () => {
    expect(await puzzlesReady()).toBe(false)
    const progress: number[] = []
    const { fetcher, calls } = fakeFetch('v1')
    expect(await importPuzzles((d) => progress.push(d), fetcher)).toBe(2)
    expect(progress).toEqual([0, 2])
    expect(await puzzlesReady()).toBe(true)
    expect(await db.puzzles.count()).toBe(2)

    await importPuzzles(() => {}, fetcher)
    expect(calls.filter((c) => c.endsWith('pack-1.json'))).toHaveLength(1)
  })
})
