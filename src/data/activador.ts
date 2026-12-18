/**
 * Activación del menú de entrenador.
 *
 * `CLAVE_PUBLICA` es la clave pública Ed25519 con la que la app
 * comprueba, SIN conexión, las claves de activación. Cada clave se
 * firma para el ID de un dispositivo concreto (backend/crear-clave.mjs
 * y la clave privada backend/privada.pem, que nunca se publica), así
 * que una clave solo funciona en el móvil que la pidió: compartirla no
 * sirve de nada.
 *
 * - Generar el par de claves (solo una vez): node backend/crear-par.mjs
 * - Crear una clave para un cliente:        node backend/crear-clave.mjs <id>
 * - Flujo y detalles:                       backend/README.md
 *
 * ACTIVADOR queda como configuración RESERVADA para un servicio
 * online opcional (comprobación de uso único global cuando hay
 * conexión). La activación actual no lo usa.
 */
export const CLAVE_PUBLICA = "ICI+xtVMLHw9f+WOD59wsKcVUgODQzdvgb3b3Lx0O7I=";

export const ACTIVADOR = {
  url: "https://rneahewarlankmzeentr.supabase.co",
    cabeceras: {
       apikey: "sb_publishable_XXDxfFmsu2qLSNKIXh4Oyw_eJtanUWQ",
       Authorization: "Bearer <anon key>",
    },
};
