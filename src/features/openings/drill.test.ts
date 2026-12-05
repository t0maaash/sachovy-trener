import { parseLine } from './courses'
import {
  fenAt,
  isFinished,
  isUserTurn,
  moveSquares,
  playOpponent,
  startDrill,
  submitMove,
} from './drill'
import type { TrainingLine } from './types'

const white: TrainingLine = { name: 'test', color: 'white', moves: parseLine('e4 e5 Nf3 Nc6 Bb5') }
const black: TrainingLine = { name: 'test', color: 'black', moves: parseLine('e4 c5 Nf3 d6') }

describe('drill', () => {
  it('za bílého začíná uživatel', () => {
    const s = startDrill(white)
    expect(isUserTurn(s)).toBe(true)
  })

  it('za černého začíná soupeř', () => {
    const s = startDrill(black)
    expect(isUserTurn(s)).toBe(false)
    expect(isUserTurn(playOpponent(s))).toBe(true)
  })

  it('správný tah posune variantu', () => {
    const { state, result } = submitMove(startDrill(white), 'e2', 'e4')
    expect(result).toBe('correct')
    expect(state.index).toBe(1)
  })

  it('špatný tah se nepřijme a započítá chybu jen jednou za pozici', () => {
    let s = startDrill(white)
    let r = submitMove(s, 'd2', 'd4')
    expect(r.result).toBe('wrong')
    expect(r.state.index).toBe(0)
    expect(r.state.lastWrong).toBe('d4')
    s = r.state
    r = submitMove(s, 'c2', 'c4')
    expect(r.state.mistakes).toBe(2)
    expect(r.state.mistakeIndexes).toEqual([0])
    r = submitMove(r.state, 'e2', 'e4')
    expect(r.result).toBe('correct')
    expect(r.state.lastWrong).toBeUndefined()
  })

  it('nelegální tah vrátí illegal', () => {
    expect(submitMove(startDrill(white), 'e2', 'e5').result).toBe('illegal')
  })

  it('projde celou variantu', () => {
    let s = startDrill(white)
    const user: [string, string][] = [
      ['e2', 'e4'],
      ['g1', 'f3'],
      ['f1', 'b5'],
    ]
    for (const [from, to] of user) {
      s = submitMove(s, from as never, to as never).state
      s = playOpponent(s)
    }
    expect(isFinished(s)).toBe(true)
    expect(s.mistakes).toBe(0)
  })

  it('fenAt a moveSquares', () => {
    expect(fenAt(white, 1)).toContain('4P3')
    expect(moveSquares(white, 2)).toEqual({ from: 'g1', to: 'f3' })
  })
})
