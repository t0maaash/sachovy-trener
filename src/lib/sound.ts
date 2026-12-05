// Jednoduché zvuky tahů přes Web Audio API – žádné zvukové soubory nejsou potřeba.
let ctx: AudioContext | null = null

function tone(freq: number, durationMs: number, gain = 0.08) {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return
  ctx ??= new AudioContext()
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.value = freq
  g.gain.setValueAtTime(gain, ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000)
  osc.connect(g).connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + durationMs / 1000)
}

export type MoveSound = 'move' | 'capture' | 'check' | 'end'

export function playMoveSound(kind: MoveSound) {
  try {
    if (kind === 'move') tone(440, 90)
    else if (kind === 'capture') tone(300, 140, 0.12)
    else if (kind === 'check') tone(660, 160)
    else {
      tone(523, 150)
      setTimeout(() => tone(392, 300), 150)
    }
  } catch {
    // Zvuk není kritický – chyby ignorujeme.
  }
}

/** Zvuk podle SAN zápisu tahu. */
export function soundForSan(san: string): MoveSound {
  if (san.includes('#')) return 'end'
  if (san.includes('+')) return 'check'
  if (san.includes('x')) return 'capture'
  return 'move'
}
