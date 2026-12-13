/**
 * Adapta los enlaces de la copia empaquetada en la app Android.
 *
 *   node scripts/app-fix-links.mjs   (después de `npx cap sync android`)
 *
 * El servidor local de Capacitor (modo html5mode) devuelve el index.html de
 * la raíz para cualquier ruta sin extensión, así que dentro de la app todo
 * enlace interno tiene que apuntar a un fichero concreto. Aquí se le añade
 * `index.html` a los href/src internos que apuntan a una carpeta:
 *
 *   /es/               -> /es/index.html
 *   /es/exercises      -> /es/exercises/index.html
 *   /                  -> /index.html
 *
 * Solo toca android/app/src/main/assets/public: la web sigue publicando las
 * URLs limpias de siempre.
 */
import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "android", "app", "src", "main", "assets", "public");

const ATTR = /\b(href|src)="([^"]*)"/g;

/** Devuelve la URL con `index.html` al final, o la misma si no hace falta. */
function fixUrl(value) {
  if (!value.startsWith("/") || value.startsWith("//")) return value;
  if (value.includes("?") || value.includes("#")) return value;
  const ultimo = value.slice(value.lastIndexOf("/") + 1);
  if (ultimo.includes(".")) return value;
  return value.endsWith("/") ? value + "index.html" : value + "/index.html";
}

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

async function main() {
  let archivos = 0;
  let cambios = 0;

  for (const file of await walk(PUB)) {
    const src = await readFile(file, "utf8");
    let tocado = false;
    const out = src.replace(ATTR, (todo, attr, value) => {
      const nuevo = fixUrl(value);
      if (nuevo !== value) {
        tocado = true;
        cambios++;
      }
      return `${attr}="${nuevo}"`;
    });
    if (tocado) {
      await writeFile(file, out, "utf8");
      archivos++;
    }
  }

  console.log(`enlaces adaptados: ${cambios} en ${archivos} ficheros HTML`);
  if (archivos === 0) {
    throw new Error(
      `No se reescribió ningún HTML de ${PUB} — ¿se ejecutó \`npx cap sync android\` antes?`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
