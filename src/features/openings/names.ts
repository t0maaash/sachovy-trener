// České názvy nejčastějších rodin zahájení. Podvarianty necháváme v angličtině (jako na Lichess).
const FAMILY_CS: Record<string, string> = {
  'Sicilian Defense': 'Sicilská obrana',
  'Ruy Lopez': 'Španělská hra',
  'French Defense': 'Francouzská obrana',
  "Queen's Gambit Declined": 'Odmítnutý dámský gambit',
  "Queen's Gambit Accepted": 'Přijatý dámský gambit',
  "Queen's Gambit": 'Dámský gambit',
  'Italian Game': 'Italská hra',
  'English Opening': 'Anglická hra',
  "King's Gambit Accepted": 'Přijatý královský gambit',
  "King's Gambit Declined": 'Odmítnutý královský gambit',
  "King's Gambit": 'Královský gambit',
  "King's Indian Defense": 'Královská indická obrana',
  "King's Indian Attack": 'Královský indický útok',
  'Caro-Kann Defense': 'Obrana Caro-Kann',
  'Nimzo-Indian Defense': 'Nimcovičova indická obrana',
  "Queen's Pawn Game": 'Hra dámským pěšcem',
  "King's Pawn Game": 'Hra královským pěšcem',
  'Semi-Slav Defense': 'Poloslovanská obrana',
  'Slav Defense': 'Slovanská obrana',
  'Dutch Defense': 'Holandská obrana',
  'Benoni Defense': 'Obrana Benoni',
  'Grünfeld Defense': 'Grünfeldova indická obrana',
  "Queen's Indian Defense": 'Dámská indická obrana',
  'Alekhine Defense': 'Aljechinova obrana',
  'Scotch Game': 'Skotská hra',
  'Indian Defense': 'Indická obrana',
  "Petrov's Defense": 'Ruská hra (Petrovova obrana)',
  'Four Knights Game': 'Hra čtyř jezdců',
  'Three Knights Opening': 'Hra tří jezdců',
  'Zukertort Opening': 'Zukertortovo zahájení',
  'Scandinavian Defense': 'Skandinávská obrana',
  'Philidor Defense': 'Philidorova obrana',
  'Réti Opening': 'Rétiho zahájení',
  'Nimzowitsch Defense': 'Nimcovičova obrana',
  'Vienna Game': 'Vídeňská hra',
  "Bishop's Opening": 'Střelcova hra',
  'Modern Defense': 'Moderní obrana',
  'Catalan Opening': 'Katalánské zahájení',
  'Pirc Defense': 'Pircova obrana',
  'Bird Opening': 'Birdovo zahájení',
  'Tarrasch Defense': 'Tarraschova obrana',
  'Polish Opening': 'Polské zahájení',
  'Bogo-Indian Defense': 'Bogoljubovova indická obrana',
  'Center Game': 'Středová hra',
  'Ponziani Opening': 'Ponzianiho zahájení',
  'Old Indian Defense': 'Staroindická obrana',
  'Trompowsky Attack': 'Trompovského útok',
  'Benko Gambit': 'Benkův gambit',
  'Benko Gambit Accepted': 'Přijatý Benkův gambit',
  'London System': 'Londýnský systém',
  'Englund Gambit': 'Englundův gambit',
  'Latvian Gambit': 'Lotyšský gambit',
  'Elephant Gambit': 'Sloní gambit',
  'Budapest Defense': 'Budapešťský gambit',
  'Owen Defense': 'Owenova obrana',
  'Hungarian Opening': 'Maďarské zahájení',
  'Grob Opening': 'Grobovo zahájení',
  'Danish Gambit': 'Dánský gambit',
  'Evans Gambit': 'Evansův gambit',
}

export function openingFamily(name: string): string {
  return name.split(':')[0].split(',')[0].trim()
}

/** Přeloží rodinu zahájení do češtiny, zbytek názvu ponechá. */
export function czechName(name: string): string {
  const family = openingFamily(name)
  const cs = FAMILY_CS[family]
  return cs ? cs + name.slice(family.length) : name
}
