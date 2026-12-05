import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './Layout'
import { HomePage } from '../pages/HomePage'
import { OpeningsPage } from '../pages/OpeningsPage'
import { PuzzlesPage } from '../pages/PuzzlesPage'
import { BoardPage } from '../pages/BoardPage'
import { StatsPage } from '../pages/StatsPage'
import { SettingsPage } from '../pages/SettingsPage'

// HashRouter funguje na GitHub Pages bez úprav serveru (žádné 404 při obnovení stránky).
export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="zahajeni" element={<OpeningsPage />} />
          <Route path="puzzly" element={<PuzzlesPage />} />
          <Route path="sachovnice" element={<BoardPage />} />
          <Route path="statistiky" element={<StatsPage />} />
          <Route path="nastaveni" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
