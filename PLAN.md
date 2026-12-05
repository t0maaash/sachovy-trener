# Šachový trenér – plán vývoje

Webová aplikace (instalovatelná jako PWA na mobil i PC), která učí **šachová zahájení** a trénuje **taktické puzzly**. Funguje offline, pokrok si pamatuje a chytře opakuje to, co uživateli nejde.

---

## 1. Cíle

| Cíl                                 | Jak poznáme, že je splněn                                |
| ----------------------------------- | -------------------------------------------------------- |
| Naučit uživatele repertoár zahájení | Uživatel zahraje naučenou variantu z paměti bez chyby    |
| Zlepšit taktické vidění             | Rostoucí „puzzle rating“ a úspěšnost                     |
| Udržet motivaci                     | Denní série (streak), denní cíl, přehledné statistiky    |
| Jednoduchost                        | Žádná registrace nutná, vše funguje lokálně v prohlížeči |

**Mimo rozsah první verze:** hra proti lidem online, turnaje, chat.

---

## 2. Funkce

### 2.1 Modul Zahájení

- **Knihovna zahájení** – strom zahájení (ECO kódy A00–E99) s názvy v češtině i angličtině, filtr podle barvy (bílý / černý) a úrovně.
- **Výukový režim** – aplikace přehrává tahy varianty a u klíčových tahů ukazuje krátké vysvětlení („proč tento tah“: kontrola centra, vývin, typický plán).
- **Procvičovací režim (drill)** – uživatel hraje za svou barvu, soupeřovy tahy hraje aplikace. Při chybě ukáže správný tah a variantu zařadí k opakování.
- **Vlastní repertoár** – uživatel si vybere varianty, které chce hrát, případně importuje vlastní PGN.
- **Opakování s rozestupy (spaced repetition)** – každá pozice v repertoáru má vlastní kartičku (algoritmus FSRS / SM‑2); aplikace denně nabídne pozice k zopakování.
- **Průzkumník** – volné tahání figur ve stromu zahájení se statistikou, jak často se varianta hraje.

### 2.2 Modul Puzzly

- **Databáze puzzlů** – Lichess puzzle database (licence CC0, ~4 mil. pozic s ratingem a tématy). Do aplikace se přibalí vybraná podmnožina (např. 50–100 tis.), zbytek lze stahovat po balících.
- **Adaptivní obtížnost** – uživatel má vlastní rating (Glicko‑2), dostává puzzly odpovídající jeho úrovni.
- **Tematický trénink** – vidlička, vazba, odtažný šach, mat na poslední řadě, oběť dámy, koncovky…
- **Režimy:**
  - _Klasický_ – bez časového limitu, s nápovědou.
  - _Na čas (Rush)_ – co nejvíc puzzlů za 3 / 5 minut.
  - _Denní puzzle_ – jeden vybraný puzzle denně.
  - _Opakování chyb_ – puzzly, které uživatel pokazil, se vracejí.
- **Nápověda a rozbor** – zvýraznění figury, kterou táhnout; po vyřešení možnost prohlédnout variantu a pozici s analýzou motoru.

### 2.3 Společné

- **Šachovnice** – tahání i klikání, animace, zvýraznění posledního tahu a legálních tahů, otočení desky, zvuky.
- **Analýza motorem** – Stockfish (WebAssembly) běžící v prohlížeči ve Web Workeru.
- **Profil a statistiky** – rating puzzlů v čase, úspěšnost podle témat, naučené varianty, denní série.
- **Nastavení** – vzhled desky a figur, světlý/tmavý režim, jazyk (CZ/EN), zvuky.
- **Offline režim** – PWA se service workerem; data v IndexedDB.

---

## 3. Technologie

| Oblast         | Volba                                      | Proč                                  |
| -------------- | ------------------------------------------ | ------------------------------------- |
| Frontend       | **React + TypeScript + Vite**              | Rychlý vývoj, typová bezpečnost       |
| Styl           | Tailwind CSS                               | Rychlé responzivní UI                 |
| Pravidla šachu | **chess.js**                               | Validace tahů, FEN/PGN, detekce matu  |
| Šachovnice     | **react-chessboard** (MIT)                 | Hotová komponenta s drag & drop       |
| Motor          | **stockfish.wasm** ve Web Workeru          | Analýza offline v prohlížeči          |
| Úložiště       | **IndexedDB přes Dexie.js**                | Velká data (puzzly, kartičky) lokálně |
| Stav aplikace  | Zustand                                    | Jednoduchý globální stav              |
| Opakování      | **ts-fsrs**                                | Moderní algoritmus spaced repetition  |
| Rating         | Glicko‑2 (vlastní implementace)            | Stejný princip jako Lichess           |
| PWA            | vite-plugin-pwa                            | Instalace a offline režim             |
| Testy          | Vitest + Testing Library, Playwright (E2E) | Unit i end‑to‑end testy               |
| CI/CD          | GitHub Actions → GitHub Pages              | Automatický build a nasazení zdarma   |

**Volitelný backend (fáze 6):** Supabase (autentizace + Postgres) pro synchronizaci pokroku mezi zařízeními.

**Zdroje dat:**

- Zahájení: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0) – názvy, ECO kódy, tahy.
- Puzzly: [database.lichess.org](https://database.lichess.org/#puzzles) (CC0) – CSV s FEN, řešením, ratingem a tématy.

> ⚠️ Licence: Stockfish je GPLv3. Pokud bude aplikace distribuovat Stockfish, je nejjednodušší dát celý projekt pod GPLv3 (nebo motor načítat jako samostatný soubor a dodržet podmínky GPL).

---

## 4. Architektura

```
src/
├── app/                 # routing, layout, providery
├── components/
│   ├── board/           # Chessboard wrapper, zvýraznění, šipky
│   └── ui/              # tlačítka, karty, modály
├── features/
│   ├── openings/        # knihovna, výuka, drill, repertoár
│   ├── puzzles/         # řešení, režimy, výběr podle ratingu
│   ├── stats/           # grafy, historie
│   └── settings/
├── engine/              # Stockfish worker + API (analyze(fen, depth))
├── lib/
│   ├── chess/           # pomocné funkce nad chess.js
│   ├── srs/             # FSRS plánovač kartiček
│   └── rating/          # Glicko‑2
├── db/                  # Dexie schéma, migrace, import dat
└── data/                # přibalené JSON/CSV (zahájení, startovní balík puzzlů)
scripts/
├── build-openings.ts    # převod TSV z lichess → strom zahájení (JSON)
└── build-puzzles.ts     # filtrace a rozdělení puzzle CSV do balíků
```

### Datový model (IndexedDB)

```ts
Opening      { id, eco, name, nameCs, pgn, fenList[], color, level }
RepertoireLine { id, openingId, moves[], color, addedAt }
Card         { id, lineId, fen, expectedMove, fsrs: {due, stability, difficulty, reps, lapses} }
Puzzle       { id, fen, moves[], rating, themes[], popularity }
PuzzleAttempt{ id, puzzleId, solved, timeMs, ratingBefore, ratingAfter, at }
Profile      { puzzleRating, ratingDeviation, volatility, streak, lastActiveDay, settings }
```

### Klíčové toky

1. **Drill zahájení:** vyber kartičky s `due <= dnes` → nastav pozici → uživatel táhne → porovnání s `expectedMove` → FSRS ohodnocení (Again / Good) → další kartička.
2. **Puzzle:** vyber puzzle s ratingem ≈ rating uživatele ± 100 (a nevyřešený) → aplikace zahraje první tah soupeře → uživatel hledá řešení → Glicko‑2 aktualizace → uložení pokusu.

---

## 5. Fáze vývoje

### Fáze 0 – Příprava (1–2 dny)

- [x] Inicializace projektu (Vite + React + TS), ESLint, Prettier, Tailwind
- [x] GitHub Actions: lint + testy + build, nasazení na GitHub Pages
- [x] Základní layout a navigace (Domů / Zahájení / Puzzly / Statistiky / Nastavení)

### Fáze 1 – Šachovnice a pravidla (3–4 dny)

- [x] Komponenta `Board` nad react-chessboard + chess.js
- [x] Legální tahy, proměna pěšce, zvýraznění, otočení desky, zvuky
- [x] Načtení pozice z FEN / PGN, procházení tahů vpřed/vzad
- [x] Unit testy logiky

### Fáze 2 – Zahájení (1–2 týdny)

- [x] Skript `scripts/build-openings.mjs` – import dat z lichess-org/chess-openings
- [x] Knihovna zahájení s vyhledáváním a filtry
- [x] Výukový režim s komentáři (zatím 12 kurzů, cíl ~20 nejčastějších zahájení: Italská, Španělská, Sicilská, Francouzská, Caro‑Kann, Dámský gambit, Londýnský systém, Královská indická…)
- [x] Drill režim
- [x] Vlastní repertoár + import PGN

### Fáze 3 – Puzzly (1–2 týdny)

- [x] Skript `scripts/build-puzzles.mjs` – streamované stažení, filtrace (popularita, počet her), ~14 600 puzzlů v 5 balících podle ratingu
- [x] Import do IndexedDB při prvním spuštění (s progress barem)
- [x] Řešení puzzlu (tah soupeře → tahy uživatele → kontrola, uznání alternativního matu, nápověda, ukázka řešení)
- [x] Glicko‑2 rating, výběr puzzlu podle ratingu
- [x] Tematický trénink, režim Rush, denní puzzle, opakování chyb (zatím podle posledního pokusu, FSRS ve fázi 4)

### Fáze 4 – Opakování a pokrok (1 týden)

- [ ] FSRS plánovač pro zahájení i chybné puzzly
- [ ] Domovská obrazovka „Dnes“: X kartiček k opakování, Y puzzlů do denního cíle
- [ ] Statistiky a grafy (rating v čase, úspěšnost podle témat)
- [ ] Denní série a jednoduché odznaky

### Fáze 5 – Motor, PWA a vyladění (1 týden)

- [ ] Stockfish ve Web Workeru, analýza po puzzlu / v průzkumníku
- [ ] PWA: manifest, ikony, offline cache, instalace
- [ ] Responzivita (mobil), přístupnost (ovládání klávesnicí), CZ/EN překlady
- [ ] E2E testy (Playwright) hlavních toků
- [ ] Export/import pokroku do souboru (záloha)

### Fáze 6 – Volitelné rozšíření

- [ ] Účty a synchronizace přes Supabase
- [ ] Import vlastních partií z Lichess/Chess.com API a nalezení chyb v zahájení
- [ ] Hra proti motoru s nastavitelnou silou od zvolené pozice zahájení
- [ ] Mobilní aplikace (Capacitor) do obchodů

**Odhad MVP (fáze 0–4):** cca 5–7 týdnů práce jednoho vývojáře na částečný úvazek.

---

## 6. Rizika

| Riziko                               | Řešení                                                                |
| ------------------------------------ | --------------------------------------------------------------------- |
| Velikost databáze puzzlů (stovky MB) | Přibalit jen startovní balík, další stahovat po částech podle ratingu |
| Výkon IndexedDB při importu          | Hromadné vkládání (`bulkAdd`) ve Web Workeru                          |
| Licence Stockfish (GPL)              | Projekt pod GPLv3, nebo motor jako volitelný modul                    |
| Kvalita výukových komentářů          | Začít s malým počtem ručně psaných komentářů k nejčastějším zahájením |

---

## 7. Další krok

Začít **Fází 0**: založit projekt, nastavit CI a nasazení na GitHub Pages, a pak postupně dle checklistu. Každá fáze = samostatná větev a pull request.
