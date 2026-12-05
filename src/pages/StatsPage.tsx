import { ComingSoon } from '../components/ui/ComingSoon'
import { PageHeader } from '../components/ui/PageHeader'

export function StatsPage() {
  return (
    <>
      <PageHeader title="Statistiky" />
      <ComingSoon
        phase="fáze 4"
        items={['Rating puzzlů v čase', 'Úspěšnost podle témat', 'Denní série']}
      />
    </>
  )
}
