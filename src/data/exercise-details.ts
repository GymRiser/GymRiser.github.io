/**
 * Índice de la ficha ampliada de ejercicios.
 *
 * Cada fichero dNN.json lo redacta un bloque de ejercicios (ver
 * scripts/split-details-tasks.mjs) y aquí se fusionan en un único mapa
 * por id. Si un ejercicio no tiene ficha, la página se queda con lo
 * básico: el sitio nunca depende de este mapa.
 *
 * Comprobación: `node scripts/check-details.mjs`
 */
import type { ExerciseDetail } from "./exercise-detail.types";

import d01 from "./exercise-details/d01.json";
import d02 from "./exercise-details/d02.json";
import d03 from "./exercise-details/d03.json";
import d04 from "./exercise-details/d04.json";
import d05 from "./exercise-details/d05.json";
import d06 from "./exercise-details/d06.json";
import d07 from "./exercise-details/d07.json";
import d08 from "./exercise-details/d08.json";
import d09 from "./exercise-details/d09.json";
import d10 from "./exercise-details/d10.json";
import d11 from "./exercise-details/d11.json";
import d12 from "./exercise-details/d12.json";
import d13 from "./exercise-details/d13.json";
import d14 from "./exercise-details/d14.json";
import d15 from "./exercise-details/d15.json";
import d16 from "./exercise-details/d16.json";
import d17 from "./exercise-details/d17.json";
import d18 from "./exercise-details/d18.json";
import d19 from "./exercise-details/d19.json";
import d20 from "./exercise-details/d20.json";
import d21 from "./exercise-details/d21.json";
import d22 from "./exercise-details/d22.json";
import d23 from "./exercise-details/d23.json";

const partes = [
  d01, d02, d03, d04, d05, d06, d07, d08, d09, d10, d11, d12,
  d13, d14, d15, d16, d17, d18, d19, d20, d21, d22, d23,
] as unknown as ExerciseDetail[][];

export const exerciseDetails: Record<string, ExerciseDetail> = {};

for (const parte of partes) {
  if (!Array.isArray(parte)) continue;
  for (const detalle of parte) {
    if (detalle && detalle.id) exerciseDetails[detalle.id] = detalle;
  }
}

export type { ExerciseDetail };
