import type { Puzzle } from '../../db/db'

/** Mat 2. tahem s vazbou (Lichess 009BH) – uživatel hraje za bílé */
export const PIN_MATE: Puzzle = {
  id: '009BH',
  fen: '3r2k1/6p1/4Q3/4B3/1p3P2/4PKP1/3q4/8 b - - 17 51',
  moves: ['g8h8', 'e6h6', 'h8g8', 'h6g7'],
  rating: 1400,
  themes: ['endgame', 'mate', 'mateIn2', 'pin', 'short'],
}

/** Po vynuceném Kg8 vedou k matu Ra8 i Rb8 */
export const TWO_MATES: Puzzle = {
  id: 'test2',
  fen: '7k/8/6K1/8/8/8/8/RR6 b - - 0 1',
  moves: ['h8g8', 'a1a8'],
  rating: 600,
  themes: ['mate', 'mateIn1', 'backRankMate'],
}

export function makePuzzle(id: string, rating: number, themes: string[] = []): Puzzle {
  return { ...PIN_MATE, id, rating, themes }
}
