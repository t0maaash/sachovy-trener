import { Link } from 'react-router-dom'
import { card } from '../../../components/ui/styles'
import { COURSES } from '../courses'
import type { Color } from '../types'

const GROUPS: { color: Color; title: string }[] = [
  { color: 'white', title: 'Za bílé' },
  { color: 'black', title: 'Za černé' },
]

export function CoursesTab() {
  return (
    <div className="flex flex-col gap-8">
      {GROUPS.map((g) => (
        <section key={g.color}>
          <h2 className="mb-3 text-lg font-semibold">
            <span aria-hidden>{g.color === 'white' ? '♔' : '♚'}</span> {g.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COURSES.filter((c) => c.color === g.color).map((c) => (
              <Link
                key={c.id}
                to={`/zahajeni/kurz/${c.id}`}
                className={`${card} transition hover:shadow-md`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{c.name}</h3>
                  <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600 dark:bg-stone-700 dark:text-stone-300">
                    {c.level}
                  </span>
                </div>
                <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{c.description}</p>
                <p className="mt-3 text-xs text-stone-500">
                  {c.lines.length}{' '}
                  {c.lines.length === 1 ? 'varianta' : c.lines.length < 5 ? 'varianty' : 'variant'}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
