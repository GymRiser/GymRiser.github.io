/**
 * Rutinas personalizadas creadas por la persona usuaria. Se guardan en
 * el dispositivo y aparecen en la pantalla «Hoy» junto a las rutinas del
 * sitio, así como en el panel de usuario, donde se crean y se editan.
 */
import type { Routine } from "../data/routines";

export type RutinaEjercicio = {
  nombre: string;
  detalle: string;
};

export type RutinaDia = {
  titulo: string;
  ejercicios: RutinaEjercicio[];
};

export type RutinaCustom = {
  /** identificador propio: «custom-» seguido de un código */
  id: string;
  nombre: string;
  dias: RutinaDia[];
};

const CLAVE = "gymriser:rutinas";
const EVENTO = "gymriser:rutinas";

/** Prefijo de las rutinas creadas por la persona (no coincide con las del sitio). */
export const PREFIJO_CUSTOM = "custom-";

export function leerRutinasCustom(): RutinaCustom[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    if (!Array.isArray(v)) return [];
    return v.filter(
      (r: any) =>
        r &&
        typeof r.id === "string" &&
        typeof r.nombre === "string" &&
        Array.isArray(r.dias),
    );
  } catch {
    return [];
  }
}

export function guardarRutinasCustom(rutinas: RutinaCustom[]): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(rutinas));
  } catch {
    /* sin almacenamiento los cambios no se conservan */
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { rutinas } }));
}

/** Convierte una rutina propia al formato de las rutinas del sitio. */
export function aRoutine(r: RutinaCustom): Routine {
  return {
    id: r.id,
    titleEs: r.nombre,
    titleEn: r.nombre,
    levelEs: "Personal",
    levelEn: "Custom",
    goalEs: "Personalizada",
    goalEn: "Custom",
    audienceEs: "Mixtas",
    audienceEn: "Mixed",
    daysPerWeek: Math.min(Math.max(r.dias.length, 3), 5) as 3 | 4 | 5,
    days: r.dias.map((d) => ({
      titleEs: d.titulo,
      titleEn: d.titulo,
      exercises: d.ejercicios.map((e) => ({
        nameEs: e.nombre,
        nameEn: e.nombre,
        detailEs: e.detalle,
        detailEn: e.detalle,
      })),
    })),
    image: "",
  };
}

/** Rutinas propias listas para usarlas en la pantalla «Hoy». */
export function rutinasCustom(): Routine[] {
  return leerRutinasCustom().map(aRoutine);
}
