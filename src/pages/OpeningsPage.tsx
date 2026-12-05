import { ComingSoon } from '../components/ui/ComingSoon'
import { PageHeader } from '../components/ui/PageHeader'

export function OpeningsPage() {
  return (
    <>
      <PageHeader title="Zahájení" subtitle="Knihovna, výuka a procvičování zahájení" />
      <ComingSoon
        phase="fáze 2"
        items={[
          'Knihovna zahájení podle ECO kódů',
          'Výukový režim s vysvětlením tahů',
          'Procvičování (drill) a vlastní repertoár',
        ]}
      />
    </>
  )
}
