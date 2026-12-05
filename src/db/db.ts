import Dexie, { type EntityTable } from 'dexie'
import type { Color } from '../features/openings/types'

export interface RepertoireLine {
  id: number
  name: string
  color: Color
  /** Tahy v SAN od výchozí pozice */
  moves: string[]
  source: 'kurz' | 'knihovna' | 'pgn'
  createdAt: number
  drillCount: number
  lastDrilledAt?: number
  lastMistakes?: number
}

export interface Puzzle {
  /** ID puzzlu na Lichess */
  id: string
  /** Pozice před prvním tahem soupeře */
  fen: string
  /** Tahy v UCI; první tah hraje soupeř, pak se střídá uživatel a soupeř */
  moves: string[]
  rating: number
  themes: string[]
}

export type PuzzleMode = 'trenink' | 'denni' | 'chyby' | 'rush'

export interface PuzzleAttempt {
  id: number
  puzzleId: string
  mode: PuzzleMode
  solved: boolean
  at: number
  timeMs: number
  puzzleRating: number
  themes: string[]
  /** Rating uživatele před a po pokusu (jen u hodnocených pokusů) */
  ratingBefore?: number
  ratingAfter?: number
}

/** Jednoduché úložiště klíč–hodnota (profil, nastavení, verze dat) */
export interface KeyValue {
  key: string
  value: unknown
}

class ChessTrainerDB extends Dexie {
  repertoire!: EntityTable<RepertoireLine, 'id'>
  puzzles!: EntityTable<Puzzle, 'id'>
  attempts!: EntityTable<PuzzleAttempt, 'id'>
  kv!: EntityTable<KeyValue, 'key'>

  constructor() {
    super('sachovy-trener')
    this.version(1).stores({ repertoire: '++id, color, createdAt' })
    this.version(2).stores({
      puzzles: 'id, rating, *themes',
      attempts: '++id, puzzleId, at, mode',
      kv: 'key',
    })
  }
}

export const db = new ChessTrainerDB()

export async function getKv<T>(key: string, fallback: T): Promise<T> {
  const row = await db.kv.get(key)
  return row === undefined ? fallback : (row.value as T)
}

export async function setKv(key: string, value: unknown): Promise<void> {
  await db.kv.put({ key, value })
}
