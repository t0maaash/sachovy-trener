import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { CoursesTab } from '../features/openings/components/CoursesTab'
import { LibraryTab } from '../features/openings/components/LibraryTab'
import { RepertoireTab } from '../features/openings/components/RepertoireTab'

const TABS = [
  { id: 'kurzy', label: 'Kurzy' },
  { id: 'knihovna', label: 'Knihovna' },
  { id: 'repertoar', label: 'Můj repertoár' },
] as const

export function OpeningsPage() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'kurzy'

  return (
    <>
      <PageHeader
        title="Zahájení"
        subtitle="Nauč se zahájení, procvičuj je a sestav si repertoár"
      />
      <div
        role="tablist"
        className="mb-6 flex gap-1 border-b border-stone-200 dark:border-stone-800"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setParams({ tab: t.id })}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t.id
                ? 'border-lime-700 text-lime-800 dark:text-lime-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'knihovna' ? (
        <LibraryTab />
      ) : tab === 'repertoar' ? (
        <RepertoireTab />
      ) : (
        <CoursesTab />
      )}
    </>
  )
}
