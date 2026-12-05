import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Puzzle } from '../db/db'
import { PageHeader } from '../components/ui/PageHeader'
import { btn, btnPrimary, card } from '../components/ui/styles'
import { PuzzleDataGate } from '../features/puzzles/components/PuzzleDataGate'
import { PuzzleSolver } from '../features/puzzles/components/PuzzleSolver'
import { attemptedIds, getRating, mistakeIds, recordAttempt } from '../features/puzzles/progress'
import { dailyPuzzle, localDay, pickPuzzle } from '../features/puzzles/selection'
import { themeName } from '../features/puzzles/themes'

type SessionMode = 'trenink' | 'denni' | 'chyby'

const TITLES: Record<SessionMode, string> = {
  trenink: 'Trénink puzzlů',
  denni: 'Denní puzzle',
  chyby: 'Opakování chyb',
}

export function PuzzleSessionPage({ mode }: { mode: SessionMode }) {
  const [params] = useSearchParams()
  const theme = mode === 'trenink' ? (params.get('tema') ?? undefined) : undefined
  const subtitle =
    mode === 'denni'
      ? new Date().toLocaleDateString('cs', { weekday: 'long', day: 'numeric', month: 'long' })
      : theme
        ? `Téma: ${themeName(theme)}`
        : undefined

  return (
    <>
      <Link to="/puzzly" className="mb-2 inline-block text-sm text-stone-500 hover:underline">
        ← Puzzly
      </Link>
      <PageHeader title={TITLES[mode]} subtitle={subtitle} />
      <PuzzleDataGate>
        <Session key={`${mode}-${theme ?? ''}`} mode={mode} theme={theme} />
      </PuzzleDataGate>
    </>
  )
}

async function loadPuzzle(mode: SessionMode, theme: string | undefined, skip?: string) {
  if (mode === 'denni') return (await dailyPuzzle(localDay())) ?? null
  if (mode === 'chyby') {
    const id = (await mistakeIds()).find((x) => x !== skip)
    return id ? ((await db.puzzles.get(id)) ?? null) : null
  }
  const [rating, exclude] = await Promise.all([getRating(), attemptedIds()])
  if (skip) exclude.add(skip)
  return (await pickPuzzle({ rating: rating.rating, theme, exclude })) ?? null
}

function Session({ mode, theme }: { mode: SessionMode; theme?: string }) {
  /** undefined = načítání, null = žádný puzzle */
  const [puzzle, setPuzzle] = useState<Puzzle | null | undefined>(undefined)
  const [result, setResult] = useState<{ solved: boolean; delta?: number } | null>(null)
  const rating = useLiveQuery(getRating)
  const remaining = useLiveQuery(mistakeIds)

  const next = useCallback(
    (skip?: string) => {
      setResult(null)
      setPuzzle(undefined)
      loadPuzzle(mode, theme, skip).then(setPuzzle)
    },
    [mode, theme],
  )

  useEffect(() => {
    let cancelled = false
    loadPuzzle(mode, theme).then((p) => {
      if (!cancelled) setPuzzle(p)
    })
    return () => {
      cancelled = true
    }
  }, [mode, theme])

  const handleResult = useCallback(
    async (solved: boolean, timeMs: number) => {
      if (!puzzle) return
      const { ratingDelta } = await recordAttempt(puzzle, mode, solved, timeMs)
      setResult({ solved, delta: ratingDelta })
    },
    [puzzle, mode],
  )

  if (puzzle === undefined) return <p className="text-stone-500">Vybírám puzzle…</p>
  if (puzzle === null) {
    return (
      <div className={card}>
        <p>
          {mode === 'chyby'
            ? 'Žádné chyby k opakování. Výborně! 🎉'
            : 'Žádný další puzzle se nenašel.'}
        </p>
        <Link to="/puzzly" className={`${btn} mt-3 inline-block`}>
          Zpět na puzzly
        </Link>
      </div>
    )
  }

  const ratingBox = rating && (
    <div className={`${card} flex items-center justify-between text-sm`}>
      <span>
        Tvůj rating: <b className="text-base">{Math.round(rating.rating)}</b>
      </span>
      {result?.delta !== undefined && (
        <span
          className={`font-semibold ${result.delta >= 0 ? 'text-lime-700 dark:text-lime-500' : 'text-red-600'}`}
          data-testid="rating-delta"
        >
          {result.delta >= 0 ? '+' : ''}
          {result.delta}
        </span>
      )}
      {mode === 'chyby' && remaining && <span>Zbývá: {remaining.length}</span>}
    </div>
  )

  const actions =
    mode === 'denni' ? (
      <Link to="/puzzly" className={btnPrimary}>
        Další puzzly
      </Link>
    ) : (
      <button className={btnPrimary} onClick={() => next(puzzle.id)} autoFocus>
        {mode === 'chyby' ? 'Další chyba →' : 'Další puzzle →'}
      </button>
    )

  return (
    <PuzzleSolver
      key={puzzle.id}
      puzzle={puzzle}
      onResult={handleResult}
      aside={ratingBox}
      actions={actions}
    />
  )
}
