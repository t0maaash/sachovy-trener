import { czechName, openingFamily } from './names'

export interface Opening {
  eco: string
  name: string
  nameCs: string
  family: string
  moves: string[]
}

interface RawOpening {
  eco: string
  name: string
  moves: string
}

export function parseOpenings(raw: RawOpening[]): Opening[] {
  return raw.map((o) => ({
    eco: o.eco,
    name: o.name,
    nameCs: czechName(o.name),
    family: openingFamily(o.name),
    moves: o.moves.split(' '),
  }))
}

let cache: Promise<Opening[]> | null = null

/** Databáze zahájení se načítá líně (samostatný soubor ~70 kB gzip). */
export function loadOpenings(): Promise<Opening[]> {
  cache ??= import('../../data/openings.json').then((m) => parseOpenings(m.default as RawOpening[]))
  return cache
}

/** Odstraní diakritiku a převede na malá písmena kvůli vyhledávání. */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export interface OpeningFilter {
  query?: string
  /** Písmeno ECO skupiny A–E */
  ecoGroup?: string
}

export function filterOpenings(openings: Opening[], { query = '', ecoGroup }: OpeningFilter) {
  const terms = normalize(query).split(/\s+/).filter(Boolean)
  return openings.filter((o) => {
    if (ecoGroup && !o.eco.startsWith(ecoGroup)) return false
    if (terms.length === 0) return true
    const haystack = normalize(`${o.eco} ${o.name} ${o.nameCs} ${o.moves.join(' ')}`)
    return terms.every((t) => haystack.includes(t))
  })
}

/** Zápis tahů s čísly: "1. e4 e5 2. Nf3" */
export function formatMoves(moves: string[]): string {
  return moves.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m)).join(' ')
}

export const ECO_GROUPS: { id: string; label: string }[] = [
  { id: 'A', label: 'A – zavřená a boční zahájení' },
  { id: 'B', label: 'B – polootevřené hry (mimo francouzskou)' },
  { id: 'C', label: 'C – otevřené hry a francouzská' },
  { id: 'D', label: 'D – dámský gambit a zavřené hry' },
  { id: 'E', label: 'E – indické obrany' },
]
