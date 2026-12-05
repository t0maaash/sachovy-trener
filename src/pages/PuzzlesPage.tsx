import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { PageHeader } from '../components/ui/PageHeader'
import { card } from '../components/ui/styles'
import { PuzzleDataGate } from '../features/puzzles/components/PuzzleDataGate'
import { getRating, getRushBest, mistakeIds, puzzleSummary } from '../features/puzzles/progress'
import { themeCounts } from '../features/puzzles/selection'
import { THEME_GROUPS, themeName } from '../features/puzzles/themes'

export function PuzzlesPage() {
  return (
    <>
      <PageHeader title="Puzzly" subtitle="Taktický trénink podle tvé úrovně" />
      <PuzzleDataGate>
        <PuzzleHub />
      </PuzzleDataGate>
    </>
  )
}

const tile =
  'rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-stone-800 dark:bg-stone-800/50'

function PuzzleHub() {
  const rating = useLiveQuery(getRating)
  const summary = useLiveQuery(puzzleSummary)
  const mistakes = useLiveQuery(mistakeIds)
  const rushBest = useLiveQuery(async () => [await getRushBest(3), await getRushBest(5)])
  const counts = useLiveQuery(() => themeCounts(THEME_GROUPS.flatMap((g) => g.themes)))

  const provisional = rating && rating.rd > 110

  return (
    <div className="flex flex-col gap-8">
      <section className={`${card} flex flex-wrap items-center gap-x-8 gap-y-2`}>
        <div>
          <p className="text-sm text-stone-500">Tvůj puzzle rating</p>
          <p className="text-3xl font-bold" data-testid="puzzle-rating">
            {rating ? Math.round(rating.rating) : '…'}
            {provisional && <span className="text-lg text-stone-400">?</span>}
          </p>
        </div>
        {summary && (
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Vyřešeno {summary.solved} z {summary.attempts} pokusů
            {summary.attempts > 0 &&
              ` (${Math.round((summary.solved / summary.attempts) * 100)} %)`}
          </p>
        )}
        {provisional && (
          <p className="w-full text-xs text-stone-500">
            Otazník znamená předběžný rating – po několika puzzlech se ustálí.
          </p>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/puzzly/trenink" className={tile}>
          <div className="text-2xl" aria-hidden>
            🎯
          </div>
          <h2 className="mt-1 font-semibold">Trénink</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Puzzly podle tvého ratingu, bez časového limitu.
          </p>
        </Link>
        <Link to="/puzzly/rush" className={tile}>
          <div className="text-2xl" aria-hidden>
            ⚡
          </div>
          <h2 className="mt-1 font-semibold">Rush</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Co nejvíc puzzlů za 3 nebo 5 minut, tři chyby a konec.
          </p>
          {rushBest && (rushBest[0] > 0 || rushBest[1] > 0) && (
            <p className="mt-1 text-xs text-stone-500">
              Rekord: {rushBest[0]} (3 min) · {rushBest[1]} (5 min)
            </p>
          )}
        </Link>
        <Link to="/puzzly/denni" className={tile}>
          <div className="text-2xl" aria-hidden>
            📅
          </div>
          <h2 className="mt-1 font-semibold">Denní puzzle</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">Každý den jeden nový.</p>
        </Link>
        <Link to="/puzzly/chyby" className={tile}>
          <div className="text-2xl" aria-hidden>
            🔁
          </div>
          <h2 className="mt-1 font-semibold">Opakování chyb</h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {mistakes === undefined
              ? 'Puzzly, které se ti nepovedly.'
              : mistakes.length === 0
                ? 'Zatím žádné chyby k opakování.'
                : `${mistakes.length} puzzlů k opakování.`}
          </p>
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Tematický trénink</h2>
        <div className="flex flex-col gap-5">
          {THEME_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="mb-2 text-sm font-medium text-stone-500">{group.title}</h3>
              <div className="flex flex-wrap gap-2">
                {group.themes
                  .filter((t) => !counts || counts[t] > 0)
                  .map((t) => (
                    <Link
                      key={t}
                      to={`/puzzly/trenink?tema=${t}`}
                      className="rounded-full border border-stone-300 px-3 py-1 text-sm hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
                    >
                      {themeName(t)}
                      {counts && <span className="ml-1 text-stone-400">{counts[t]}</span>}
                    </Link>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="text-xs text-stone-500">
        Puzzly pocházejí z databáze{' '}
        <a className="underline" href="https://database.lichess.org/#puzzles">
          Lichess
        </a>{' '}
        (CC0).
      </p>
    </div>
  )
}
