import { useEffect, useState } from 'react'
import { Board } from '../components/board/Board'
import { MoveList } from '../components/board/MoveList'
import { PageHeader } from '../components/ui/PageHeader'
import { sideToMove, type GameStatus } from '../lib/chess/game'
import { useChessGame } from '../lib/chess/useChessGame'

const STATUS_TEXT: Record<GameStatus, string> = {
  playing: '',
  check: 'Šach!',
  checkmate: 'Mat!',
  stalemate: 'Pat – remíza.',
  draw: 'Remíza.',
}

const btn =
  'rounded-lg bg-stone-200 px-3 py-2 text-sm font-medium hover:bg-stone-300 disabled:opacity-40 dark:bg-stone-800 dark:hover:bg-stone-700'

export function BoardPage() {
  const game = useChessGame()
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')
  const [fenInput, setFenInput] = useState('')
  const [pgnInput, setPgnInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  const { back, forward, toStart, toEnd } = game
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowLeft') back()
      else if (e.key === 'ArrowRight') forward()
      else if (e.key === 'ArrowUp' || e.key === 'Home') toStart()
      else if (e.key === 'ArrowDown' || e.key === 'End') toEnd()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [back, forward, toStart, toEnd])

  function tryLoad(kind: 'fen' | 'pgn') {
    try {
      if (kind === 'fen') game.loadFen(fenInput)
      else game.loadPgn(pgnInput)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Nepodařilo se načíst')
    }
  }

  async function copy(label: string, text: string) {
    await navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(null), 1500)
  }

  const turn = sideToMove(game.fen) === 'white' ? 'Na tahu je bílý' : 'Na tahu je černý'
  const { ply, moves } = game.state

  return (
    <>
      <PageHeader
        title="Šachovnice"
        subtitle="Táhni figury myší nebo klikáním. Šipkami ← → procházíš tahy."
      />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex flex-col items-center gap-3">
          <Board
            fen={game.fen}
            orientation={orientation}
            lastMove={game.lastMove}
            onMove={game.move}
          />
          <div className="flex flex-wrap justify-center gap-2" aria-label="Ovládání tahů">
            <button className={btn} onClick={game.toStart} disabled={ply === 0} title="Na začátek">
              ⏮
            </button>
            <button className={btn} onClick={game.back} disabled={ply === 0} title="Zpět">
              ◀
            </button>
            <button
              className={btn}
              onClick={game.forward}
              disabled={ply === moves.length}
              title="Vpřed"
            >
              ▶
            </button>
            <button
              className={btn}
              onClick={game.toEnd}
              disabled={ply === moves.length}
              title="Na konec"
            >
              ⏭
            </button>
            <button
              className={btn}
              onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
            >
              Otočit
            </button>
            <button className={btn} onClick={() => game.reset()}>
              Nová partie
            </button>
          </div>
        </div>

        <section className="flex w-full max-w-md flex-col gap-4">
          <div className="rounded-xl bg-white p-4 shadow-sm dark:bg-stone-800/50">
            <p className="font-medium" data-testid="status">
              {STATUS_TEXT[game.status] || turn}
              {game.status === 'check' && ` ${turn.toLowerCase()}.`}
            </p>
            <MoveList
              moves={moves}
              ply={ply}
              onSelect={game.goTo}
              blackStarts={sideToMove(game.state.startFen) === 'black'}
              firstMoveNumber={Number(game.state.startFen.split(' ')[5]) || 1}
            />
          </div>

          <details className="rounded-xl bg-white p-4 shadow-sm dark:bg-stone-800/50">
            <summary className="cursor-pointer font-medium">Načíst / exportovat pozici</summary>
            <div className="mt-3 flex flex-col gap-3">
              <label className="text-sm">
                FEN
                <div className="mt-1 flex gap-2">
                  <input
                    value={fenInput}
                    onChange={(e) => setFenInput(e.target.value)}
                    placeholder="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
                    className="w-full rounded-md border border-stone-300 bg-transparent px-2 py-1 font-mono text-xs dark:border-stone-700"
                  />
                  <button className={btn} onClick={() => tryLoad('fen')}>
                    Načíst
                  </button>
                </div>
              </label>
              <label className="text-sm">
                PGN
                <textarea
                  value={pgnInput}
                  onChange={(e) => setPgnInput(e.target.value)}
                  rows={4}
                  placeholder="1. e4 e5 2. Nf3 Nc6 3. Bb5"
                  className="mt-1 w-full rounded-md border border-stone-300 bg-transparent px-2 py-1 font-mono text-xs dark:border-stone-700"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button className={btn} onClick={() => tryLoad('pgn')}>
                  Načíst PGN
                </button>
                <button className={btn} onClick={() => copy('FEN', game.fen)}>
                  Kopírovat FEN
                </button>
                <button className={btn} onClick={() => copy('PGN', game.pgn)}>
                  Kopírovat PGN
                </button>
              </div>
              {error && (
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
              )}
              {copied && <p className="text-sm text-lime-700">{copied} zkopírováno.</p>}
            </div>
          </details>
        </section>
      </div>
    </>
  )
}
