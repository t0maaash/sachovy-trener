import type { Color } from './types'

export type TrainerMode = 'learn' | 'drill'

/** Odkazy na stránku tréninku pro různé zdroje variant. */
export const trainerLink = {
  course: (id: string, line: number, mode: TrainerMode) =>
    `/zahajeni/trenink?src=kurz&id=${encodeURIComponent(id)}&line=${line}&mode=${mode}`,
  repertoire: (id: number, mode: TrainerMode) => `/zahajeni/trenink?src=rep&id=${id}&mode=${mode}`,
  library: (name: string, moves: string[], color: Color, mode: TrainerMode) =>
    `/zahajeni/trenink?src=lib&name=${encodeURIComponent(name)}&moves=${encodeURIComponent(
      moves.join(' '),
    )}&color=${color}&mode=${mode}`,
}
