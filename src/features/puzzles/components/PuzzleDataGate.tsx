import { useEffect, useState, type ReactNode } from 'react'
import { btn, card } from '../../../components/ui/styles'
import { ensurePuzzles, puzzlesReady } from '../importer'

type GateState =
  | { phase: 'checking' }
  | { phase: 'importing'; done: number; total: number }
  | { phase: 'ready' }
  | { phase: 'error'; message: string }

/** Při prvním spuštění stáhne puzzly do IndexedDB a ukáže průběh. */
export function PuzzleDataGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GateState>({ phase: 'checking' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const update = (s: GateState) => {
      if (!cancelled) setState(s)
    }
    ;(async () => {
      if (await puzzlesReady()) {
        update({ phase: 'ready' })
        // Na pozadí zkontrolujeme novější verzi dat; bez sítě to nevadí.
        ensurePuzzles().catch(() => {})
        return
      }
      try {
        await ensurePuzzles((done, total) => update({ phase: 'importing', done, total }))
        update({ phase: 'ready' })
      } catch (e) {
        update({ phase: 'error', message: e instanceof Error ? e.message : String(e) })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [attempt])

  if (state.phase === 'ready') return <>{children}</>
  if (state.phase === 'error') {
    return (
      <div className={card} role="alert">
        <p className="font-medium text-red-600">Puzzly se nepodařilo stáhnout.</p>
        <p className="mt-1 text-sm text-stone-500">{state.message}</p>
        <button className={`${btn} mt-3`} onClick={() => setAttempt((a) => a + 1)}>
          Zkusit znovu
        </button>
      </div>
    )
  }
  const pct = state.phase === 'importing' && state.total ? (state.done / state.total) * 100 : 0
  return (
    <div className={`${card} max-w-md`} aria-live="polite">
      <p className="font-medium">
        {state.phase === 'checking' ? 'Načítám puzzly…' : 'Stahuji databázi puzzlů (jen poprvé)…'}
      </p>
      {state.phase === 'importing' && (
        <>
          <div
            className="mt-3 h-2 overflow-hidden rounded bg-stone-200 dark:bg-stone-700"
            role="progressbar"
            aria-valuenow={Math.round(pct)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full bg-lime-600 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-sm text-stone-500">
            {state.done.toLocaleString('cs')} / {state.total.toLocaleString('cs')}
          </p>
        </>
      )}
    </div>
  )
}
