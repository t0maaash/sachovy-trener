import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './Layout'
import { HomePage } from '../pages/HomePage'
import { OpeningsPage } from '../pages/OpeningsPage'
import { PuzzlesPage } from '../pages/PuzzlesPage'
import { PuzzleSessionPage } from '../pages/PuzzleSessionPage'
import { PuzzleRushPage } from '../pages/PuzzleRushPage'
import { BoardPage } from '../pages/BoardPage'
import { CoursePage } from '../pages/CoursePage'
import { TrainerPage } from '../pages/TrainerPage'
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
          <Route path="zahajeni/kurz/:id" element={<CoursePage />} />
          <Route path="zahajeni/trenink" element={<TrainerPage />} />
          <Route path="puzzly" element={<PuzzlesPage />} />
          <Route path="puzzly/trenink" element={<PuzzleSessionPage mode="trenink" />} />
          <Route path="puzzly/denni" element={<PuzzleSessionPage mode="denni" />} />
          <Route path="puzzly/chyby" element={<PuzzleSessionPage mode="chyby" />} />
          <Route path="puzzly/rush" element={<PuzzleRushPage />} />
          <Route path="sachovnice" element={<BoardPage />} />
          <Route path="statistiky" element={<StatsPage />} />
          <Route path="nastaveni" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
