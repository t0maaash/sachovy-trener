import { Chess, type Square } from 'chess.js'
import { START_FEN } from '../../lib/chess/game'
import type { Color, TrainingLine } from './types'

/**
 * Stav procvičování jedné varianty. Uživatel hraje za svou barvu, soupeřovy tahy
 * hraje aplikace. Při chybě se tah nepřijme a uživatel musí zahrát správný.
 */
export interface DrillState {
  line: TrainingLine
  /** Počet už zahraných půltahů varianty */
  index: number
  mistakes: number
  /** Indexy tahů, ve kterých uživatel chyboval (pro opakování) */
  mistakeIndexes: number[]
  /** Poslední špatný tah uživatele (SAN), dokud nezahraje správný */
  lastWrong?: string
}

export type DrillResult = 'correct' | 'wrong' | 'illegal'

export function startDrill(line: TrainingLine): DrillState {
  return { line, index: 0, mistakes: 0, mistakeIndexes: [] }
}

export function colorToMove(index: number): Color {
  return index % 2 === 0 ? 'white' : 'black'
}

export function isFinished(s: DrillState): boolean {
  return s.index >= s.line.moves.length
}

export function isUserTurn(s: DrillState): boolean {
  return !isFinished(s) && colorToMove(s.index) === s.line.color
}

/** Pozice po `index` půltazích varianty. */
export function fenAt(line: TrainingLine, index: number): string {
  const chess = new Chess()
  for (const m of line.moves.slice(0, index)) chess.move(m.san)
  return index === 0 ? START_FEN : chess.fen()
}

/** Odkud kam vede tah varianty s daným indexem (pro šipku nápovědy / poslední tah). */
export function moveSquares(line: TrainingLine, index: number): { from: Square; to: Square } {
  const chess = new Chess(fenAt(line, index))
  const m = chess.move(line.moves[index].san)
  return { from: m.from, to: m.to }
}

/** Uživatel zkusí tah. Vrací nový stav a výsledek. */
export function submitMove(
  s: DrillState,
  from: Square,
  to: Square,
  promotion?: string,
): { state: DrillState; result: DrillResult } {
  if (!isUserTurn(s)) return { state: s, result: 'illegal' }
  const chess = new Chess(fenAt(s.line, s.index))
  let san: string
  try {
    san = chess.move({ from, to, promotion }).san
  } catch {
    return { state: s, result: 'illegal' }
  }
  if (san === s.line.moves[s.index].san) {
    return { state: { ...s, index: s.index + 1, lastWrong: undefined }, result: 'correct' }
  }
  const firstMistakeHere = !s.mistakeIndexes.includes(s.index)
  return {
    state: {
      ...s,
      lastWrong: san,
      mistakes: s.mistakes + 1,
      mistakeIndexes: firstMistakeHere ? [...s.mistakeIndexes, s.index] : s.mistakeIndexes,
    },
    result: 'wrong',
  }
}

/** Aplikace zahraje tah soupeře. */
export function playOpponent(s: DrillState): DrillState {
  if (isFinished(s) || isUserTurn(s)) return s
  return { ...s, index: s.index + 1 }
}
