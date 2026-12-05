import { useEffect, useState } from 'react'
import type { Square } from 'chess.js'
import { Board } from '../../../components/board/Board'
import { btn, btnPrimary, card } from '../../../components/ui/styles'
import { playMoveSound, soundForSan } from '../../../lib/sound'
import {
  fenAt,
  isFinished,
  isUserTurn,
  moveSquares,
  playOpponent,
  startDrill,
  submitMove,
  type DrillState,
} from '../drill'
import type { TrainingLine } from '../types'

const OPPONENT_DELAY_MS = 450

interface Props {
  line: TrainingLine
  onFinish?: (mistakes: number) => void
}

/** Procvičování: uživatel hraje za svou barvu, aplikace odpovídá tahy soupeře. */
export function DrillMode({ line, onFinish }: Props) {
  const [state, setState] = useState<DrillState>(() => startDrill(line))
  const [hint, setHint] = useState(false)
  const finished = isFinished(state)
  const userTurn = isUserTurn(state)

  // Tah soupeře se zahraje s malým zpožděním, aby bylo vidět, co se stalo.
  useEffect(() => {
    if (finished || userTurn) return
    const t = setTimeout(() => {
      playMoveSound(soundForSan(line.moves[state.index].san))
      setState(playOpponent)
    }, OPPONENT_DELAY_MS)
    return () => clearTimeout(t)
  }, [finished, userTurn, line, state.index])

  useEffect(() => {
    if (finished) onFinish?.(state.mistakes)
    // onFinish záměrně není v závislostech – zavolá se jednou při dokončení.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  function handleMove(from: Square, to: Square, promotion?: string) {
    const { state: next, result } = submitMove(state, from, to, promotion)
    if (result === 'illegal') return false
    setState(next)
    if (result === 'correct') {
      setHint(false)
      playMoveSound(soundForSan(line.moves[state.index].san))
      return true
    }
    return false
  }

  function showHint() {
    setHint(true)
    // Použití nápovědy počítáme jako chybu v této pozici.
    setState((s) =>
      s.mistakeIndexes.includes(s.index)
        ? s
        : { ...s, mistakes: s.mistakes + 1, mistakeIndexes: [...s.mistakeIndexes, s.index] },
    )
  }

  function restart() {
    setState(startDrill(line))
    setHint(false)
  }

  const last = state.index > 0 ? moveSquares(line, state.index - 1) : undefined
  const hintArrow = hint && userTurn ? [moveSquares(line, state.index)] : []
  const userMoves = line.moves.filter((_, i) => (i % 2 === 0) === (line.color === 'white')).length

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="flex flex-col items-center gap-3">
        <Board
          fen={fenAt(line, state.index)}
          orientation={line.color}
          lastMove={last}
          interactive={userTurn}
          onMove={handleMove}
          arrows={hintArrow}
        />
      </div>

      <section className="flex w-full max-w-md flex-col gap-4">
        <div className={card} aria-live="polite" data-testid="drill-status">
          {finished ? (
            <>
              <p className="text-lg font-semibold">
                {state.mistakes === 0 ? 'Bezchybně! 🎉' : 'Varianta dokončena'}
              </p>
              <p className="mt-1">
                Chyby: <b>{state.mistakes}</b> · správně napoprvé{' '}
                {userMoves - state.mistakeIndexes.length} z {userMoves} tahů
              </p>
              <button className={`${btnPrimary} mt-3`} onClick={restart}>
                Znovu
              </button>
            </>
          ) : userTurn ? (
            <>
              <p className="font-medium">Tvůj tah ({line.color === 'white' ? 'bílý' : 'černý'})</p>
              {state.lastWrong && (
                <p className="mt-1 text-red-600" role="alert">
                  ✗ {state.lastWrong} není tah z varianty. Zkus to znovu.
                </p>
              )}
              <button className={`${btn} mt-3`} onClick={showHint} disabled={hint}>
                💡 Nápověda
              </button>
            </>
          ) : (
            <p className="text-stone-500">Soupeř přemýšlí…</p>
          )}
        </div>
        <div className={`${card} text-sm`}>
          <div className="mb-1 flex justify-between">
            <span>Postup</span>
            <span>
              {state.index} / {line.moves.length}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded bg-stone-200 dark:bg-stone-700">
            <div
              className="h-full bg-lime-600 transition-all"
              style={{ width: `${(state.index / line.moves.length) * 100}%` }}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
