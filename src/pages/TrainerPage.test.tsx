import 'fake-indexeddb/auto'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { TrainerPage } from './TrainerPage'

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/zahajeni/trenink" element={<TrainerPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('TrainerPage', () => {
  it('výukový režim ukáže komentář po tahu', async () => {
    const user = userEvent.setup()
    renderAt('/zahajeni/trenink?src=kurz&id=italska&line=0&mode=learn')
    await user.click(await screen.findByRole('button', { name: /Další tah/ }))
    expect(screen.getByText(/Pěšec obsadí střed/)).toBeInTheDocument()
  })

  it('procvičování za bílé začíná tahem uživatele', async () => {
    renderAt('/zahajeni/trenink?src=kurz&id=italska&line=0&mode=drill')
    expect(await screen.findByTestId('drill-status')).toHaveTextContent('Tvůj tah')
  })

  it('procvičování za černé nejdřív zahraje soupeř', async () => {
    renderAt('/zahajeni/trenink?src=kurz&id=sicilska&line=0&mode=drill')
    expect(await screen.findByText('Soupeř přemýšlí…')).toBeInTheDocument()
    expect(await screen.findByText(/Tvůj tah/, {}, { timeout: 2000 })).toBeInTheDocument()
  })

  it('neznámá varianta', async () => {
    renderAt('/zahajeni/trenink?src=kurz&id=neexistuje')
    expect(await screen.findByText(/Varianta nenalezena/)).toBeInTheDocument()
  })
})
