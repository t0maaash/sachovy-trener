import type { PromotionPiece } from '../../lib/chess/game'

const PIECES: { piece: PromotionPiece; label: string; white: string; black: string }[] = [
  { piece: 'q', label: 'Dáma', white: '♕', black: '♛' },
  { piece: 'r', label: 'Věž', white: '♖', black: '♜' },
  { piece: 'b', label: 'Střelec', white: '♗', black: '♝' },
  { piece: 'n', label: 'Jezdec', white: '♘', black: '♞' },
]

interface Props {
  color: 'white' | 'black'
  onPick: (piece: PromotionPiece) => void
  onCancel: () => void
}

export function PromotionPicker({ color, onPick, onCancel }: Props) {
  return (
    <div
      className="absolute inset-0 z-10 flex items-center justify-center rounded-md bg-black/50"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-label="Proměna pěšce"
        className="rounded-xl bg-white p-4 shadow-xl dark:bg-stone-800"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mb-3 text-center font-medium">Proměnit pěšce na:</p>
        <div className="flex gap-2">
          {PIECES.map((p) => (
            <button
              key={p.piece}
              type="button"
              title={p.label}
              aria-label={p.label}
              onClick={() => onPick(p.piece)}
              className="h-16 w-16 rounded-lg bg-stone-100 text-5xl leading-none hover:bg-lime-200 dark:bg-stone-700 dark:hover:bg-lime-800"
            >
              {color === 'white' ? p.white : p.black}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
