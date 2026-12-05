import 'fake-indexeddb/auto'
import { db } from '../../db/db'
import {
  attemptedIds,
  getRating,
  mistakeIds,
  puzzleSummary,
  recordAttempt,
  saveRushScore,
} from './progress'
import { makePuzzle } from './testData'

beforeEach(async () => {
  await Promise.all([db.attempts.clear(), db.kv.clear()])
})

describe('pokrok v puzzlech', () => {
  it('první pokus v tréninku změní rating, opakovaný ne', async () => {
    const p = makePuzzle('a', 1500)
    const first = await recordAttempt(p, 'trenink', true, 1000)
    expect(first.ratingDelta).toBeGreaterThan(0)
    const rating = (await getRating()).rating
    const second = await recordAttempt(p, 'trenink', false, 1000)
    expect(second.ratingDelta).toBeUndefined()
    expect((await getRating()).rating).toBe(rating)
  })

  it('Rush rating nemění', async () => {
    const r = await recordAttempt(makePuzzle('b', 1500), 'rush', false, 500)
    expect(r.ratingDelta).toBeUndefined()
    expect((await getRating()).rating).toBe(1500)
  })

  it('chyby k opakování podle posledního pokusu', async () => {
    await recordAttempt(makePuzzle('x', 1200), 'trenink', false, 1)
    await recordAttempt(makePuzzle('y', 1200), 'trenink', false, 1)
    await recordAttempt(makePuzzle('y', 1200), 'chyby', true, 1)
    expect(await mistakeIds()).toEqual(['x'])
    expect(await attemptedIds()).toEqual(new Set(['x', 'y']))
    expect(await puzzleSummary()).toEqual({ attempts: 3, solved: 1, rated: 2 })
  })

  it('rekord v Rushi', async () => {
    expect(await saveRushScore(3, 10)).toBe(true)
    expect(await saveRushScore(3, 8)).toBe(false)
    expect(await saveRushScore(3, 11)).toBe(true)
  })
})
