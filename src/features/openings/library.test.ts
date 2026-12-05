import { czechName, openingFamily } from './names'
import { filterOpenings, formatMoves, normalize, parseOpenings } from './library'

const openings = parseOpenings([
  {
    eco: 'B90',
    name: 'Sicilian Defense: Najdorf Variation',
    moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',
  },
  { eco: 'C50', name: 'Italian Game', moves: 'e4 e5 Nf3 Nc6 Bc4' },
  { eco: 'D06', name: "Queen's Gambit", moves: 'd4 d5 c4' },
])

describe('názvy', () => {
  it('přeloží rodinu a ponechá podvariantu', () => {
    expect(czechName('Sicilian Defense: Najdorf Variation')).toBe(
      'Sicilská obrana: Najdorf Variation',
    )
    expect(czechName('Unknown Opening')).toBe('Unknown Opening')
    expect(openingFamily('Vienna Gambit, with Max Lange Defense')).toBe('Vienna Gambit')
  })
})

describe('filterOpenings', () => {
  it('hledá bez ohledu na diakritiku a velikost písmen', () => {
    expect(filterOpenings(openings, { query: 'SICILSKA najdorf' })).toHaveLength(1)
    expect(filterOpenings(openings, { query: 'italská' })[0].eco).toBe('C50')
  })

  it('hledá podle ECO a tahů', () => {
    expect(filterOpenings(openings, { query: 'd06' })).toHaveLength(1)
    expect(filterOpenings(openings, { query: 'Bc4' })).toHaveLength(1)
  })

  it('filtruje podle skupiny ECO', () => {
    expect(filterOpenings(openings, { ecoGroup: 'B' }).map((o) => o.eco)).toEqual(['B90'])
  })

  it('formatMoves a normalize', () => {
    expect(formatMoves(['e4', 'e5', 'Nf3'])).toBe('1. e4 e5 2. Nf3')
    expect(normalize('Šachový')).toBe('sachovy')
  })
})
