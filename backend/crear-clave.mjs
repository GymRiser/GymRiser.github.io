/**
 * Crea la clave de activación del menú de entrenador para UN
 * dispositivo:
 *
 *   node backend/crear-clave.mjs <id-del-dispositivo>
 *
 * El cliente abre la app (Perfil → Entrenador), copia su «ID de
 * dispositivo» con el botón que aparece ahí y se lo manda al
 * entrenador (WhatsApp, p. ej.). Con ese ID, este programa firma una
 * clave con la clave privada (backend/privada.pem) y la imprime. El
 * entrenador se la devuelve al cliente, que la pega en la app y queda
 * activado SIN conexión.
 *
 * La clave solo funciona en ese dispositivo: la app comprueba la firma
 * con su clave pública contra su propio ID. Compartirla con otro móvil
 * no sirve de nada. Si el cliente borra los datos de la app, el ID
 * cambia y hace falta una clave nueva.
 *
 * Con la clave privada solo puedes TÚ crear claves: quien tenga la
 * app solo tiene la pública, que sirve para comprobar, no para firmar.
 */
import { createPrivateKey, sign } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const id = (process.argv[2] || "").trim();

if (!id) {
  console.error("Uso: node backend/crear-clave.mjs <id-del-dispositivo>");
  console.error("(el ID sale en la app: Perfil → Entrenador → ID de dispositivo)");
  process.exit(1);
}

let pem;
try {
  pem = await readFile(path.join(DIR, "privada.pem"), "utf8");
} catch {
  console.error("No existe backend/privada.pem. Genera el par primero con:");
  console.error("  node backend/crear-par.mjs");
  process.exit(1);
}

// Debe coincidir exactamente con `mensajeClave()` en
// src/scripts/entrenador.ts.
const datos = Buffer.from(`gymriser-entrenador:v1:${id}`, "utf8");
const firma = sign(null, datos, createPrivateKey(pem));

// base64url sin relleno (86 caracteres); los espacios cada ocho
// letras son solo para leerla cómoda: la app los ignora al comprobar.
const clave = firma.toString("base64url").replace(/(.{8})(?=.)/g, "$1 ");

console.log(`Clave para el dispositivo ${id}:`);
console.log("");
console.log(clave);
