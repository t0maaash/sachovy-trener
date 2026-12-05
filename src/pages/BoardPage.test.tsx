import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { BoardPage } from './BoardPage'
import { MoveList } from '../components/board/MoveList'
import { loadPgn } from '../lib/chess/game'

function renderPage() {
  return render(
    <MemoryRouter>
      <BoardPage />
    </MemoryRouter>,
  )
}

describe('BoardPage', () => {
  it('zobrazí výchozí stav', () => {
    renderPage()
    expect(screen.getByTestId('status')).toHaveTextContent('Na tahu je bílý')
    expect(screen.getByText('Zatím žádné tahy.')).toBeInTheDocument()
  })

  it('načte PGN a umí procházet tahy', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByText('Načíst / exportovat pozici'))
    await user.type(
      screen.getByPlaceholderText('1. e4 e5 2. Nf3 Nc6 3. Bb5'),
      '1. f3 e5 2. g4 Qh4#',
    )
    await user.click(screen.getByText('Načíst PGN'))
    expect(screen.getByTestId('status')).toHaveTextContent('Mat!')
    await user.click(screen.getByTitle('Zpět'))
    expect(screen.getByTestId('status')).toHaveTextContent('Na tahu je černý')
    await user.click(screen.getByRole('button', { name: 'e5' }))
    expect(screen.getByTestId('status')).toHaveTextContent('Na tahu je bílý')
  })

  it('ukáže chybu u neplatného FEN', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(screen.getByText('Načíst / exportovat pozici'))
    await user.type(screen.getByPlaceholderText(/rnbqkbnr/), 'nesmysl')
    await user.click(screen.getByRole('button', { name: 'Načíst' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})

describe('MoveList', () => {
  it('správně čísluje, když začíná černý', () => {
    const g = loadPgn('[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/4P3/4K3 b - - 0 10"]\n\n10... Kd7 11. e4')
    render(
      <MoveList moves={g.moves} ply={g.ply} onSelect={() => {}} blackStarts firstMoveNumber={10} />,
    )
    expect(screen.getByText('10.')).toBeInTheDocument()
    expect(screen.getByText('11.')).toBeInTheDocument()
  })
})
