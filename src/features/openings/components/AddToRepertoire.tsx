import { useState } from 'react'
import { btn } from '../../../components/ui/styles'
import { addLine, type NewLine } from '../repertoire'

/** Tlačítko „Do repertoáru“ s krátkou zpětnou vazbou. */
export function AddToRepertoire({ line }: { line: NewLine }) {
  const [state, setState] = useState<'idle' | 'added' | 'exists' | 'error'>('idle')

  async function add() {
    try {
      setState((await addLine(line)) ? 'added' : 'exists')
    } catch {
      setState('error')
    }
  }

  const label = {
    idle: '+ Do repertoáru',
    added: '✓ Přidáno',
    exists: 'Už v repertoáru',
    error: 'Chyba při ukládání',
  }[state]

  return (
    <button className={btn} onClick={add} disabled={state === 'added' || state === 'exists'}>
      {label}
    </button>
  )
}
