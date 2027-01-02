/**
 * Borra las fotos de public/img/exercises que solo usan ejercicios que ya
 * tienen animación 3D (la tarjeta y la ficha muestran la animación, así
 * que la foto queda sin uso). Las de los ejercicios SIN animación se
 * conservan, igual que cualquier foto referenciada en otro sitio.
 *
 *   node scripts/purgar-fotos-anim.mjs           ← ensayo (no borra nada)
 *   node scripts/purgar-fotos-anim.mjs --borrar  ← borra
 */
import { createServer } from "vite";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "public", "img", "exercises");
const BORRAR = process.argv.includes("--borrar");

// ── Catálogo real (mismo truco que build-exercises-manifest.mjs) ──────
const server = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: "silent",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});

let exercises = [];
try {
  exercises = (await server.ssrLoadModule("/src/data/exercises.ts")).exercises;
} finally {
  await server.close();
}
if (!Array.isArray(exercises) || exercises.length < 200) {
  throw new Error(`catálogo sospechoso: ${exercises?.length}`);
}

// ── Fotos que siguen haciendo falta ────────────────────────────────────
const conservar = new Set();
for (const e of exercises) {
  if (!e.anim && typeof e.image === "string") conservar.add(path.basename(e.image));
}
console.log(`ejercicios: ${exercises.length} · sin animación (conservan foto): ${conservar.size}`);

// Referencias literales a /img/exercises/ en el repo (defensa extra).
// Excepción: el propio catálogo src/data/exercises*.ts — sus `image:` son
// justo lo que se deja de usar en los ejercicios con animación.
const REFERENCIAS = /\/img\/exercises\/([A-Za-z0-9._-]+)/g;
const menciones = new Set();
async function barrer(dir) {
  let ent;
  try {
    ent = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of ent) {
    // `android/.../assets/public` es una copia generada del build de la
    // APK (se regenera en cada compilación), no una referencia real.
    if (["node_modules", ".git", ".astro", "dist", "dist-app", "dist-app-web", "release", "animaciones", "android"].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await barrer(full);
    else if (/\.(astro|ts|js|mjs|json|html|css|md|yml|xml|txt)$/i.test(e.name)) {
      if (dir === path.join(ROOT, "src", "data") && /^exercises(-part\d)?\.ts$/.test(e.name)) continue;
      const t = await readFile(full, "utf8").catch(() => "");
      for (const m of t.matchAll(REFERENCIAS)) {
        menciones.add(m[1]);
        if (process.env.DEBUG_REF) console.log(`[ref] ${path.relative(ROOT, full)} → ${m[1]}`);
      }
    }
  }
}
await barrer(ROOT);
const externas = [...menciones].filter((m) => !conservar.has(m));
console.log(`ficheros referenciados fuera del catálogo: ${menciones.size} · conservados además por eso: ${externas.length}`);
for (const m of externas) console.log(`  (referenciado fuera del catálogo) ${m}`);

const enDisco = (await readdir(DIR)).filter((f) => !f.startsWith("."));
const borrar = [];
let bytes = 0;
for (const f of enDisco) {
  const base = f;
  if (conservar.has(base) || menciones.has(base)) continue;
  borrar.push(base);
  bytes += (await stat(path.join(DIR, base))).size;
}

console.log(`\nen disco: ${enDisco.length} · a conservar: ${enDisco.length - borrar.length} · a borrar: ${borrar.length} (${(bytes / 1024 / 1024).toFixed(1)} MB)`);
if (!BORRAR) {
  console.log("\n[ensayo] no se ha borrado nada; repite con --borrar para eliminarlas.");
  console.log("primeras candidatas:");
  for (const f of borrar.slice(0, 20)) console.log("  " + f);
} else {
  const { unlink } = await import("node:fs/promises");
  for (const f of borrar) await unlink(path.join(DIR, f));
  console.log(`\nborradas: ${borrar.length} fotos · quedan ${enDisco.length - borrar.length}`);
}
