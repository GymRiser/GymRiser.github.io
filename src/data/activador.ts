/**
 * Servicio de canje de códigos del menú de entrenador.
 *
 * La activación es lo único de GymRiser que necesita red: el código se
 * comprueba en el servicio, que guarda los códigos y controla que cada
 * uno sirva una sola vez. Una vez canjeado, todo el menú de
 * entrenador funciona sin conexión (los datos se guardan en el
 * dispositivo).
 *
 * `url` se deja vacía mientras no haya ningún servicio desplegado: en
 * ese caso el menú muestra el aviso de que la activación en línea no
 * está disponible. `cabeceras` existe para los servicios que exigen
 * una clave pública en cada petición (Supabase, p. ej.).
 *
 * Contrato del servicio: recibe `POST { codigo, equipo }` y contesta
 * `{ ok: true }` o `{ ok: false, motivo }` con `motivo` igual a
 * `invalido`, `usado`, `formato` o `sin-servicio`.
 *
 * Cómo desplegarlo: backend/README.md
 */
export const ACTIVADOR = {
  url: "https://rneahewarlankmzeentr.supabase.co",
    cabeceras: {
       apikey: "sb_publishable_XXDxfFmsu2qLSNKIXh4Oyw_eJtanUWQ",
       Authorization: "Bearer <anon key>",
    },
};
