import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { btn } from '../components/ui/styles'
import { AddToRepertoire } from '../features/openings/components/AddToRepertoire'
import { DrillMode } from '../features/openings/components/DrillMode'
import { LearnMode } from '../features/openings/components/LearnMode'
import { getCourse } from '../features/openings/courses'
import { getLine, recordDrill } from '../features/openings/repertoire'
import type { Color, TrainingLine } from '../features/openings/types'

interface Resolved {
  line: TrainingLine
  title: string
  back: { to: string; label: string }
  source: 'kurz' | 'rep' | 'lib'
  repertoireId?: number
}

/** Najde variantu podle parametrů v URL (kurz, repertoár nebo knihovna). */
async function resolveLine(params: URLSearchParams): Promise<Resolved | null> {
  const src = params.get('src')
  if (src === 'kurz') {
    const course = getCourse(params.get('id') ?? '')
    const line = course?.lines[Number(params.get('line') ?? 0)]
    if (!course || !line) return null
    return {
      line,
      title: `${course.name}: ${line.name}`,
      back: { to: `/zahajeni/kurz/${course.id}`, label: course.name },
      source: 'kurz',
    }
  }
  if (src === 'rep') {
    const id = Number(params.get('id'))
    const rep = await getLine(id)
    if (!rep) return null
    return {
      line: { name: rep.name, color: rep.color, moves: rep.moves.map((san) => ({ san })) },
      title: rep.name,
      back: { to: '/zahajeni?tab=repertoar', label: 'Můj repertoár' },
      source: 'rep',
      repertoireId: id,
    }
  }
  if (src === 'lib') {
    const moves = (params.get('moves') ?? '').split(' ').filter(Boolean)
    if (moves.length === 0) return null
    const color: Color = params.get('color') === 'black' ? 'black' : 'white'
    const name = params.get('name') ?? 'Varianta'
    return {
      line: { name, color, moves: moves.map((san) => ({ san })) },
      title: name,
      back: { to: '/zahajeni?tab=knihovna', label: 'Knihovna' },
      source: 'lib',
    }
  }
  return null
}

export function TrainerPage() {
  const [params, setParams] = useSearchParams()
  const [resolved, setResolved] = useState<Resolved | null | undefined>(undefined)
  const mode = params.get('mode') === 'drill' ? 'drill' : 'learn'
  const paramKey = ['src', 'id', 'line', 'moves', 'color', 'name']
    .map((k) => params.get(k))
    .join('|')

  useEffect(() => {
    let cancelled = false
    resolveLine(params).then((r) => {
      if (!cancelled) setResolved(r)
    })
    return () => {
      cancelled = true
    }
    // Znovu načítáme jen při změně varianty, ne při přepnutí režimu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramKey])

  if (resolved === undefined) return <p className="text-stone-500">Načítám…</p>
  if (resolved === null) {
    return (
      <p>
        Varianta nenalezena.{' '}
        <Link to="/zahajeni" className="underline">
          Zpět na zahájení
        </Link>
      </p>
    )
  }

  const { line } = resolved
  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    next.set(key, value)
    setParams(next, { replace: true })
  }

  return (
    <>
      <Link to={resolved.back.to} className="text-sm text-stone-500 hover:underline">
        ← {resolved.back.label}
      </Link>
      <PageHeader
        title={resolved.title}
        subtitle={`${line.color === 'white' ? 'Hraješ za bílé' : 'Hraješ za černé'} · ${line.moves.length} půltahů`}
      />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div role="tablist" className="flex rounded-lg bg-stone-200 p-1 dark:bg-stone-800">
          {(['learn', 'drill'] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setParam('mode', m)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                mode === m
                  ? 'bg-white shadow dark:bg-stone-600'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              {m === 'learn' ? '📖 Výuka' : '🎯 Procvičování'}
            </button>
          ))}
        </div>
        {resolved.source === 'lib' && (
          <>
            <button
              className={btn}
              onClick={() => setParam('color', line.color === 'white' ? 'black' : 'white')}
            >
              Hrát za {line.color === 'white' ? 'černé' : 'bílé'}
            </button>
            <AddToRepertoire
              key={line.color}
              line={{
                name: line.name,
                color: line.color,
                moves: line.moves.map((m) => m.san),
                source: 'knihovna',
              }}
            />
          </>
        )}
      </div>
      {mode === 'learn' ? (
        <LearnMode key={paramKey} line={line} onDrill={() => setParam('mode', 'drill')} />
      ) : (
        <DrillMode
          key={paramKey}
          line={line}
          onFinish={(mistakes) => {
            if (resolved.repertoireId !== undefined)
              void recordDrill(resolved.repertoireId, mistakes)
          }}
        />
      )}
    </>
  )
}
