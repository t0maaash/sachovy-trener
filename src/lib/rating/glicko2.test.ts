import { DEFAULT_GLICKO, expectedScore, updateGlicko } from './glicko2'

describe('Glicko-2', () => {
  it('výhra zvýší a prohra sníží rating', () => {
    const opp = { rating: 1500, rd: 75 }
    expect(updateGlicko(DEFAULT_GLICKO, opp, 1).rating).toBeGreaterThan(1500)
    expect(updateGlicko(DEFAULT_GLICKO, opp, 0).rating).toBeLessThan(1500)
  })

  it('odpovídá příkladu ze specifikace (první soupeř)', () => {
    // Glickman: hráč 1500/200, soupeř 1400/30, výhra → změna ≈ +55 (přibližně, jedna partie)
    const r = updateGlicko({ rating: 1500, rd: 200, vol: 0.06 }, { rating: 1400, rd: 30 }, 1)
    expect(r.rating).toBeGreaterThan(1550)
    expect(r.rating).toBeLessThan(1570)
    expect(r.rd).toBeLessThan(200)
  })

  it('s jistějším ratingem se rating mění méně', () => {
    const opp = { rating: 1500, rd: 75 }
    const unsure = updateGlicko({ rating: 1500, rd: 300, vol: 0.06 }, opp, 1).rating - 1500
    const sure = updateGlicko({ rating: 1500, rd: 60, vol: 0.06 }, opp, 1).rating - 1500
    expect(unsure).toBeGreaterThan(sure)
  })

  it('výhra nad silnějším soupeřem přinese víc', () => {
    const p = { rating: 1500, rd: 100, vol: 0.06 }
    const strong = updateGlicko(p, { rating: 1900, rd: 75 }, 1).rating
    const weak = updateGlicko(p, { rating: 1100, rd: 75 }, 1).rating
    expect(strong).toBeGreaterThan(weak)
  })

  it('odchylka neklesne pod minimum a rating zůstane v mezích', () => {
    let p = DEFAULT_GLICKO
    for (let i = 0; i < 300; i++) p = updateGlicko(p, { rating: 600, rd: 75 }, 0)
    expect(p.rd).toBeGreaterThanOrEqual(45)
    expect(p.rating).toBeGreaterThanOrEqual(400)
  })

  it('očekávané skóre', () => {
    expect(expectedScore(DEFAULT_GLICKO, { rating: 1500, rd: 75 })).toBeCloseTo(0.5)
    expect(expectedScore(DEFAULT_GLICKO, { rating: 1100, rd: 75 })).toBeGreaterThan(0.85)
  })
})
