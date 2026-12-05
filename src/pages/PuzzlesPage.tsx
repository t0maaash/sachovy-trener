import { ComingSoon } from '../components/ui/ComingSoon'
import { PageHeader } from '../components/ui/PageHeader'

export function PuzzlesPage() {
  return (
    <>
      <PageHeader title="Puzzly" subtitle="Taktický trénink podle tvé úrovně" />
      <ComingSoon
        phase="fáze 3"
        items={[
          'Databáze puzzlů z Lichess (CC0)',
          'Adaptivní obtížnost (Glicko-2)',
          'Tematický trénink, režim na čas, denní puzzle',
        ]}
      />
    </>
  )
}
