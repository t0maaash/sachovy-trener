import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { input } from '../../../components/ui/styles'
import { ECO_GROUPS, filterOpenings, formatMoves, loadOpenings, type Opening } from '../library'
import { trainerLink } from '../trainerLink'

const PAGE = 50

export function LibraryTab() {
  const [openings, setOpenings] = useState<Opening[] | null>(null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [ecoGroup, setEcoGroup] = useState('')
  const [limit, setLimit] = useState(PAGE)

  useEffect(() => {
    loadOpenings().then(setOpenings, () => setError(true))
  }, [])

  const results = useMemo(
    () => (openings ? filterOpenings(openings, { query, ecoGroup: ecoGroup || undefined }) : []),
    [openings, query, ecoGroup],
  )

  if (error) return <p role="alert">Databázi zahájení se nepodařilo načíst.</p>
  if (!openings) return <p className="text-stone-500">Načítám databázi zahájení…</p>

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setLimit(PAGE)
          }}
          placeholder="Hledat název, ECO kód nebo tahy (např. sicilská najdorf, B90, Nf3 d6)"
          aria-label="Hledat zahájení"
          className={input}
        />
        <select
          value={ecoGroup}
          onChange={(e) => {
            setEcoGroup(e.target.value)
            setLimit(PAGE)
          }}
          aria-label="Skupina ECO"
          className={`${input} sm:w-72`}
        >
          <option value="">Všechny skupiny ECO</option>
          {ECO_GROUPS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-2 text-sm text-stone-500">
        Nalezeno {results.length} z {openings.length} variant · data: Lichess (CC0)
      </p>
      <ul className="divide-y divide-stone-200 dark:divide-stone-800">
        {results.slice(0, limit).map((o, i) => (
          <li key={`${i}-${o.eco}-${o.moves.join(' ')}`}>
            <Link
              to={trainerLink.library(o.nameCs, o.moves, 'white', 'learn')}
              className="flex gap-3 px-2 py-2 hover:bg-stone-200/60 dark:hover:bg-stone-800"
            >
              <span className="w-10 shrink-0 font-mono text-sm text-stone-500">{o.eco}</span>
              <span className="min-w-0">
                <span className="block font-medium">{o.nameCs}</span>
                <span className="block truncate font-mono text-xs text-stone-500">
                  {formatMoves(o.moves)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {results.length > limit && (
        <button
          className="mt-3 text-sm text-lime-700 hover:underline"
          onClick={() => setLimit((l) => l + PAGE)}
        >
          Zobrazit dalších {Math.min(PAGE, results.length - limit)}
        </button>
      )}
    </div>
  )
}
