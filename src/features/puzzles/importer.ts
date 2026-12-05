import { db, getKv, setKv, type Puzzle } from '../../db/db'

export interface PuzzleManifest {
  version: string
  count: number
  packs: { file: string; count: number; minRating: number; maxRating: number }[]
}

/** Řádek balíku: [id, fen, tahy v UCI, rating, témata] */
export type PuzzleRow = [string, string, string, number, string]

const VERSION_KEY = 'puzzlesVersion'

export function rowToPuzzle([id, fen, moves, rating, themes]: PuzzleRow): Puzzle {
  return { id, fen, moves: moves.split(' '), rating, themes: themes ? themes.split(' ') : [] }
}

function baseUrl() {
  return `${import.meta.env.BASE_URL}puzzles/`
}

/** Jsou puzzly už naimportované v IndexedDB? */
export async function puzzlesReady(): Promise<boolean> {
  const version = await getKv<string | null>(VERSION_KEY, null)
  return version !== null && (await db.puzzles.count()) > 0
}

/**
 * Stáhne balíky puzzlů a uloží je do IndexedDB.
 * Při nové verzi dat se puzzly přepíšou, pokusy a rating uživatele zůstanou.
 */
export async function importPuzzles(
  onProgress: (done: number, total: number) => void = () => {},
  fetcher: typeof fetch = fetch,
): Promise<number> {
  const res = await fetcher(`${baseUrl()}index.json`)
  if (!res.ok) throw new Error(`Nepodařilo se načíst seznam puzzlů (${res.status})`)
  const manifest = (await res.json()) as PuzzleManifest
  if ((await getKv<string | null>(VERSION_KEY, null)) === manifest.version) {
    const count = await db.puzzles.count()
    if (count > 0) return count
  }

  let done = 0
  onProgress(0, manifest.count)
  for (const pack of manifest.packs) {
    const r = await fetcher(`${baseUrl()}${pack.file}`)
    if (!r.ok) throw new Error(`Nepodařilo se stáhnout ${pack.file} (${r.status})`)
    const rows = (await r.json()) as PuzzleRow[]
    await db.puzzles.bulkPut(rows.map(rowToPuzzle))
    done += rows.length
    onProgress(done, manifest.count)
  }
  await setKv(VERSION_KEY, manifest.version)
  return done
}

// Import sdílený mezi komponentami (a odolný vůči dvojímu spuštění efektů ve StrictMode).
let running: Promise<number> | null = null
const listeners = new Set<(done: number, total: number) => void>()

/** Zajistí, že jsou puzzly v databázi; souběžná volání sdílejí jeden import. */
export function ensurePuzzles(onProgress: (done: number, total: number) => void = () => {}) {
  listeners.add(onProgress)
  running ??= importPuzzles((d, t) => listeners.forEach((l) => l(d, t))).finally(() => {
    running = null
  })
  return running.finally(() => listeners.delete(onProgress))
}
