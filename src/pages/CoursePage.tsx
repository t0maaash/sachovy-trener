import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { btn, btnPrimary, card } from '../components/ui/styles'
import { AddToRepertoire } from '../features/openings/components/AddToRepertoire'
import { getCourse } from '../features/openings/courses'
import { formatMoves } from '../features/openings/library'
import { trainerLink } from '../features/openings/trainerLink'

export function CoursePage() {
  const { id = '' } = useParams()
  const course = getCourse(id)

  if (!course) {
    return (
      <p>
        Kurz nenalezen.{' '}
        <Link to="/zahajeni" className="underline">
          Zpět na zahájení
        </Link>
      </p>
    )
  }

  return (
    <>
      <Link to="/zahajeni" className="text-sm text-stone-500 hover:underline">
        ← Zahájení
      </Link>
      <PageHeader
        title={course.name}
        subtitle={`${course.color === 'white' ? 'Za bílé' : 'Za černé'} · ${course.level}`}
      />
      <p className="mb-6 max-w-2xl">{course.description}</p>
      <div className="flex flex-col gap-4">
        {course.lines.map((line, i) => (
          <article key={line.name} className={card}>
            <h2 className="font-semibold">{line.name}</h2>
            <p className="mt-1 font-mono text-sm text-stone-600 dark:text-stone-400">
              {formatMoves(line.moves.map((m) => m.san))}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link className={btnPrimary} to={trainerLink.course(course.id, i, 'learn')}>
                📖 Učit se
              </Link>
              <Link className={btn} to={trainerLink.course(course.id, i, 'drill')}>
                🎯 Procvičit
              </Link>
              <AddToRepertoire
                line={{
                  name: `${course.name}: ${line.name}`,
                  color: line.color,
                  moves: line.moves.map((m) => m.san),
                  source: 'kurz',
                }}
              />
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
