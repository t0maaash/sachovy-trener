import { useMemo, useState, type CSSProperties } from 'react'
import { Chessboard, type PieceDropHandlerArgs, type SquareHandlerArgs } from 'react-chessboard'
import type { Square } from 'chess.js'
import {
  checkedKingSquare,
  isPromotionMove,
  legalTargets,
  sideToMove,
  type PromotionPiece,
} from '../../lib/chess/game'
import { PromotionPicker } from './PromotionPicker'

export interface BoardProps {
  fen: string
  orientation?: 'white' | 'black'
  lastMove?: { from: string; to: string }
  /** Může uživatel táhnout? */
  interactive?: boolean
  /** Vrací true, pokud byl tah přijat. */
  onMove?: (from: Square, to: Square, promotion?: PromotionPiece) => boolean
  /** Šipky (např. nápověda dalšího tahu) */
  arrows?: { from: string; to: string; color?: string }[]
  /** Zvýrazněná pole (např. nápověda – figura, kterou táhnout) */
  highlights?: string[]
}

const LAST_MOVE: CSSProperties = { backgroundColor: 'rgba(205, 210, 106, 0.6)' }
const SELECTED: CSSProperties = { backgroundColor: 'rgba(20, 85, 30, 0.45)' }
const CHECK: CSSProperties = {
  backgroundImage: 'radial-gradient(circle, rgba(220,38,38,0.85) 25%, rgba(220,38,38,0) 75%)',
}
const HIGHLIGHT: CSSProperties = { boxShadow: 'inset 0 0 0 4px rgba(37, 99, 235, 0.85)' }
const TARGET: CSSProperties = {
  backgroundImage: 'radial-gradient(circle, rgba(20,85,30,0.5) 22%, transparent 24%)',
}
const TARGET_CAPTURE: CSSProperties = {
  backgroundImage: 'radial-gradient(circle, transparent 58%, rgba(20,85,30,0.5) 60%)',
}

export function Board({
  fen,
  orientation = 'white',
  lastMove,
  interactive = true,
  onMove,
  arrows = [],
  highlights = [],
}: BoardProps) {
  const [selected, setSelected] = useState<Square | null>(null)
  const [pending, setPending] = useState<{ from: Square; to: Square } | null>(null)
  // Výběr pole se vztahuje k určité pozici – po změně pozice ho zahodíme.
  const [selectionFen, setSelectionFen] = useState(fen)
  if (selectionFen !== fen) {
    setSelectionFen(fen)
    setSelected(null)
    setPending(null)
  }

  const turn = sideToMove(fen)
  const targets = useMemo(() => (selected ? legalTargets(fen, selected) : []), [fen, selected])
  const occupied = useMemo(() => occupiedSquares(fen), [fen])

  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {}
    if (lastMove) {
      styles[lastMove.from] = LAST_MOVE
      styles[lastMove.to] = LAST_MOVE
    }
    const king = checkedKingSquare(fen)
    if (king) styles[king] = { ...styles[king], ...CHECK }
    for (const h of highlights) styles[h] = { ...styles[h], ...HIGHLIGHT }
    if (selected) styles[selected] = SELECTED
    for (const t of targets) {
      styles[t] = { ...styles[t], ...(occupied.has(t) ? TARGET_CAPTURE : TARGET) }
    }
    return styles
  }, [fen, lastMove, selected, targets, occupied, highlights])

  function attempt(from: Square, to: Square): boolean {
    if (!onMove) return false
    if (isPromotionMove(fen, from, to)) {
      setPending({ from, to })
      return false
    }
    const ok = onMove(from, to)
    if (ok) setSelected(null)
    return ok
  }

  function ownPiece(pieceType: string | undefined) {
    return pieceType?.[0] === (turn === 'white' ? 'w' : 'b')
  }

  function handleSquareClick({ piece, square }: SquareHandlerArgs) {
    if (!interactive) return
    const sq = square as Square
    if (selected && targets.includes(sq)) {
      attempt(selected, sq)
      return
    }
    setSelected(piece && ownPiece(piece.pieceType) && sq !== selected ? sq : null)
  }

  function handleDrop({ sourceSquare, targetSquare }: PieceDropHandlerArgs) {
    if (!interactive || !targetSquare) return false
    return attempt(sourceSquare as Square, targetSquare as Square)
  }

  return (
    <div className="relative aspect-square w-[min(92vw,560px)] select-none">
      <Chessboard
        options={{
          position: fen,
          boardOrientation: orientation,
          squareStyles,
          allowDragging: interactive,
          canDragPiece: ({ piece }) => interactive && ownPiece(piece.pieceType),
          onPieceDrag: ({ square }) => setSelected(square as Square | null),
          onPieceDrop: handleDrop,
          onSquareClick: handleSquareClick,
          darkSquareStyle: { backgroundColor: '#769656' },
          lightSquareStyle: { backgroundColor: '#eeeed2' },
          boardStyle: { borderRadius: '6px', boxShadow: '0 4px 14px rgba(0,0,0,0.25)' },
          animationDurationInMs: 200,
          arrows: arrows.map((a) => ({
            startSquare: a.from,
            endSquare: a.to,
            color: a.color ?? 'rgba(21, 128, 61, 0.8)',
          })),
        }}
      />
      {pending && (
        <PromotionPicker
          color={turn}
          onPick={(p) => {
            const { from, to } = pending
            setPending(null)
            if (onMove?.(from, to, p)) setSelected(null)
          }}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  )
}

function occupiedSquares(fen: string): Set<string> {
  const result = new Set<string>()
  const rows = fen.split(' ')[0].split('/')
  rows.forEach((row, r) => {
    let file = 0
    for (const ch of row) {
      if (/\d/.test(ch)) file += Number(ch)
      else {
        result.add(`${'abcdefgh'[file]}${8 - r}`)
        file++
      }
    }
  })
  return result
}
