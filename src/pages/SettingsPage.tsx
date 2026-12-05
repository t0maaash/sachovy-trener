import { ComingSoon } from '../components/ui/ComingSoon'
import { PageHeader } from '../components/ui/PageHeader'

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Nastavení" />
      <ComingSoon
        phase="fáze 5"
        items={['Vzhled šachovnice a figur', 'Světlý / tmavý režim', 'Jazyk CZ / EN', 'Zvuky']}
      />
    </>
  )
}
