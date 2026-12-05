export type Color = 'white' | 'black'

export interface LineMove {
  san: string
  /** Vysvětlení tahu pro výukový režim */
  comment?: string
}

/** Jedna varianta k naučení – tahy od výchozí pozice. */
export interface TrainingLine {
  name: string
  color: Color
  moves: LineMove[]
}
