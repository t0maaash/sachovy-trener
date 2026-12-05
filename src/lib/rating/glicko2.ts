// Glicko-2 (Mark Glickman, http://www.glicko.net/glicko/glicko2.pdf) pro jednu partii.
// Puzzle se chová jako soupeř: výhra = vyřešený puzzle, prohra = chyba.

export interface Glicko {
  rating: number
  /** Odchylka ratingu (nejistota) */
  rd: number
  /** Volatilita */
  vol: number
}

export const DEFAULT_GLICKO: Glicko = { rating: 1500, rd: 350, vol: 0.06 }

const SCALE = 173.7178
const TAU = 0.75
const EPSILON = 1e-6
const MIN_RD = 45
const MAX_RD = 350
const MIN_RATING = 400
const MAX_RATING = 3200

/**
 * Nový rating hráče po jedné partii.
 * @param score 1 = výhra, 0 = prohra, 0.5 = remíza
 */
export function updateGlicko(
  player: Glicko,
  opponent: { rating: number; rd: number },
  score: 0 | 0.5 | 1,
): Glicko {
  const mu = (player.rating - 1500) / SCALE
  const phi = player.rd / SCALE
  const muJ = (opponent.rating - 1500) / SCALE
  const phiJ = opponent.rd / SCALE

  const g = 1 / Math.sqrt(1 + (3 * phiJ * phiJ) / (Math.PI * Math.PI))
  const e = 1 / (1 + Math.exp(-g * (mu - muJ)))
  const v = 1 / (g * g * e * (1 - e))
  const delta = v * g * (score - e)

  // Nová volatilita (iterační postup „Illinois“ ze specifikace)
  const a = Math.log(player.vol * player.vol)
  const f = (x: number) => {
    const ex = Math.exp(x)
    const d = phi * phi + v + ex
    return (ex * (delta * delta - d)) / (2 * d * d) - (x - a) / (TAU * TAU)
  }
  let A = a
  let B: number
  if (delta * delta > phi * phi + v) {
    B = Math.log(delta * delta - phi * phi - v)
  } else {
    let k = 1
    while (f(a - k * TAU) < 0) k++
    B = a - k * TAU
  }
  let fA = f(A)
  let fB = f(B)
  for (let i = 0; i < 100 && Math.abs(B - A) > EPSILON; i++) {
    const C = A + ((A - B) * fA) / (fB - fA)
    const fC = f(C)
    if (fC * fB <= 0) {
      A = B
      fA = fB
    } else {
      fA /= 2
    }
    B = C
    fB = fC
  }
  const vol = Math.exp(A / 2)

  const phiStar = Math.sqrt(phi * phi + vol * vol)
  const phiNew = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v)
  const muNew = mu + phiNew * phiNew * g * (score - e)

  return {
    rating: clamp(muNew * SCALE + 1500, MIN_RATING, MAX_RATING),
    rd: clamp(phiNew * SCALE, MIN_RD, MAX_RD),
    vol,
  }
}

/** Očekávaná pravděpodobnost výhry hráče proti soupeři */
export function expectedScore(player: Glicko, opponent: { rating: number; rd: number }) {
  const phiJ = opponent.rd / SCALE
  const g = 1 / Math.sqrt(1 + (3 * phiJ * phiJ) / (Math.PI * Math.PI))
  return 1 / (1 + Math.exp((-g * (player.rating - opponent.rating)) / SCALE))
}

function clamp(x: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, x))
}
