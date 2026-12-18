/**
 * Genera el par de claves Ed25519 del activador de GymRiser (una sola
 * vez, solo la primera vez que se monta esto):
 *
 *   node backend/crear-par.mjs
 *
 * - Si no existe `backend/privada.pem`, la crea. ESA CLAVE PRIVADA ES
 *   LO QUE FIRMA LAS CLAVES DE ACTIVACIÓN: nunca se sube al
 *   repositorio (está en .gitignore) y conviene guardar una copia en
 *   un sitio seguro fuera del ordenador. Si la pierdes, tendrás que
 *   generar un par nuevo y las claves firmadas con la anterior
 *   dejarán de servir para activar (los ya activados siguen activados).
 * - Imprime la clave pública, que va en `src/data/activador.ts`
 *   (constante CLAVE_PUBLICA). Esa sí se publica: con ella solo se
 *   comprueban claves, no se crean.
 *
 * Si `privada.pem` ya existe, no toca nada y solo imprime la pública.
 */
import { createPrivateKey, createPublicKey, generateKeyPairSync } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const rutaPrivada = path.join(DIR, "privada.pem");

let generado = false;
try {
  await readFile(rutaPrivada, "utf8");
} catch {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  await writeFile(rutaPrivada, privateKey.export({ type: "pkcs8", format: "pem" }), "utf8");
  await writeFile(path.join(DIR, "publica.pem"), publicKey.export({ type: "spki", format: "pem" }), "utf8");
  generado = true;
}

const pem = await readFile(rutaPrivada, "utf8");
const jwk = createPublicKey(createPrivateKey(pem)).export({ format: "jwk" });
// `x` es la clave pública en crudo (32 bytes, base64url): es lo que
// WebCrypto importa con formato "raw".
const publica = Buffer.from(jwk.x, "base64url").toString("base64");

console.log(generado ? "Par de claves generado." : "El par ya existía (no se ha tocado nada).");
console.log("");
console.log("Clave pública (va en src/data/activador.ts → CLAVE_PUBLICA):");
console.log("");
console.log(publica);
console.log("");
console.log("IMPORTANTE: haz una copia de backend/privada.pem en un sitio");
console.log("seguro (gestor de contraseñas, USB). No la subas a ningún sitio.");
