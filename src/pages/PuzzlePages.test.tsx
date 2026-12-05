import 'fake-indexeddb/auto'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { db } from '../db/db'
import { PIN_MATE } from '../features/puzzles/testData'
import { PuzzlesPage } from './PuzzlesPage'
import { PuzzleSessionPage } from './PuzzleSessionPage'
import { PuzzleRushPage } from './PuzzleRushPage'

beforeAll(async () => {
  // Bez sítě: kontrola nové verze dat na pozadí selže a nic se nestane.
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')))
  await db.puzzles.bulkPut([PIN_MATE])
  await db.kv.put({ key: 'puzzlesVersion', value: 'test' })
})

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/puzzly" element={<PuzzlesPage />} />
        <Route path="/puzzly/trenink" element={<PuzzleSessionPage mode="trenink" />} />
        <Route path="/puzzly/rush" element={<PuzzleRushPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('stránky puzzlů', () => {
  it('rozcestník ukáže rating a témata', async () => {
    renderAt('/puzzly')
    await waitFor(() => expect(screen.getByTestId('puzzle-rating')).toHaveTextContent('1500'))
    expect(await screen.findByRole('link', { name: /Vazba/ })).toHaveAttribute(
      'href',
      '/puzzly/trenink?tema=pin',
    )
  })

  it('trénink zahraje tah soupeře a nápověda označí puzzle jako chybný', async () => {
    const user = userEvent.setup()
    renderAt('/puzzly/trenink')
    expect(
      await screen.findByText('Najdi nejlepší tah za bílé', {}, { timeout: 3000 }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Nápověda/ }))
    expect(await screen.findByTestId('rating-delta')).toHaveTextContent('-')
    expect(await db.attempts.count()).toBe(1)
  })

  it('Rush nabídne volbu času', async () => {
    renderAt('/puzzly/rush')
    expect(await screen.findByRole('button', { name: /3 minuty/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /5 minut/ })).toBeInTheDocument()
  })
})
