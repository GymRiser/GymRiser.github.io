/**
 * Pantalla «Hoy»: qué sesión toca según la rutina elegida y el día de
 * la semana. La configuración (rutina y días de entreno) vive en el
 * dispositivo, igual que el registro y los favoritos.
 */
import type { Routine, RoutineDay } from "../data/routines";

export type ConfigHoy = {
  /** id de la rutina elegida */
  rutina: string;
  /** días de entreno: 0 = domingo … 6 = sábado */
  dias: number[];
};

const CLAVE = "gymriser:hoy";
const EVENTO = "gymriser:hoy";

export const DIAS_CORTOS_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
export const DIAS_CORTOS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DIAS_LARGOS_ES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
export const DIAS_LARGOS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Reparto habitual de días según los días por semana de la rutina. */
export function diasPorDefecto(daysPerWeek: number): number[] {
  if (daysPerWeek >= 5) return [1, 2, 3, 4, 5];
  if (daysPerWeek === 4) return [1, 2, 4, 5];
  return [1, 3, 5];
}

export function leerConfig(): ConfigHoy | null {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) || "null");
    if (!v || typeof v.rutina !== "string" || !Array.isArray(v.dias)) return null;
    return { rutina: v.rutina, dias: v.dias.filter((d: unknown) => typeof d === "number") };
  } catch {
    return null;
  }
}

export function guardarConfig(cfg: ConfigHoy): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(cfg));
  } catch {
    /* sin almacenamiento la elección no se conserva */
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { cfg } }));
}

export function alCambiarConfig(cb: (cfg: ConfigHoy | null) => void): void {
  window.addEventListener(EVENTO, (e) => cb((e as CustomEvent).detail.cfg as ConfigHoy | null));
}

export type EstadoHoy =
  | { tipo: "sin-rutina" }
  | { tipo: "descanso"; rutina: Routine; manana: RoutineDay | null; mananaEn: number | null }
  | {
      tipo: "entreno";
      rutina: Routine;
      dia: RoutineDay;
      indice: number;
      manana: RoutineDay | null;
      mananaEn: number | null;
    };

/** Sesión de hoy (o descanso) a partir de la rutina elegida. */
export function estadoDeHoy(routines: Routine[], hoy = new Date().getDay()): EstadoHoy {
  const cfg = leerConfig();
  const rutina = cfg ? routines.find((r) => r.id === cfg.rutina) : undefined;
  if (!cfg || !rutina) return { tipo: "sin-rutina" };

  const dias = cfg.dias.length ? [...cfg.dias].sort() : diasPorDefecto(rutina.daysPerWeek);
  const posicion = dias.indexOf(hoy);

  // Próxima sesión (para el mensaje de descanso y el de «Mañana»):
  // `mananaEn` son los días que faltan hasta ella, para no decir
  // «Mañana: lunes» un sábado cuando el lunes es pasado mañana.
  let manana: RoutineDay | null = null;
  let mananaEn: number | null = null;
  for (let paso = 1; paso <= 7; paso++) {
    const dia = (hoy + paso) % 7;
    const i = dias.indexOf(dia);
    if (i >= 0) {
      manana = rutina.days[i % rutina.days.length] || null;
      mananaEn = manana ? paso : null;
      break;
    }
  }

  if (posicion < 0) return { tipo: "descanso", rutina, manana, mananaEn };

  const indice = posicion % rutina.days.length;
  const dia = rutina.days[indice];
  if (!dia) return { tipo: "descanso", rutina, manana, mananaEn };
  return { tipo: "entreno", rutina, dia, indice, manana, mananaEn };
}
