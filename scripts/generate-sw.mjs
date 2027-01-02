/**
 * Genera dist/sw.js a partir de scripts/sw-source.js y del contenido real
 * de dist/, listando TODOS los archivos para precachearlos.
 *
 *   node scripts/generate-sw.mjs   (se ejecuta tras `astro build`)
 *
 * Cada entrada lleva un hash de contenido; el service worker usa esos hashes
 * para reutilizar de la caché anterior lo que no cambió en este deploy.
 */
import { createHash } from "node:crypto";
import { readFile, writeFile, readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Salida del build en curso (web, app o app-web): la fija scripts/build.mjs.
const DIST = path.join(ROOT, process.env.GYMRISER_OUT || "dist");
// Prefijo de las URLs en este build: "/" en la web pública y en la APK,
// "/app/" en la app que se publica dentro de la propia web.
const BASE = process.env.GYMRISER_BASE || "/";
const TEMPLATE = path.join(ROOT, "scripts", "sw-source.js");

/** Archivos de desarrollo que no deben ir al sitio ni a la caché. */
// anuncios.json no se precachea: la campanita lo consulta siempre a la red
// para que los avisos nuevos lleguen sin esperar a un deploy.
// app/ es la copia congelada de la app que el workflow de la web publica
// debajo: tiene su propio sw.js con su propio scope, así que este no la
// toca.
const skip = (rel) => {
  const posix = rel.split(path.sep).join("/");
  return (
    posix === "sw.js" ||
    posix === "anuncios.json" ||
    // Animaciones 3D de la APK: solo existen en dist-app, que es el
    // contenido del paquete, y ahí el service worker no se registra.
    posix.startsWith("animaciones/") ||
    (BASE === "/" && posix.startsWith("app/")) ||
    path.basename(rel).startsWith("_") ||
    rel.endsWith(".map")
  );
};

/** Ruta de URL que sirve GitHub Pages para un fichero de la salida. */
function toUrl(rel) {
  const posix = rel.split(path.sep).join("/");
  let url;
  if (posix === "index.html") url = "/";
  else if (posix.endsWith("/index.html")) url = "/" + posix.slice(0, -"index.html".length);
  else url = "/" + posix;
  return BASE === "/" ? url : url === "/" ? BASE : BASE.replace(/\/$/, "") + url;
}

async function walk(dir, base = dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(full, base, out);
    } else if (entry.isFile()) {
      const rel = path.relative(base, full);
      if (!skip(rel)) out.push(rel);
    }
  }
  return out;
}

async function main() {
  const template = await readFile(TEMPLATE, "utf8");

  if (
    !template.includes("__BUILD__") ||
    !template.includes("__PRECACHE__") ||
    !template.includes("__BASE__")
  ) {
    throw new Error("sw-source.js no contiene los marcadores __BUILD__/__PRECACHE__/__BASE__");
  }

  const files = (await walk(DIST)).sort();
  if (files.length < 100) {
    throw new Error(`Solo ${files.length} ficheros en dist/ — ¿se ejecutó \`astro build\`?`);
  }

  const entries = [];
  let totalBytes = 0;

  for (const rel of files) {
    const full = path.join(DIST, rel);
    const buf = await readFile(full);
    const { size } = await stat(full);
    totalBytes += size;
    entries.push({
      url: toUrl(rel),
      hash: createHash("sha256").update(buf).digest("hex").slice(0, 12),
    });
  }

  // El build cambia solo si cambia la lista (urls + hashes).
  const build = createHash("sha256")
    .update(entries.map((e) => e.url + ":" + e.hash).join("\n"))
    .digest("hex")
    .slice(0, 10);

  const list = JSON.stringify(
    entries.map((e) => ({ url: e.url, hash: e.hash })),
    null,
    0
  );

  // replace() con patrón de cadena solo toca la PRIMERA aparición. Si los
  // marcadores aparecen más de una vez (p. ej. en un comentario), la
  // sustitución se come el comentario y el código queda intacto: el SW
  // revienta con un ReferenceError y no llega a instalarse. Por eso se
  // reemplazan todas las apariciones y se comprueba el resultado.
  const sw = template
    .replaceAll("__BASE__", BASE)
    .replaceAll("__BUILD__", build)
    .replaceAll("__PRECACHE__", list);

  const quedan = ["__BASE__", "__BUILD__", "__PRECACHE__"].filter((m) => sw.includes(m));
  if (quedan.length) {
    throw new Error(`Marcadores sin sustituir en sw.js: ${quedan.join(", ")}`);
  }
  if (!sw.includes("const PRECACHE = [{")) {
    throw new Error("sw.js no contiene la lista de precache en el código");
  }
  if (!sw.includes(`const BUILD = "${build}"`)) {
    throw new Error("sw.js no contiene el hash de build en el código");
  }
  if (!sw.includes(`const BASE = "${BASE}"`)) {
    throw new Error("sw.js no contiene el prefijo BASE en el código");
  }

  await writeFile(path.join(DIST, "sw.js"), sw, "utf8");

  const porTipo = {};
  for (const e of entries) {
    const ext = path.extname(e.url) || "(sin ext)";
    porTipo[ext] = (porTipo[ext] || 0) + 1;
  }

  console.log(`sw.js generado · build=${build}`);
  console.log(`  ${entries.length} archivos · ${(totalBytes / 1024 / 1024).toFixed(1)} MB precacheados`);
  console.log(
    "  " +
      Object.entries(porTipo)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => `${k}:${v}`)
        .join("  ")
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
