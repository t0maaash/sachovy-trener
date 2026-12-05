import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { btn, btnPrimary, card, input } from '../../../components/ui/styles'
import { formatMoves } from '../library'
import { addLine, deleteLine, listLines, movesFromPgn } from '../repertoire'
import { trainerLink } from '../trainerLink'
import type { Color } from '../types'

export function RepertoireTab() {
  const lines = useLiveQuery(listLines)

  if (!lines) return <p className="text-stone-500">Načítám…</p>

  return (
    <div className="flex flex-col gap-6">
      {lines.length === 0 ? (
        <p className="text-stone-600 dark:text-stone-400">
          Repertoár je zatím prázdný. Přidej si varianty z{' '}
          <Link to="/zahajeni?tab=kurzy" className="underline">
            kurzů
          </Link>
          ,{' '}
          <Link to="/zahajeni?tab=knihovna" className="underline">
            knihovny
          </Link>{' '}
          nebo vlož vlastní PGN níže.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {lines.map((l) => (
            <li key={l.id} className={card}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold">
                  <span aria-label={l.color === 'white' ? 'bílý' : 'černý'}>
                    {l.color === 'white' ? '♔' : '♚'}
                  </span>{' '}
                  {l.name}
                </h3>
                <span className="text-xs text-stone-500">
                  {l.drillCount === 0
                    ? 'Zatím neprocvičeno'
                    : `Procvičeno ${l.drillCount}× · naposledy ${l.lastMistakes ?? 0} chyb`}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs text-stone-500">{formatMoves(l.moves)}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link className={btnPrimary} to={trainerLink.repertoire(l.id, 'drill')}>
                  🎯 Procvičit
                </Link>
                <Link className={btn} to={trainerLink.repertoire(l.id, 'learn')}>
                  Prohlédnout
                </Link>
                <button
                  className={btn}
                  onClick={() => {
                    if (confirm(`Odebrat „${l.name}“ z repertoáru?`)) void deleteLine(l.id)
                  }}
                >
                  Odebrat
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <PgnImport />
    </div>
  )
}

function PgnImport() {
  const [name, setName] = useState('')
  const [color, setColor] = useState<Color>('white')
  const [pgn, setPgn] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const moves = movesFromPgn(pgn)
      const added = await addLine({
        name: name.trim() || 'Vlastní varianta',
        color,
        moves,
        source: 'pgn',
      })
      setMessage(
        added
          ? { ok: true, text: 'Varianta přidána.' }
          : { ok: false, text: 'Tahle varianta už v repertoáru je.' },
      )
      if (added) {
        setPgn('')
        setName('')
      }
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'Neplatné PGN' })
    }
  }

  return (
    <form onSubmit={submit} className={card}>
      <h2 className="font-semibold">Přidat vlastní variantu z PGN</h2>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Název (např. Moje sicilská)"
          aria-label="Název varianty"
          className={input}
        />
        <select
          value={color}
          onChange={(e) => setColor(e.target.value as Color)}
          aria-label="Hraji za"
          className={`${input} sm:w-44`}
        >
          <option value="white">Hraji za bílé</option>
          <option value="black">Hraji za černé</option>
        </select>
      </div>
      <textarea
        value={pgn}
        onChange={(e) => setPgn(e.target.value)}
        rows={3}
        required
        placeholder="1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6"
        aria-label="PGN varianty"
        className={`${input} mt-3 font-mono`}
      />
      <div className="mt-3 flex items-center gap-3">
        <button type="submit" className={btnPrimary}>
          Přidat
        </button>
        {message && (
          <p
            role={message.ok ? 'status' : 'alert'}
            className={`text-sm ${message.ok ? 'text-lime-700' : 'text-red-600'}`}
          >
            {message.text}
          </p>
        )}
      </div>
    </form>
  )
}
