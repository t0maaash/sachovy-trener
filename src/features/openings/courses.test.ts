import { Chess } from 'chess.js'
import { COURSES, parseLine } from './courses'

describe('parseLine', () => {
  it('přiřadí komentáře k předchozímu tahu a ignoruje čísla tahů', () => {
    expect(parseLine('1. e4 {střed} e5 2. Nf3')).toEqual([
      { san: 'e4', comment: 'střed' },
      { san: 'e5' },
      { san: 'Nf3' },
    ])
  })
})

describe('kurzy', () => {
  it('mají unikátní id', () => {
    const ids = COURSES.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const course of COURSES) {
    for (const line of course.lines) {
      it(`${course.name} – ${line.name}: všechny tahy jsou legální a v kanonickém SAN`, () => {
        const chess = new Chess()
        for (const m of line.moves) {
          const move = chess.move(m.san)
          expect(move.san).toBe(m.san)
        }
        expect(line.color).toBe(course.color)
        expect(line.moves.length).toBeGreaterThanOrEqual(6)
      })
    }
  }
})
