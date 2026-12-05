import { useEffect, useState } from 'react'
import { Board } from '../../../components/board/Board'
import { btn, btnPrimary, card } from '../../../components/ui/styles'
import { playMoveSound, soundForSan } from '../../../lib/sound'
import { fenAt, moveSquares } from '../drill'
import type { TrainingLine } from '../types'

/** Výukový režim: procházení varianty tah po tahu s vysvětlením a šipkou dalšího tahu. */
export function LearnMode({ line, onDrill }: { line: TrainingLine; onDrill: () => void }) {
  const [index, setIndex] = useState(0)
  const total = line.moves.length
  const finished = index >= total

  function go(i: number, sound = false) {
    const next = Math.max(0, Math.min(total, i))
    if (sound && next > index) playMoveSound(soundForSan(line.moves[next - 1].san))
    setIndex(next)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(total, i + 1))
      else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1))
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  const last = index > 0 ? moveSquares(line, index - 1) : undefined
  const next = !finished ? moveSquares(line, index) : undefined
  const comment = index > 0 ? line.moves[index - 1].comment : undefined

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="flex flex-col items-center gap-3">
        <Board
          fen={fenAt(line, index)}
          orientation={line.color}
          lastMove={last}
          interactive={false}
          arrows={next ? [{ ...next, color: 'rgba(37, 99, 235, 0.75)' }] : []}
        />
        <div className="flex flex-wrap justify-center gap-2">
          <button className={btn} onClick={() => go(0)} disabled={index === 0} title="Na začátek">
            ⏮
          </button>
          <button className={btn} onClick={() => go(index - 1)} disabled={index === 0} title="Zpět">
            ◀
          </button>
          <button className={btnPrimary} onClick={() => go(index + 1, true)} disabled={finished}>
            Další tah ▶
          </button>
          <button className={btn} onClick={() => go(total)} disabled={finished} title="Na konec">
            ⏭
          </button>
        </div>
      </div>

      <section className="flex w-full max-w-md flex-col gap-4">
        <div className={card} aria-live="polite">
          {index === 0 ? (
            <p>
              Výchozí postavení. Modrá šipka ukazuje další tah – klikni na <b>Další tah</b> nebo
              použij šipku →.
            </p>
          ) : (
            <>
              <p className="font-mono font-semibold">
                {Math.ceil(index / 2)}.{index % 2 === 0 ? '..' : ''} {line.moves[index - 1].san}
              </p>
              <p className="mt-1">{comment ?? 'Bez komentáře.'}</p>
            </>
          )}
          {finished && (
            <div className="mt-4 rounded-lg bg-lime-100 p-3 dark:bg-lime-900/40">
              <p className="font-medium">Konec varianty! 🎉</p>
              <button className={`${btnPrimary} mt-2`} onClick={onDrill}>
                🎯 Teď si ji procvič
              </button>
            </div>
          )}
        </div>

        <ol className={`${card} flex flex-wrap gap-x-1 gap-y-1 font-mono text-sm`}>
          {line.moves.map((m, i) => (
            <li key={i}>
              <button
                onClick={() => go(i + 1)}
                className={`rounded px-1 ${
                  i === index - 1
                    ? 'bg-lime-700 text-white'
                    : 'hover:bg-stone-200 dark:hover:bg-stone-700'
                } ${m.comment ? 'underline decoration-dotted' : ''}`}
                title={m.comment}
              >
                {i % 2 === 0 ? `${i / 2 + 1}. ` : ''}
                {m.san}
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
