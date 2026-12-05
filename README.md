# Šachový trenér

Webová aplikace (PWA) pro učení **šachových zahájení** a trénink **šachových puzzlů**.

- 📖 Zahájení: knihovna, výukový režim s vysvětlením, drill a opakování s rozestupy
- 🧩 Puzzly: adaptivní obtížnost (Glicko‑2), tematický trénink, režim na čas, denní puzzle
- 📊 Statistiky, denní série, offline režim

Podrobný plán vývoje najdeš v [PLAN.md](PLAN.md).

**Stav:** hotové fáze 0–3: kostra aplikace, šachovnice, modul zahájení (12 kurzů s komentáři, knihovna 3 865 variant, výuka, procvičování, vlastní repertoár) a puzzly (~14 600 puzzlů, rating Glicko‑2, témata, Rush, denní puzzle, opakování chyb).

## Spuštění

Potřebuješ [Node.js](https://nodejs.org/) 20 nebo novější (doporučeno 22 LTS).

```bash
npm install
npm run dev       # vývojový server na http://localhost:5173/sachovy-trener/
npm test          # testy (Vitest)
npm run lint      # ESLint
npm run build     # produkční build do složky dist/
npm run data:openings  # znovu stáhne databázi zahájení z Lichess
npm run data:puzzles   # znovu vybere puzzly z Lichess puzzle database
```

## Nasazení

Každý push do větve `main` spustí GitHub Actions: lint, testy, build a nasazení na GitHub Pages.
V nastavení repozitáře je potřeba jednou zapnout **Settings → Pages → Source: GitHub Actions**.

## Data

Databáze zahájení pochází z [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0),
puzzly z [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0).

## Technologie

React 19 · TypeScript · Vite · Tailwind CSS 4 · chess.js · react-chessboard · React Router · Dexie (IndexedDB) · Vitest
