import {
  START_FEN,
  checkedKingSquare,
  createGame,
  currentFen,
  gameStatus,
  goTo,
  isPromotionMove,
  legalTargets,
  loadPgn,
  playMove,
  toPgn,
  type GameState,
} from './game'

function play(state: GameState, ...moves: [string, string][]): GameState {
  return moves.reduce((s, [from, to]) => {
    const next = playMove(s, from as never, to as never)
    if (!next) throw new Error(`Nelegální tah ${from}-${to}`)
    return next
  }, state)
}

describe('createGame', () => {
  it('začíná ve výchozí pozici', () => {
    const g = createGame()
    expect(currentFen(g)).toBe(START_FEN)
    expect(g.ply).toBe(0)
  })

  it('odmítne neplatný FEN', () => {
    expect(() => createGame('nesmysl')).toThrow()
  })
})

describe('playMove', () => {
  it('zahraje legální tah', () => {
    const g = play(createGame(), ['e2', 'e4'])
    expect(g.moves[0].san).toBe('e4')
    expect(g.ply).toBe(1)
  })

  it('vrátí null pro nelegální tah', () => {
    expect(playMove(createGame(), 'e2', 'e5')).toBeNull()
  })

  it('při jiném tahu v historii zahodí budoucí tahy', () => {
    const g = play(createGame(), ['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'])
    const back = goTo(g, 1)
    const branched = playMove(back, 'c7', 'c5')!
    expect(branched.moves.map((m) => m.san)).toEqual(['e4', 'c5'])
  })

  it('při stejném tahu v historii jen posune vpřed', () => {
    const g = play(createGame(), ['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'])
    const again = playMove(goTo(g, 1), 'e7', 'e5')!
    expect(again.ply).toBe(2)
    expect(again.moves).toHaveLength(3)
  })

  it('umí proměnu pěšce', () => {
    const g = createGame('8/P7/8/8/8/8/8/k6K w - - 0 1')
    expect(isPromotionMove(currentFen(g), 'a7', 'a8')).toBe(true)
    const next = playMove(g, 'a7', 'a8', 'n')!
    expect(next.moves[0].san).toBe('a8=N')
  })
})

describe('pomocné funkce', () => {
  it('legalTargets vrací pole jezdce', () => {
    expect(legalTargets(START_FEN, 'g1').sort()).toEqual(['f3', 'h3'])
  })

  it('goTo omezí rozsah', () => {
    const g = play(createGame(), ['e2', 'e4'])
    expect(goTo(g, 10).ply).toBe(1)
    expect(goTo(g, -3).ply).toBe(0)
  })

  it('rozpozná mat a šach', () => {
    const mate = play(createGame(), ['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4'])
    expect(gameStatus(currentFen(mate))).toBe('checkmate')
    expect(checkedKingSquare(currentFen(mate))).toBe('e1')
    expect(gameStatus(START_FEN)).toBe('playing')
  })
})

describe('PGN', () => {
  it('načte a znovu vytvoří PGN', () => {
    const g = loadPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6')
    expect(g.moves.map((m) => m.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6'])
    expect(toPgn(g)).toContain('3. Bb5 a6')
  })

  it('odmítne neplatné PGN', () => {
    expect(() => loadPgn('1. e5 e4')).toThrow()
  })
})
