import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import type { Puzzle } from '../db/db'
import { PageHeader } from '../components/ui/PageHeader'
import { btn, btnPrimary, card } from '../components/ui/styles'
import { PuzzleDataGate } from '../features/puzzles/components/PuzzleDataGate'
import { PuzzleSolver } from '../features/puzzles/components/PuzzleSolver'
import { getRushBest, recordAttempt, saveRushScore } from '../features/puzzles/progress'
import { pickPuzzle } from '../features/puzzles/selection'

const MAX_MISTAKES = 3
const START_RATING = 600
const RATING_STEP = 70
const NEXT_DELAY_MS = 350
const NEXT_AFTER_MISTAKE_MS = 1200

/** Aktuální čas (volá se jen z obsluhy událostí) */
function nowMs() {
  return Date.now()
}

/** Obtížnost roste s každým vyřešeným puzzlem */
function rushTargetRating(solved: number) {
  return START_RATING + solved * RATING_STEP
}

export function PuzzleRushPage() {
  return (
    <>
      <Link to="/puzzly" className="mb-2 inline-block text-sm text-stone-500 hover:underline">
        ← Puzzly
      </Link>
      <PageHeader title="Puzzle Rush" subtitle="Vyřeš co nejvíc puzzlů, než vyprší čas" />
      <PuzzleDataGate>
        <Rush />
      </PuzzleDataGate>
    </>
  )
}

interface RushResult {
  puzzle: Puzzle
  solved: boolean
}

type Phase =
  | { name: 'menu' }
  | { name: 'playing'; minutes: number; endsAt: number }
  | { name: 'over'; minutes: number; record: boolean }

function Rush() {
  const [phase, setPhase] = useState<Phase>({ name: 'menu' })
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [results, setResults] = useState<RushResult[]>([])
  const [now, setNow] = useState(0)
  const best = useLiveQuery(async () => ({ 3: await getRushBest(3), 5: await getRushBest(5) }))

  const score = results.filter((r) => r.solved).length
  const mistakes = results.length - score

  const finish = useCallback(async (minutes: number, finalScore: number) => {
    setPuzzle(null)
    const record = await saveRushScore(minutes, finalScore)
    setPhase({ name: 'over', minutes, record })
  }, [])

  async function loadNext(solvedSoFar: number, seen: RushResult[]) {
    const exclude = new Set(seen.map((r) => r.puzzle.id))
    setPuzzle((await pickPuzzle({ rating: rushTargetRating(solvedSoFar), exclude })) ?? null)
  }

  async function start(minutes: number) {
    setResults([])
    const t = nowMs()
    setNow(t)
    setPhase({ name: 'playing', minutes, endsAt: t + minutes * 60_000 })
    await loadNext(0, [])
  }

  // Časomíra
  useEffect(() => {
    if (phase.name !== 'playing') return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= phase.endsAt) {
        clearInterval(id)
        finish(phase.minutes, score)
      }
    }, 250)
    return () => clearInterval(id)
  }, [phase, score, finish])

  function handleResult(solved: boolean, timeMs: number) {
    if (phase.name !== 'playing' || !puzzle) return
    recordAttempt(puzzle, 'rush', solved, timeMs)
    const nextResults = [...results, { puzzle, solved }]
    setResults(nextResults)
    const nextScore = nextResults.filter((r) => r.solved).length
    if (nextResults.length - nextScore >= MAX_MISTAKES) {
      setTimeout(() => finish(phase.minutes, nextScore), NEXT_AFTER_MISTAKE_MS)
      return
    }
    setTimeout(
      () => loadNext(nextScore, nextResults),
      solved ? NEXT_DELAY_MS : NEXT_AFTER_MISTAKE_MS,
    )
  }

  if (phase.name === 'menu') {
    return (
      <div className={`${card} max-w-md`}>
        <p>
          Puzzly začínají lehce a postupně ztěžknou. Jeden chybný tah znamená chybu v puzzlu, po
          třech chybách hra končí.
        </p>
        <div className="mt-4 flex gap-3">
          {[3, 5].map((m) => (
            <button key={m} className={btnPrimary} onClick={() => start(m)}>
              {m === 3 ? '3 minuty' : '5 minut'}
              {best && best[m as 3 | 5] > 0 && (
                <span className="ml-2 text-xs opacity-80">rekord {best[m as 3 | 5]}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (phase.name === 'over') {
    return (
      <div className="flex max-w-xl flex-col gap-4">
        <div className={card} data-testid="rush-over">
          <p className="text-sm text-stone-500">Konec hry ({phase.minutes} min)</p>
          <p className="text-4xl font-bold">{score}</p>
          {phase.record && <p className="mt-1 font-semibold text-lime-700">🏆 Nový rekord!</p>}
          <div className="mt-4 flex gap-2">
            <button className={btnPrimary} onClick={() => start(phase.minutes)}>
              Hrát znovu
            </button>
            <button className={btn} onClick={() => setPhase({ name: 'menu' })}>
              Změnit čas
            </button>
          </div>
        </div>
        {results.length > 0 && (
          <div className={card}>
            <h2 className="mb-2 font-semibold">Puzzly v této hře</h2>
            <ol className="grid grid-cols-2 gap-1 text-sm sm:grid-cols-3">
              {results.map((r, i) => (
                <li key={r.puzzle.id}>
                  <a
                    className="hover:underline"
                    href={`https://lichess.org/training/${r.puzzle.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {i + 1}. {r.solved ? '✓' : '✗'} {r.puzzle.rating}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    )
  }

  const left = Math.max(0, phase.endsAt - now)
  const mm = Math.floor(left / 60_000)
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')
  const timer = (
    <div className={`${card} flex flex-wrap items-center justify-between gap-2`}>
      <span className={`font-mono text-2xl ${left < 30_000 ? 'text-red-600' : ''}`}>
        {mm}:{ss}
      </span>
      <span className="text-2xl font-bold" data-testid="rush-score">
        {score}
      </span>
      <span aria-label={`Chyby: ${mistakes} z ${MAX_MISTAKES}`}>
        {Array.from({ length: MAX_MISTAKES }, (_, i) => (i < mistakes ? '❌' : '⚪')).join(' ')}
      </span>
    </div>
  )

  if (!puzzle) return timer
  return (
    <PuzzleSolver key={puzzle.id} puzzle={puzzle} strict onResult={handleResult} aside={timer} />
  )
}
