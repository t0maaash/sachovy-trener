import { useState } from 'react'
import type { Square } from 'chess.js'
import {
  createGame,
  currentFen,
  gameStatus,
  goTo,
  lastMove,
  loadPgn,
  playMove,
  toPgn,
  type GameState,
  type PromotionPiece,
} from './game'
import { playMoveSound, soundForSan } from '../sound'

/** React hook nad čistou logikou partie (game.ts). */
export function useChessGame(initialFen?: string) {
  const [state, setState] = useState<GameState>(() => createGame(initialFen))
  const fen = currentFen(state)

  function move(from: Square, to: Square, promotion?: PromotionPiece) {
    const next = playMove(state, from, to, promotion)
    if (!next) return false
    setState(next)
    playMoveSound(soundForSan(next.moves[next.ply - 1].san))
    return true
  }

  return {
    state,
    fen,
    lastMove: lastMove(state),
    status: gameStatus(fen),
    pgn: toPgn(state),
    move,
    goTo: (ply: number) => setState((s) => goTo(s, ply)),
    back: () => setState((s) => goTo(s, s.ply - 1)),
    forward: () => setState((s) => goTo(s, s.ply + 1)),
    toStart: () => setState((s) => goTo(s, 0)),
    toEnd: () => setState((s) => goTo(s, s.moves.length)),
    reset: (fen?: string) => setState(createGame(fen)),
    /** Vyhodí chybu při neplatném FEN. */
    loadFen: (fen: string) => setState(createGame(fen.trim())),
    /** Vyhodí chybu při neplatném PGN. */
    loadPgn: (pgn: string) => setState(loadPgn(pgn)),
  }
}
