/**
 * Antepone el prefijo de la app (/app/) a los enlaces internos absolutos
 * de un build de la app publicada dentro de la web.
 *
 *   node scripts/app-prefix.mjs   (tras `astro build` en modo app-web)
 *
 * El build de la app pública se compila con base "/", igual que el que
 * empaqueta el APK, para que el mismo código sirva para las dos cosas. Aquí
 * se le reescriben en HTML y CSS los enlaces a la raíz (/es/, /logo.svg…)
 * para que apunten a /app/… : así la app publicada navega por su propio
 * directorio y no se mezcla con la web pública.
 *
 * No se toca lo que ya empieza por /app/ (los assets que Astro generó con
 * su propio base), ni las URLs de otro sitio (https:, //, data:).
 */
import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, process.env.GYMRISER_OUT || "dist-app-web");
const BASE = process.env.GYMRISER_BASE || "/app/";

const reHref = /\b(href|src|srcset)="\/(?!\/|app\/)/g;
const reCss = /url\(\s*(['"]?)\/(?!\/|app\/)/g;

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (entry.name.endsWith(".html") || entry.name.endsWith(".css")) out.push(full);
  }
  return out;
}

async function main() {
  let archivos = 0;
  let cambios = 0;

  for (const file of await walk(OUT)) {
    const esCss = file.endsWith(".css");
    const src = await readFile(file, "utf8");
    const out = esCss
      ? src.replace(reCss, (_t, comilla) => `url(${comilla}${BASE}`)
      : src.replace(reHref, (_t, attr) => `${attr}="${BASE}`);
    if (out !== src) {
      await writeFile(file, out, "utf8");
      archivos++;
      cambios++;
    }
  }

  console.log(`enlaces prefijados con ${BASE}: ${cambios} ficheros`);
  if (archivos === 0) {
    throw new Error(`No se reescribió ningún HTML/CSS de ${OUT} — ¿se ejecutó \`astro build\` antes?`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
