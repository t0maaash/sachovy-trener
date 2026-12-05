import type { MoveRecord } from '../../lib/chess/game'

interface Props {
  moves: MoveRecord[]
  ply: number
  onSelect: (ply: number) => void
  /** Začíná-li pozice tahem černého (např. načtený FEN), první řádek má prázdné pole bílého. */
  blackStarts?: boolean
  /** Číslo prvního tahu z FEN */
  firstMoveNumber?: number
}

/** Seznam tahů po dvojicích (bílý, černý); kliknutím se přesuneš na danou pozici. */
export function MoveList({
  moves,
  ply,
  onSelect,
  blackStarts = false,
  firstMoveNumber = 1,
}: Props) {
  if (moves.length === 0) {
    return <p className="mt-3 text-sm text-stone-500">Zatím žádné tahy.</p>
  }
  const rows: { no: number; white?: number; black?: number }[] = []
  const offset = blackStarts ? 1 : 0
  for (let i = -offset; i < moves.length; i += 2) {
    rows.push({
      no: firstMoveNumber + (i + offset) / 2,
      white: i < 0 ? undefined : i,
      black: i + 1,
    })
  }

  const cell = (index: number | undefined) => {
    if (index === undefined || index >= moves.length) return <span />
    const active = ply === index + 1
    return (
      <button
        type="button"
        onClick={() => onSelect(index + 1)}
        aria-current={active ? 'step' : undefined}
        className={`rounded px-2 py-0.5 text-left font-mono text-sm ${
          active ? 'bg-lime-700 text-white' : 'hover:bg-stone-200 dark:hover:bg-stone-700'
        }`}
      >
        {moves[index].san}
      </button>
    )
  }

  return (
    <ol className="mt-3 grid max-h-72 grid-cols-[2.5rem_1fr_1fr] gap-y-0.5 overflow-y-auto">
      {rows.map((r) => (
        <li key={r.no} className="contents">
          <span className="py-0.5 text-sm text-stone-500">{r.no}.</span>
          {cell(r.white)}
          {cell(r.black)}
        </li>
      ))}
    </ol>
  )
}
