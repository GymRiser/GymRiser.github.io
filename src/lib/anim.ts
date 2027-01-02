import type { Exercise } from "../data/exercises";

/**
 * ¿Viajan las animaciones 3D dentro del paquete? Solo la APK: el build de
 * modo `app` copia `animaciones/` a `dist-app/` (ver scripts/build.mjs).
 * La web pública y la PWA las piden al CDN.
 */
export function animLocal(): boolean {
  return process.env.GYMRISER_ANIM_LOCAL === "1";
}

/**
 * URL de la animación 3D (WebP de open-exercises-3d) de un ejercicio, o
 * `null` si no tiene: en ese caso hay que usar la foto estática
 * `exercise.image`.
 *
 * - APK: `/animaciones/<id>.webp` — el fichero vive dentro del paquete,
 *   así que la animación se ve sin internet.
 * - Web y PWA: la URL del CDN, que el service worker guarda en la caché
 *   `gymriser-cdn` al primer visto con conexión.
 *
 * El nombre local sale de la URL del CDN (segmento `/images/<id>/`), que
 * no siempre coincide con `exercise.id`.
 */
export function srcAnim(exercise: Exercise): string | null {
  if (!exercise.anim) return null;
  if (!animLocal()) return exercise.anim;
  const id = exercise.anim.match(/\/images\/([^/]+)\/animation\.webp$/)?.[1];
  return id ? `/animaciones/${id}.webp` : exercise.anim;
}

/**
 * Atributos `<img>` para la tarjeta o la ficha de un ejercicio:
 *
 * - Sin animación: la foto estática (`image`), que siempre existe.
 * - Con animación: la animación 3D (ver `srcAnim`) y, si esta no carga,
 *   un respaldo que primero prueba la foto estática y después elimina la
 *   imagen en vez de dejar un icono roto (las fotos de los ejercicios con
 *   animación ya no se distribuyen).
 */
export function imgDe(exercise: Exercise): { src: string; class?: string; onerror?: string } {
  const anim = srcAnim(exercise);
  if (!anim) return { src: exercise.image };
  return {
    src: anim,
    class: "ex-anim",
    onerror: `if(this.dataset.f){this.remove()}else{this.dataset.f=1;this.src='${exercise.image}'}`,
  };
}
