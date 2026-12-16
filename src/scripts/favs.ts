/**
 * Favoritos ("Mis ejercicios") de GymRiser.
 *
 * Guardados en localStorage del propio dispositivo, sin cuenta ni nube, y
 * compartidos por todas las páginas: lo que marcas en el catálogo aparece
 * marcado en la ficha y en el filtro de la web y de la app Android.
 */
const CLAVE = "gymriser:favs";
const EVENTO = "gymriser:favs";

export function leerFavoritos(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function esFav(id: string): boolean {
  return leerFavoritos().includes(id);
}

/** Devuelve true si el ejercicio queda marcado como favorito. */
export function alternarFav(id: string): boolean {
  const favs = leerFavoritos();
  const i = favs.indexOf(id);
  if (i >= 0) favs.splice(i, 1);
  else favs.push(id);
  try {
    localStorage.setItem(CLAVE, JSON.stringify(favs));
  } catch {
    /* sin almacenamiento: el cambio no se conserva */
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { favs } }));
  return i < 0;
}

/** Se suscribe a los cambios de favoritos (para refrescar filtros y estrellas). */
export function alCambiarFavoritos(cb: (favs: string[]) => void): void {
  window.addEventListener(EVENTO, (e) => cb((e as CustomEvent).detail.favs as string[]));
}
