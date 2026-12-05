// Výběr puzzlů z Lichess puzzle database (CC0) do public/puzzles/*.json.
// Použití:  node scripts/build-puzzles.mjs              (streamuje lichess_db_puzzle.csv.zst z webu)
//           node scripts/build-puzzles.mjs <soubor>     (lokální .csv nebo .csv.zst)
//
// Soubor je seřazený podle ID puzzlu (prakticky náhodně), takže stačí číst od začátku,
// dokud se nenaplní všechny ratingové koše – celý soubor (~300 MB) stahovat nemusíme.
import { createReadStream } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { Decompress } from 'fzstd'
import { Chess } from 'chess.js'

const SOURCE = 'https://database.lichess.org/lichess_db_puzzle.csv.zst'
const OUT_DIR = new URL('../public/puzzles/', import.meta.url)

const MIN_RATING = 400
const MAX_RATING = 2900
const BUCKET = 100
const PER_BUCKET = 600
const MAX_ROWS = 3_000_000
const MIN_POPULARITY = 80
const MIN_PLAYS = 300
const MAX_DEVIATION = 90
/** Hranice balíků podle ratingu (dolní mez včetně) */
const PACKS = [0, 1000, 1400, 1800, 2200]

const buckets = new Map()
let rows = 0
let full = 0
let reported = 0
const totalBuckets = (MAX_RATING - MIN_RATING) / BUCKET

function bucketOf(rating) {
  if (rating < MIN_RATING || rating >= MAX_RATING) return null
  return Math.floor((rating - MIN_RATING) / BUCKET)
}

/** Ověří, že všechny tahy řešení jsou legální (ochrana před poškozenými řádky). */
function valid(fen, moves) {
  try {
    const chess = new Chess(fen)
    for (const uci of moves) {
      chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
    }
    return true
  } catch {
    return false
  }
}

function handleLine(line) {
  if (!line || line.startsWith('PuzzleId')) return
  rows++
  const [id, fen, moves, rating, deviation, popularity, plays, themes] = line.split(',')
  const r = Number(rating)
  const b = bucketOf(r)
  if (b === null) return
  if (Number(popularity) < MIN_POPULARITY || Number(plays) < MIN_PLAYS) return
  if (Number(deviation) > MAX_DEVIATION) return
  const list = buckets.get(b) ?? []
  if (list.length >= PER_BUCKET) return
  const uci = moves.split(' ')
  if (uci.length < 2 || !valid(fen, uci)) return
  list.push([id, fen, moves, r, themes])
  buckets.set(b, list)
  if (list.length === PER_BUCKET) full++
}

function done() {
  return full === totalBuckets || rows >= MAX_ROWS
}

async function* source() {
  const file = process.argv[2]
  if (file) {
    for await (const chunk of createReadStream(file)) yield { chunk, zst: file.endsWith('.zst') }
    return
  }
  const res = await fetch(SOURCE)
  if (!res.ok || !res.body) throw new Error(`Stažení selhalo: ${res.status}`)
  for await (const chunk of res.body) yield { chunk, zst: true }
}

let rest = ''
const decoder = new TextDecoder()
function feedText(text) {
  const lines = (rest + text).split('\n')
  rest = lines.pop() ?? ''
  for (const l of lines) {
    handleLine(l.trimEnd())
    if (done()) return
  }
}

const zstd = new Decompress((data) => feedText(decoder.decode(data, { stream: true })))

for await (const { chunk, zst } of source()) {
  if (zst) zstd.push(new Uint8Array(chunk))
  else feedText(decoder.decode(chunk, { stream: true }))
  if (done()) break
  if (rows - reported >= 250_000) {
    reported = rows
    console.log(`  přečteno ${rows} řádků, plné koše ${full}/${totalBuckets}`)
  }
}
if (!done() && rest) handleLine(rest)

const all = [...buckets.values()].flat().sort((a, b) => a[3] - b[3])
await rm(OUT_DIR, { recursive: true, force: true })
await mkdir(OUT_DIR, { recursive: true })

const packs = []
for (let i = 0; i < PACKS.length; i++) {
  const lo = PACKS[i]
  const hi = PACKS[i + 1] ?? Infinity
  const items = all.filter((p) => p[3] >= lo && p[3] < hi)
  if (!items.length) continue
  const file = `pack-${i + 1}.json`
  await writeFile(new URL(file, OUT_DIR), JSON.stringify(items))
  packs.push({ file, count: items.length, minRating: items[0][3], maxRating: items.at(-1)[3] })
}

const version = new Date().toISOString().slice(0, 10)
const manifest = { version, count: all.length, packs }
await writeFile(new URL('index.json', OUT_DIR), JSON.stringify(manifest, null, 2) + '\n')
console.log(`Uloženo ${all.length} puzzlů v ${packs.length} balících (přečteno ${rows} řádků).`)
for (const [b, list] of [...buckets].sort((x, y) => x[0] - y[0])) {
  if (list.length < PER_BUCKET) {
    console.log(`  koš ${MIN_RATING + b * BUCKET}: jen ${list.length}`)
  }
}
