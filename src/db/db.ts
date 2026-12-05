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

class ChessTrainerDB extends Dexie {
  repertoire!: EntityTable<RepertoireLine, 'id'>

  constructor() {
    super('sachovy-trener')
    this.version(1).stores({ repertoire: '++id, color, createdAt' })
  }
}

export const db = new ChessTrainerDB()
