import { db, type RepertoireLine } from '../../db/db'
import { START_FEN, loadPgn } from '../../lib/chess/game'
import type { Color } from './types'

export type NewLine = Pick<RepertoireLine, 'name' | 'color' | 'moves' | 'source'>

const key = (color: Color, moves: string[]) => `${color}|${moves.join(' ')}`

/** Přidá variantu do repertoáru. Vrací false, pokud tam stejná varianta už je. */
export async function addLine(line: NewLine): Promise<boolean> {
  if (line.moves.length === 0) throw new Error('Varianta nemá žádné tahy')
  const existing = await db.repertoire.where('color').equals(line.color).toArray()
  if (existing.some((l) => key(l.color, l.moves) === key(line.color, line.moves))) return false
  await db.repertoire.add({ ...line, createdAt: Date.now(), drillCount: 0 } as RepertoireLine)
  return true
}

export function deleteLine(id: number) {
  return db.repertoire.delete(id)
}

export function getLine(id: number) {
  return db.repertoire.get(id)
}

export function listLines() {
  return db.repertoire.orderBy('createdAt').toArray()
}

export async function recordDrill(id: number, mistakes: number) {
  const line = await db.repertoire.get(id)
  if (!line) return
  await db.repertoire.update(id, {
    drillCount: line.drillCount + 1,
    lastDrilledAt: Date.now(),
    lastMistakes: mistakes,
  })
}

/** Převede PGN (hlavní variantu) na seznam tahů. Varianta musí začínat ze základní pozice. */
export function movesFromPgn(pgn: string): string[] {
  const game = loadPgn(pgn)
  if (game.startFen !== START_FEN) throw new Error('Varianta musí začínat ze základního postavení')
  if (game.moves.length === 0) throw new Error('PGN neobsahuje žádné tahy')
  return game.moves.map((m) => m.san)
}
