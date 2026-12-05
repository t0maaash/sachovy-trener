import { db, getKv, setKv, type Puzzle, type PuzzleAttempt, type PuzzleMode } from '../../db/db'
import { DEFAULT_GLICKO, updateGlicko, type Glicko } from '../../lib/rating/glicko2'

const RATING_KEY = 'puzzleRating'
/** Odchylka ratingu puzzlu – v balících ji neukládáme, Lichess ji má většinou kolem 75 */
const PUZZLE_RD = 75

export function getRating(): Promise<Glicko> {
  return getKv<Glicko>(RATING_KEY, DEFAULT_GLICKO)
}

/** Hodnotí se jen první pokus o daný puzzle v tréninku a v denním puzzlu. */
function isRated(mode: PuzzleMode, alreadyTried: boolean) {
  return (mode === 'trenink' || mode === 'denni') && !alreadyTried
}

export interface AttemptResult {
  attempt: Omit<PuzzleAttempt, 'id'>
  /** Změna ratingu (undefined, pokud pokus nebyl hodnocený) */
  ratingDelta?: number
}

/** Uloží pokus o puzzle a případně aktualizuje rating uživatele. */
export async function recordAttempt(
  puzzle: Puzzle,
  mode: PuzzleMode,
  solved: boolean,
  timeMs: number,
): Promise<AttemptResult> {
  return db.transaction('rw', db.attempts, db.kv, async () => {
    const tried = (await db.attempts.where('puzzleId').equals(puzzle.id).count()) > 0
    const attempt: Omit<PuzzleAttempt, 'id'> = {
      puzzleId: puzzle.id,
      mode,
      solved,
      at: Date.now(),
      timeMs,
      puzzleRating: puzzle.rating,
      themes: puzzle.themes,
    }
    let ratingDelta: number | undefined
    if (isRated(mode, tried)) {
      const before = await getRating()
      const after = updateGlicko(before, { rating: puzzle.rating, rd: PUZZLE_RD }, solved ? 1 : 0)
      await setKv(RATING_KEY, after)
      attempt.ratingBefore = Math.round(before.rating)
      attempt.ratingAfter = Math.round(after.rating)
      ratingDelta = attempt.ratingAfter - attempt.ratingBefore
    }
    await db.attempts.add(attempt as PuzzleAttempt)
    return { attempt, ratingDelta }
  })
}

/** ID puzzlů, o které se uživatel už pokusil */
export async function attemptedIds(): Promise<Set<string>> {
  return new Set((await db.attempts.orderBy('puzzleId').uniqueKeys()) as string[])
}

/** Puzzly, jejichž poslední pokus skončil chybou (k opakování) */
export async function mistakeIds(): Promise<string[]> {
  const last = new Map<string, boolean>()
  await db.attempts.orderBy('at').each((a) => last.set(a.puzzleId, a.solved))
  return [...last].filter(([, solved]) => !solved).map(([id]) => id)
}

export interface PuzzleSummary {
  attempts: number
  solved: number
  rated: number
}

export async function puzzleSummary(): Promise<PuzzleSummary> {
  const all = await db.attempts.toArray()
  return {
    attempts: all.length,
    solved: all.filter((a) => a.solved).length,
    rated: all.filter((a) => a.ratingAfter !== undefined).length,
  }
}

export function getRushBest(minutes: number): Promise<number> {
  return getKv<number>(`rushBest${minutes}`, 0)
}

/** Uloží výsledek Rushe; vrací true při novém rekordu. */
export async function saveRushScore(minutes: number, score: number): Promise<boolean> {
  const best = await getRushBest(minutes)
  if (score <= best) return false
  await setKv(`rushBest${minutes}`, score)
  return true
}
