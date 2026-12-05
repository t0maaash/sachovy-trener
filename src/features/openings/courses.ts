import type { Color, LineMove, TrainingLine } from './types'

export interface Course {
  id: string
  name: string
  color: Color
  level: 'začátečník' | 'pokročilý'
  description: string
  lines: TrainingLine[]
}

/**
 * Zápis varianty: tahy v SAN oddělené mezerou, komentář ve složených závorkách
 * patří k předchozímu tahu. Čísla tahů ("1.", "3...") se ignorují.
 */
export function parseLine(text: string): LineMove[] {
  const moves: LineMove[] = []
  const re = /\{([^}]*)\}|(\S+)/g
  for (const m of text.matchAll(re)) {
    if (m[1] !== undefined) {
      const last = moves[moves.length - 1]
      if (last) last.comment = m[1].trim()
    } else if (!/^\d+\.+$/.test(m[2])) {
      moves.push({ san: m[2] })
    }
  }
  return moves
}

const line = (name: string, color: Color, text: string): TrainingLine => ({
  name,
  color,
  moves: parseLine(text),
})

export const COURSES: Course[] = [
  // ───────────── Bílý ─────────────
  {
    id: 'italska',
    name: 'Italská hra',
    color: 'white',
    level: 'začátečník',
    description:
      'Klasické zahájení s rychlým vývinem a tlakem na pole f7. Ideální první zahájení za bílé.',
    lines: [
      line(
        'Giuoco Piano (klidná varianta)',
        'white',
        `1. e4 {Pěšec obsadí střed a uvolní cestu dámě i střelci.} e5
         2. Nf3 {Jezdec se vyvíjí a hned útočí na pěšce e5.} Nc6 {Černý pěšce kryje.}
         3. Bc4 {Střelec míří na f7 – nejslabší pole v černém táboře.} Bc5
         4. c3 {Připravuje d4 a bere poli b4 a d4 černým figurám.} Nf6
         5. d3 {Klidné krytí e4. Bílý staví pevný střed a hraje na pomalý tlak.} d6
         6. O-O {Král do bezpečí, věž se zapojuje.} O-O
         7. Re1 {Věž podporuje e4 a připravuje případné d4.} a6
         8. Bb3 {Střelec ustoupí předem, aby ho černý nemohl napadnout tahem d5 nebo Na5.} Ba7
         9. h3 {Bere pole g4 jezdci i střelci – typický klidný tah před Nbd2–f1–g3.}`,
      ),
      line(
        'Hra dvou jezdců (3…Nf6)',
        'white',
        `1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 {Černý útočí na e4 místo vývinu střelce na c5.}
         4. d3 {Bezpečné krytí e4. Ostré 4. Ng5 je pro začátečníka zbytečné riziko.} Be7
         5. O-O O-O 6. Re1 {Věž na polootevřený sloupec e.} d6
         7. c3 {Bílý chystá d4 nebo manévr Nbd2–f1–g3 a pomalý tlak na královském křídle.}`,
      ),
    ],
  },
  {
    id: 'spanelska',
    name: 'Španělská hra',
    color: 'white',
    level: 'pokročilý',
    description:
      'Jedno z nejstarších a nejhlubších zahájení. Bílý nepřímo tlačí na pěšce e5 přes jezdce c6.',
    lines: [
      line(
        'Uzavřená varianta',
        'white',
        `1. e4 e5 2. Nf3 Nc6 3. Bb5 {Střelec napadá jezdce, který kryje e5.} a6 {Morphyho obrana – černý se ptá střelce, kam půjde.}
         4. Ba4 {Střelec zůstává na diagonále a vazbu udržuje.} Nf6 5. O-O {Bílý v klidu rošuje – pěšec e4 je nepřímo krytý.} Be7
         6. Re1 {Teď už pěšce e4 opravdu kryje věž.} b5 7. Bb3 d6
         8. c3 {Ústup pro střelce na c2 a příprava d4.} O-O
         9. h3 {Zabrání Bg4, které by vazbou jezdce f3 oslabilo kontrolu nad d4.}`,
      ),
      line(
        'Berlínská obrana',
        'white',
        `1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 {Berlínská obrana – velmi solidní, oblíbená i u velmistrů.}
         4. O-O Nxe4 {Černý bere pěšce, ale bílý ho rychle získá zpět.}
         5. d4 {Otevírá hru a hrozí d5 nebo dxe5.} Nd6 6. Bxc6 dxc6 7. dxe5 Nf5
         8. Qxd8+ Kxd8 {Slavná „berlínská zeď“: dámy jsou pryč, černý nemůže rošovat, ale má dvojici střelců.}`,
      ),
    ],
  },
  {
    id: 'skotska',
    name: 'Skotská hra',
    color: 'white',
    level: 'začátečník',
    description: 'Bílý hned otevře střed tahem 3. d4. Jednoduché plány a aktivní figury.',
    lines: [
      line(
        'Klasická varianta 4…Bc5',
        'white',
        `1. e4 e5 2. Nf3 Nc6 3. d4 {Okamžitý útok na střed.} exd4 4. Nxd4 {Jezdec stojí centrálně.} Bc5 {Černý napadá jezdce d4.}
         5. Be3 {Kryje jezdce a nabízí výměnu střelců.} Qf6 {Dvojitý tlak na d4.}
         6. c3 {Pevné krytí jezdce pěšcem.} Nge7 7. Bc4 {Střelec na aktivní diagonálu, bílý se brzy zrošuje.}`,
      ),
      line(
        'Varianta Mieses 4…Nf6',
        'white',
        `1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nf6 {Černý útočí na e4.}
         5. Nxc6 {Výměna před postupem pěšce.} bxc6 6. e5 {Vyžene jezdce z f6.} Qe7 {Vazba pěšce e5 na sloupci e.}
         7. Qe2 {Kryje e5 a ruší vazbu.} Nd5 8. c4 {Vyhání jezdce ze středu a získává prostor.}`,
      ),
    ],
  },
  {
    id: 'londynsky',
    name: 'Londýnský systém',
    color: 'white',
    level: 'začátečník',
    description:
      'Systém, který hraješ skoro proti všemu stejně: d4, Bf4, e3, Nf3, c3. Málo teorie, pevná pozice.',
    lines: [
      line(
        'Proti 1…d5',
        'white',
        `1. d4 d5 2. Bf4 {Střelec vyjde ven dřív, než ho zavře pěšec e3.} Nf6 3. e3 {Pevná pyramida pěšců.} e6
         4. Nf3 c5 {Černý útočí na střed.} 5. c3 {Kryje d4 – typická londýnská struktura.} Nc6
         6. Nbd2 {Jezdec kryje e4 a nechává pole c3 pěšci.} Bd6 {Černý nabízí výměnu střelců.}
         7. Bg3 {Bílý výměnu přijme jen za lepších podmínek – po Bxg3 hxg3 se otevře sloupec h.} O-O
         8. Bd3 {Střelec míří na královské křídlo černého.}`,
      ),
      line(
        'Proti královské indické sestavě',
        'white',
        `1. d4 Nf6 2. Bf4 g6 3. e3 Bg7 4. Nf3 O-O 5. Be2 {Skromný, ale pevný vývin.} d6
         6. h3 {Ústupové pole pro střelce na h2 a ochrana proti Nh5 a Bg4.} c5 7. c3 {Pevné krytí d4.}`,
      ),
    ],
  },
  {
    id: 'damsky-gambit',
    name: 'Dámský gambit',
    color: 'white',
    level: 'pokročilý',
    description: 'Bílý nabízí pěšce c4, aby odlákal černého pěšce ze středu.',
    lines: [
      line(
        'Odmítnutý dámský gambit',
        'white',
        `1. d4 d5 2. c4 {Nabídka pěšce – ve skutečnosti ne opravdová oběť, bílý ho získá zpět.} e6 {Černý drží střed.}
         3. Nc3 Nf6 4. Bg5 {Vazba jezdce – nepřímý tlak na d5.} Be7 5. e3 O-O 6. Nf3 h6
         7. Bh4 b6 {Tartakowerova varianta – černý vyvine střelce na b7.}`,
      ),
      line(
        'Přijatý dámský gambit',
        'white',
        `1. d4 d5 2. c4 dxc4 {Černý pěšce bere, ale nemůže ho dlouho držet.} 3. Nf3 {Zabrání e5.} Nf6
         4. e3 {Otevře střelci cestu na c4.} e6 5. Bxc4 {Pěšec je zpět, bílý má hezký střed.} c5 6. O-O a6`,
      ),
    ],
  },
  {
    id: 'anglicka',
    name: 'Anglická hra',
    color: 'white',
    level: 'pokročilý',
    description: 'Bílý kontroluje pole d5 z křídla. Je to jako obrácená sicilská.',
    lines: [
      line(
        'Obrácená sicilská',
        'white',
        `1. c4 {Kontrola pole d5 z křídla.} e5 2. Nc3 Nf6 3. g3 {Fianchetto – střelec na g2 bude tlačit na dlouhé diagonále.} d5
         4. cxd5 Nxd5 5. Bg2 {Střelec tlačí na jezdce d5 a dámské křídlo.} Nb6 6. Nf3 Nc6 7. O-O`,
      ),
    ],
  },

  // ───────────── Černý ─────────────
  {
    id: 'sicilska',
    name: 'Sicilská obrana',
    color: 'black',
    level: 'pokročilý',
    description:
      'Nejoblíbenější odpověď na 1. e4. Nesouměrná pozice, ve které černý hraje na výhru.',
    lines: [
      line(
        'Najdorf – anglický útok',
        'black',
        `1. e4 c5 {Černý bojuje o d4 z křídla.} 2. Nf3 d6 3. d4 cxd4 {Výměna křídelního pěšce za středového.}
         4. Nxd4 Nf6 {Útok na e4 vynutí Nc3.} 5. Nc3 a6 {Najdorfova varianta – bere pole b5 a připravuje e5 nebo b5.}
         6. Be3 e5 {Vyžene jezdce ze středu.} 7. Nb3 Be6 {Kontrola d5 – klíčové pole celé varianty.}
         8. f3 Be7 {Černý dokončí vývin a zrošuje; bílý chystá Qd2 a dlouhou rošádu.}`,
      ),
      line(
        'Najdorf – 6. Bg5',
        'black',
        `1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Bg5 {Ostrá hlavní varianta.} e6 {Pevné krytí d5 a pole pro střelce na e7.}
         7. f4 Be7 {Ruší vazbu jezdce f6.} 8. Qf3 Qc7 {Dáma na c7 kontroluje e5 a sloupec c.}`,
      ),
      line(
        'Proti Alapinově variantě 2. c3',
        'black',
        `1. e4 c5 2. c3 {Bílý chce postavit pěšce na d4.} Nf6 {Hned útočí na e4.} 3. e5 Nd5 {Jezdec stojí centrálně.}
         4. d4 cxd4 5. Nf3 Nc6 6. cxd4 d6 {Černý napadá pěšce e5 a otevírá hru pro své figury.}`,
      ),
    ],
  },
  {
    id: 'francouzska',
    name: 'Francouzská obrana',
    color: 'black',
    level: 'začátečník',
    description:
      'Pevná obrana: 1…e6 a 2…d5. Černý přenechá bílému prostor, ale později útočí na jeho střed.',
    lines: [
      line(
        'Klasická varianta 3. Nc3 Nf6',
        'black',
        `1. e4 e6 {Připravuje d5 s krytím pěšcem.} 2. d4 d5 {Útok na e4.} 3. Nc3 Nf6 {Další útok na e4.}
         4. Bg5 Be7 {Ruší vazbu.} 5. e5 Nfd7 6. Bxe7 Qxe7 7. f4 O-O {Černý se chystá na c5 a útok na střed bílého.}`,
      ),
      line(
        'Postupová varianta 3. e5',
        'black',
        `1. e4 e6 2. d4 d5 3. e5 {Bílý zabere prostor.} c5 {Okamžitý útok na základnu řetězce pěšců – d4.}
         4. c3 Nc6 {Další tlak na d4.} 5. Nf3 Qb6 {Dáma tlačí na d4 i b2.} 6. a3 c4 {Uzavře dámské křídlo a zabere prostor.}`,
      ),
      line(
        'Výměnná varianta 3. exd5',
        'black',
        `1. e4 e6 2. d4 d5 3. exd5 exd5 {Souměrná struktura, černý má volnou hru figur.}
         4. Bd3 Bd6 5. Nf3 Nf6 6. O-O O-O`,
      ),
    ],
  },
  {
    id: 'caro-kann',
    name: 'Obrana Caro-Kann',
    color: 'black',
    level: 'začátečník',
    description:
      'Velmi solidní obrana s pevnou strukturou pěšců. Na rozdíl od francouzské nezavře světlopolného střelce.',
    lines: [
      line(
        'Klasická varianta 4…Bf5',
        'black',
        `1. e4 c6 {Připravuje d5.} 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5 {Střelec vyjde ven před e6.}
         5. Ng3 Bg6 6. h4 {Bílý hrozí h5 a chycení střelce.} h6 {Střelec má ústup na h7.}
         7. Nf3 Nd7 {Brání Ne5.} 8. h5 Bh7 9. Bd3 Bxd3 {Výměna aktivního střelce bílého.} 10. Qxd3`,
      ),
      line(
        'Postupová varianta 3. e5',
        'black',
        `1. e4 c6 2. d4 d5 3. e5 Bf5 {Střelec vychází ven, než ho zavře e6.} 4. Nf3 e6
         5. Be2 c5 {Útok na základnu řetězce bílých pěšců.} 6. Be3`,
      ),
    ],
  },
  {
    id: 'skandinavska',
    name: 'Skandinávská obrana',
    color: 'black',
    level: 'začátečník',
    description: 'Černý hned odpoví 1…d5. Málo teorie, jednoduché plány, rychlý vývin.',
    lines: [
      line(
        'Hlavní varianta 3…Qa5',
        'black',
        `1. e4 d5 {Okamžitý útok na střed.} 2. exd5 Qxd5 {Dáma bere zpět pěšce.} 3. Nc3 {Bílý získá tempo útokem na dámu.} Qa5
         {Dáma uteče na bezpečné místo, odkud vazbou drží jezdce c3.} 4. d4 Nf6 5. Nf3 c6 {Ústup pro dámu a kontrola d5.}
         6. Bc4 Bf5 {Střelec ven před e6.} 7. Bd2 e6 {Pevná pozice, podobná obraně Caro-Kann.}`,
      ),
    ],
  },
  {
    id: 'kralovska-indicka',
    name: 'Královská indická obrana',
    color: 'black',
    level: 'pokročilý',
    description:
      'Černý přenechá bílému střed, zrošuje a pak udeří tahem e5. Bojovná obrana proti 1. d4.',
    lines: [
      line(
        'Klasická varianta',
        'black',
        `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 {Fianchetto – střelec bude tlačit na dlouhé diagonále.} 4. e4 d6 5. Nf3 O-O
         6. Be2 e5 {Typický úder do středu.} 7. O-O Nc6 8. d5 Ne7 {Střed se uzavřel. Černý chystá Nd7 (nebo Ne8) a f5 s útokem na krále.}`,
      ),
    ],
  },
  {
    id: 'slovanska',
    name: 'Slovanská obrana',
    color: 'black',
    level: 'pokročilý',
    description: 'Solidní odpověď na dámský gambit: 2…c6 kryje d5 a neblokuje střelce c8.',
    lines: [
      line(
        'Hlavní varianta 4…dxc4',
        'black',
        `1. d4 d5 2. c4 c6 {Kryje d5 a nechává volného střelce c8.} 3. Nf3 Nf6 4. Nc3 dxc4 {Černý bere pěšce ve vhodnou chvíli.}
         5. a4 {Brání b5.} Bf5 {Střelec ven před e6.} 6. e3 e6 7. Bxc4 Bb4 {Vazba jezdce c3 a tlak na e4.} 8. O-O`,
      ),
    ],
  },
]

export function getCourse(id: string): Course | undefined {
  return COURSES.find((c) => c.id === id)
}
