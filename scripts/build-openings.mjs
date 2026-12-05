// Převod databáze zahájení lichess-org/chess-openings (CC0) do src/data/openings.json.
// Použití:  node scripts/build-openings.mjs            (stáhne TSV z GitHubu)
//           node scripts/build-openings.mjs <složka>   (načte a.tsv … e.tsv ze složky)
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Chess } from 'chess.js'

const SOURCE = 'https://raw.githubusercontent.com/lichess-org/chess-openings/master'
const FILES = ['a', 'b', 'c', 'd', 'e']
const OUT = new URL('../src/data/openings.json', import.meta.url)

async function load(file) {
  const dir = process.argv[2]
  if (dir) return readFile(join(dir, `${file}.tsv`), 'utf8')
  const res = await fetch(`${SOURCE}/${file}.tsv`)
  if (!res.ok) throw new Error(`Stažení ${file}.tsv selhalo: ${res.status}`)
  return res.text()
}

const openings = []
for (const file of FILES) {
  const lines = (await load(file)).trim().split(/\r?\n/).slice(1)
  for (const line of lines) {
    const [eco, name, pgn] = line.split('\t')
    const chess = new Chess()
    chess.loadPgn(pgn) // vyhodí chybu při nelegálním tahu
    openings.push({ eco, name, moves: chess.history().join(' ') })
  }
}

await writeFile(OUT, JSON.stringify(openings) + '\n')
console.log(`Uloženo ${openings.length} zahájení do ${OUT.pathname}`)
