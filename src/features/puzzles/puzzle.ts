import { Chess } from 'chess.js'
import type { Puzzle } from '../../db/db'
import type { Color } from '../openings/types'

/** Průběh řešení jednoho puzzlu (čistá logika, bez Reactu). */
export interface PuzzleRun {
  puzzle: Puzzle
  /** Skutečně zahrané tahy v UCI (první je tah soupeře z puzzlu) */
  played: string[]
  /** Uživatel udělal chybu, použil nápovědu nebo si nechal ukázat řešení */
  failed: boolean
  /** Poslední chybný tah uživatele v SAN */
  lastWrong?: string
}

export type SubmitResult = 'correct' | 'solved' | 'wrong' | 'illegal'

export function startRun(puzzle: Puzzle): PuzzleRun {
  return { puzzle, played: [], failed: false }
}

/** Barva, za kterou uživatel hraje (strana na tahu po prvním tahu soupeře). */
export function userColor(puzzle: Puzzle): Color {
  return puzzle.fen.split(' ')[1] === 'w' ? 'black' : 'white'
}

function replay(fen: string, moves: string[]): Chess {
  const chess = new Chess(fen)
  for (const uci of moves) chess.move(parseUci(uci))
  return chess
}

export function parseUci(uci: string) {
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }
}

export function currentFen(run: PuzzleRun): string {
  return replay(run.puzzle.fen, run.played).fen()
}

export function isFinished(run: PuzzleRun): boolean {
  if (run.played.length >= run.puzzle.moves.length) return true
  return replay(run.puzzle.fen, run.played).isCheckmate()
}

/** Je na tahu uživatel? (tahy s lichým indexem patří uživateli) */
export function isUserTurn(run: PuzzleRun): boolean {
  return !isFinished(run) && run.played.length % 2 === 1
}

export function isSolved(run: PuzzleRun): boolean {
  return isFinished(run) && !run.failed
}

/** Očekávaný další tah v UCI */
export function expectedMove(run: PuzzleRun): string | undefined {
  return run.puzzle.moves[run.played.length]
}

export function lastMoveSquares(run: PuzzleRun) {
  const last = run.played.at(-1)
  return last ? { from: last.slice(0, 2), to: last.slice(2, 4) } : undefined
}

/** Zahraje očekávaný tah (tah soupeře nebo krok při ukázce řešení). */
export function playExpected(run: PuzzleRun): PuzzleRun {
  const next = expectedMove(run)
  if (!next || isFinished(run)) return run
  return { ...run, played: [...run.played, next] }
}

/** SAN tahu, který se má zahrát (pro zvuk a výpis). */
export function sanOf(run: PuzzleRun, uci: string): string {
  const chess = replay(run.puzzle.fen, run.played)
  return chess.move(parseUci(uci)).san
}

/**
 * Tah uživatele. Správný je očekávaný tah, nebo jakýkoli tah, který dá mat
 * (Lichess uznává alternativní maty).
 */
export function submitMove(
  run: PuzzleRun,
  from: string,
  to: string,
  promotion?: string,
): { run: PuzzleRun; result: SubmitResult } {
  if (!isUserTurn(run)) return { run, result: 'illegal' }
  const chess = replay(run.puzzle.fen, run.played)
  let move
  try {
    move = chess.move({ from, to, promotion })
  } catch {
    return { run, result: 'illegal' }
  }
  const uci = from + to + (move.promotion ?? '')
  const expected = expectedMove(run)
  if (uci === expected || chess.isCheckmate()) {
    const next = { ...run, played: [...run.played, uci], lastWrong: undefined }
    return { run: next, result: isFinished(next) ? 'solved' : 'correct' }
  }
  return { run: { ...run, failed: true, lastWrong: move.san }, result: 'wrong' }
}

/** Nápověda = výchozí pole figury, kterou se má táhnout. Počítá se jako chyba. */
export function hint(run: PuzzleRun): { run: PuzzleRun; square?: string } {
  const exp = expectedMove(run)
  if (!exp || !isUserTurn(run)) return { run }
  return { run: { ...run, failed: true }, square: exp.slice(0, 2) }
}

/** Tahy řešení v SAN (bez úvodního tahu soupeře), např. pro zobrazení po dokončení. */
export function solutionSan(puzzle: Puzzle): string[] {
  const chess = new Chess(puzzle.fen)
  return puzzle.moves.map((uci) => chess.move(parseUci(uci)).san).slice(1)
}
