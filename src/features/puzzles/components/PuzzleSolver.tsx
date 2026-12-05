import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Square } from 'chess.js'
import type { Puzzle } from '../../../db/db'
import { Board } from '../../../components/board/Board'
import { btn, card } from '../../../components/ui/styles'
import { playMoveSound, soundForSan } from '../../../lib/sound'
import {
  currentFen,
  expectedMove,
  hint,
  isFinished,
  isUserTurn,
  lastMoveSquares,
  playExpected,
  sanOf,
  solutionSan,
  startRun,
  submitMove,
  userColor,
  type PuzzleRun,
} from '../puzzle'
import { themeName } from '../themes'

const FIRST_MOVE_DELAY_MS = 700
const OPPONENT_DELAY_MS = 400
const SOLUTION_STEP_MS = 800

interface Props {
  puzzle: Puzzle
  /** Rush: první chyba puzzle ukončí, bez nápovědy */
  strict?: boolean
  /** Zavolá se jednou – při první chybě nebo při vyřešení */
  onResult?: (solved: boolean, timeMs: number) => void
  /** Tlačítka zobrazená po dokončení (např. „Další puzzle“) */
  actions?: ReactNode
  /** Doplňující informace nad stavem (např. rating, časomíra) */
  aside?: ReactNode
}

/** Řešení jednoho puzzlu. Pro nový puzzle ho rodič vykreslí s novým `key`. */
export function PuzzleSolver({ puzzle, strict = false, onResult, actions, aside }: Props) {
  const [run, setRun] = useState<PuzzleRun>(() => startRun(puzzle))
  const [hintSquare, setHintSquare] = useState<string | null>(null)
  const [showSolution, setShowSolution] = useState(false)
  const startedAt = useRef(0)
  const reported = useRef(false)

  const finished = isFinished(run)
  const done = finished || (strict && run.failed)
  const userTurn = isUserTurn(run) && !done
  const color = userColor(puzzle)

  // Tahy soupeře (a při ukázce řešení i tahy uživatele) se hrají automaticky.
  useEffect(() => {
    if (done) return
    if (userTurn && !showSolution) return
    const delay =
      run.played.length === 0
        ? FIRST_MOVE_DELAY_MS
        : showSolution
          ? SOLUTION_STEP_MS
          : OPPONENT_DELAY_MS
    const t = setTimeout(() => {
      const next = expectedMove(run)
      if (next) playMoveSound(soundForSan(sanOf(run, next)))
      setRun(playExpected)
      setHintSquare(null)
      if (run.played.length === 0) startedAt.current = Date.now()
    }, delay)
    return () => clearTimeout(t)
  }, [run, done, userTurn, showSolution])

  // Výsledek hlásíme jen jednou: při první chybě, nebo po vyřešení.
  useEffect(() => {
    if (reported.current) return
    if (run.failed || finished) {
      reported.current = true
      onResult?.(!run.failed, Date.now() - startedAt.current)
    }
  }, [run.failed, finished, onResult])

  function handleMove(from: Square, to: Square, promotion?: string) {
    const { run: next, result } = submitMove(run, from, to, promotion)
    if (result === 'illegal') return false
    if (result === 'wrong') {
      playMoveSound('capture')
      setRun(next)
      return false
    }
    playMoveSound(result === 'solved' ? 'end' : soundForSan(sanOf(run, next.played.at(-1)!)))
    setRun(next)
    setHintSquare(null)
    return true
  }

  function askHint() {
    const r = hint(run)
    setRun(r.run)
    setHintSquare(r.square ?? null)
  }

  function revealSolution() {
    setRun((r) => ({ ...r, failed: true }))
    setShowSolution(true)
  }

  const solved = finished && !run.failed
  const sideName = color === 'white' ? 'bílé' : 'černé'

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="flex flex-col items-center gap-3">
        <Board
          fen={currentFen(run)}
          orientation={color}
          lastMove={lastMoveSquares(run)}
          interactive={userTurn && !showSolution}
          onMove={handleMove}
          highlights={hintSquare ? [hintSquare] : []}
        />
      </div>

      <section className="flex w-full max-w-md flex-col gap-4">
        {aside}
        <div className={card} aria-live="polite" data-testid="puzzle-status">
          {done ? (
            <>
              <p
                className={`text-lg font-semibold ${solved ? 'text-lime-700 dark:text-lime-500' : 'text-red-600'}`}
              >
                {solved
                  ? '✓ Vyřešeno!'
                  : strict
                    ? `✗ ${run.lastWrong ?? 'Chyba'} – to nebyl správný tah`
                    : 'Puzzle dokončen s chybou'}
              </p>
              <p className="mt-2 text-sm">
                Řešení: <span className="font-mono">{solutionSan(puzzle).join(' ')}</span>
              </p>
            </>
          ) : userTurn ? (
            <>
              <p className="font-medium">Najdi nejlepší tah za {sideName}</p>
              {run.lastWrong && (
                <p className="mt-1 text-red-600" role="alert">
                  ✗ {run.lastWrong} není správně. Zkus to znovu.
                </p>
              )}
              {!strict && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className={btn} onClick={askHint} disabled={hintSquare !== null}>
                    💡 Nápověda
                  </button>
                  <button className={btn} onClick={revealSolution}>
                    Ukázat řešení
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-stone-500">{showSolution ? 'Přehrávám řešení…' : 'Soupeř táhne…'}</p>
          )}
        </div>

        {done && (
          <div className={`${card} text-sm`}>
            <p>
              Rating puzzlu: <b>{puzzle.rating}</b>
            </p>
            {puzzle.themes.length > 0 && (
              <p className="mt-1 text-stone-600 dark:text-stone-400">
                {puzzle.themes.map(themeName).join(' · ')}
              </p>
            )}
            <a
              className="mt-2 inline-block text-lime-700 underline dark:text-lime-500"
              href={`https://lichess.org/training/${puzzle.id}`}
              target="_blank"
              rel="noreferrer"
            >
              Otevřít na Lichess ↗
            </a>
          </div>
        )}
        {done && actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </section>
    </div>
  )
}
