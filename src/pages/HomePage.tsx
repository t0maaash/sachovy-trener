import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'

const CARDS = [
  {
    to: '/zahajeni',
    icon: '📖',
    title: 'Zahájení',
    text: 'Nauč se repertoár zahájení a procvičuj ho s opakováním s rozestupy.',
  },
  {
    to: '/puzzly',
    icon: '🧩',
    title: 'Puzzly',
    text: 'Trénuj taktiku na puzzlech, které odpovídají tvé úrovni.',
  },
  {
    to: '/sachovnice',
    icon: '♟️',
    title: 'Šachovnice',
    text: 'Volná šachovnice: zahraj tahy, načti pozici z FEN nebo partii z PGN.',
  },
]

export function HomePage() {
  return (
    <>
      <PageHeader title="Vítej v Šachovém trenérovi" subtitle="Co budeš dnes trénovat?" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-stone-800 dark:bg-stone-800/50"
          >
            <div className="text-3xl" aria-hidden>
              {c.icon}
            </div>
            <h2 className="mt-2 text-lg font-semibold">{c.title}</h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{c.text}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
