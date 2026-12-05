import {
  currentFen,
  hint,
  isFinished,
  isSolved,
  isUserTurn,
  playExpected,
  solutionSan,
  startRun,
  submitMove,
  userColor,
} from './puzzle'
import { PIN_MATE, TWO_MATES } from './testData'

describe('logika puzzlu', () => {
  it('uživatel hraje za stranu, která není na tahu ve výchozí pozici', () => {
    expect(userColor(PIN_MATE)).toBe('white')
    const run = startRun(PIN_MATE)
    expect(isUserTurn(run)).toBe(false)
    expect(currentFen(run)).toBe(PIN_MATE.fen)
  })

  it('správné řešení až do konce', () => {
    let run = playExpected(startRun(PIN_MATE))
    expect(isUserTurn(run)).toBe(true)
    let r = submitMove(run, 'e6', 'h6')
    expect(r.result).toBe('correct')
    run = playExpected(r.run)
    r = submitMove(run, 'h6', 'g7')
    expect(r.result).toBe('solved')
    expect(isFinished(r.run)).toBe(true)
    expect(isSolved(r.run)).toBe(true)
  })

  it('chybný tah označí puzzle jako neúspěšný, ale dá se pokračovat', () => {
    const run = playExpected(startRun(PIN_MATE))
    const r = submitMove(run, 'e6', 'e8')
    expect(r.result).toBe('wrong')
    expect(r.run.failed).toBe(true)
    expect(r.run.lastWrong).toBe('Qe8+')
    expect(r.run.played).toHaveLength(1)
    expect(submitMove(r.run, 'e6', 'h6').result).toBe('correct')
  })

  it('nelegální tah ani tah mimo pořadí se nezapočítá', () => {
    const run = startRun(PIN_MATE)
    expect(submitMove(run, 'g8', 'h8').result).toBe('illegal')
    const mine = playExpected(run)
    expect(submitMove(mine, 'e6', 'a1').result).toBe('illegal')
  })

  it('uzná i jiný matící tah', () => {
    const run = playExpected(startRun(TWO_MATES))
    const r = submitMove(run, 'b1', 'b8')
    expect(r.result).toBe('solved')
    expect(isSolved(r.run)).toBe(true)
  })

  it('nápověda ukáže pole figury a počítá se jako chyba', () => {
    const run = playExpected(startRun(PIN_MATE))
    const h = hint(run)
    expect(h.square).toBe('e6')
    expect(h.run.failed).toBe(true)
  })

  it('řešení v SAN', () => {
    expect(solutionSan(PIN_MATE)).toEqual(['Qh6+', 'Kg8', 'Qxg7#'])
  })
})
