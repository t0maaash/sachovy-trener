import { db, type Puzzle } from '../../db/db'

const WINDOWS = [100, 200, 400, 800, 3000]

export interface PickOptions {
  rating: number
  theme?: string
  /** ID puzzlů, které se nemají vybrat (už řešené) */
  exclude?: Set<string>
  random?: () => number
}

/**
 * Vybere puzzle s ratingem co nejblíž zadanému. Okno se postupně rozšiřuje,
 * dokud se nenajde nevyřešený puzzle.
 */
export async function pickPuzzle({
  rating,
  theme,
  exclude = new Set(),
  random = Math.random,
}: PickOptions): Promise<Puzzle | undefined> {
  const themed = theme ? await db.puzzles.where('themes').equals(theme).toArray() : null
  for (const w of WINDOWS) {
    const lo = rating - w
    const hi = rating + w
    const candidates = themed
      ? themed.filter((p) => p.rating >= lo && p.rating <= hi && !exclude.has(p.id))
      : (await db.puzzles.where('rating').between(lo, hi, true, true).toArray()).filter(
          (p) => !exclude.has(p.id),
        )
    if (candidates.length) return candidates[Math.floor(random() * candidates.length)]
  }
  return undefined
}

/** Den ve tvaru RRRR-MM-DD podle místního času */
export function localDay(date = new Date()): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Denní puzzle: pro daný den vždy stejný (rating 1300–1900). */
export async function dailyPuzzle(day = localDay()): Promise<Puzzle | undefined> {
  const ids = (
    await db.puzzles.where('rating').between(1300, 1900, true, true).primaryKeys()
  ).sort()
  if (!ids.length) return undefined
  return db.puzzles.get(ids[hash(day) % ids.length])
}

/** Počty puzzlů pro jednotlivá témata */
export async function themeCounts(themes: string[]): Promise<Record<string, number>> {
  const counts = await Promise.all(themes.map((t) => db.puzzles.where('themes').equals(t).count()))
  return Object.fromEntries(themes.map((t, i) => [t, counts[i]]))
}
