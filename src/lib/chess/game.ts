import { Chess, validateFen, type Square } from 'chess.js'

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

export type PromotionPiece = 'q' | 'r' | 'b' | 'n'

export interface MoveRecord {
  san: string
  from: Square
  to: Square
  promotion?: PromotionPiece
  /** Pozice po tomto tahu */
  fen: string
}

/** Neměnný stav partie: výchozí pozice, seznam tahů a právě zobrazený půltah. */
export interface GameState {
  startFen: string
  moves: MoveRecord[]
  /** 0 = výchozí pozice, n = pozice po n-tém půltahu */
  ply: number
}

export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw'

export function createGame(fen: string = START_FEN): GameState {
  const check = validateFen(fen)
  if (!check.ok) throw new Error(check.error ?? 'Neplatný FEN')
  return { startFen: fen, moves: [], ply: 0 }
}

export function currentFen(state: GameState): string {
  return state.ply === 0 ? state.startFen : state.moves[state.ply - 1].fen
}

export function lastMove(state: GameState): MoveRecord | undefined {
  return state.ply === 0 ? undefined : state.moves[state.ply - 1]
}

/** Legální cílová pole pro figuru na daném poli. */
export function legalTargets(fen: string, square: Square): Square[] {
  return new Chess(fen).moves({ square, verbose: true }).map((m) => m.to)
}

/** Je tah z `from` na `to` proměnou pěšce? */
export function isPromotionMove(fen: string, from: Square, to: Square): boolean {
  return new Chess(fen)
    .moves({ square: from, verbose: true })
    .some((m) => m.to === to && m.promotion !== undefined)
}

/**
 * Zahraje tah v aktuálně zobrazené pozici. Pokud uživatel prochází historii a táhne
 * jinak, budoucí tahy se zahodí. Vrací nový stav, nebo `null`, když je tah nelegální.
 */
export function playMove(
  state: GameState,
  from: Square,
  to: Square,
  promotion?: PromotionPiece,
): GameState | null {
  const chess = new Chess(currentFen(state))
  try {
    const move = chess.move({ from, to, promotion })
    const record: MoveRecord = {
      san: move.san,
      from: move.from,
      to: move.to,
      fen: move.after,
      ...(move.promotion ? { promotion: move.promotion as PromotionPiece } : {}),
    }
    const next = state.moves[state.ply]
    // Stejný tah jako další v historii → jen posun vpřed (zachová zbytek varianty).
    if (next && next.san === record.san) return { ...state, ply: state.ply + 1 }
    return { ...state, moves: [...state.moves.slice(0, state.ply), record], ply: state.ply + 1 }
  } catch {
    return null
  }
}

export function goTo(state: GameState, ply: number): GameState {
  return { ...state, ply: Math.max(0, Math.min(ply, state.moves.length)) }
}

export function gameStatus(fen: string): GameStatus {
  const chess = new Chess(fen)
  if (chess.isCheckmate()) return 'checkmate'
  if (chess.isStalemate()) return 'stalemate'
  if (chess.isDraw()) return 'draw'
  if (chess.inCheck()) return 'check'
  return 'playing'
}

/** Pole krále strany na tahu, pokud je v šachu (pro zvýraznění). */
export function checkedKingSquare(fen: string): Square | undefined {
  const chess = new Chess(fen)
  if (!chess.inCheck()) return undefined
  const turn = chess.turn()
  for (const row of chess.board()) {
    for (const piece of row) {
      if (piece && piece.type === 'k' && piece.color === turn) return piece.square
    }
  }
  return undefined
}

export function loadPgn(pgn: string): GameState {
  const chess = new Chess()
  try {
    chess.loadPgn(pgn)
  } catch {
    throw new Error('Neplatné PGN')
  }
  const startFen = chess.getHeaders()['FEN'] ?? START_FEN
  const moves: MoveRecord[] = chess.history({ verbose: true }).map((m) => ({
    san: m.san,
    from: m.from,
    to: m.to,
    fen: m.after,
    ...(m.promotion ? { promotion: m.promotion as PromotionPiece } : {}),
  }))
  return { startFen, moves, ply: moves.length }
}

export function toPgn(state: GameState): string {
  const chess = new Chess(state.startFen)
  if (state.startFen !== START_FEN) {
    chess.setHeader('SetUp', '1')
    chess.setHeader('FEN', state.startFen)
  }
  for (const m of state.moves) chess.move(m.san)
  return chess.pgn()
}

export function sideToMove(fen: string): 'white' | 'black' {
  return fen.split(' ')[1] === 'b' ? 'black' : 'white'
}
