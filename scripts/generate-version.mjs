/**
 * Genera dist/version.json con la huella del contenido.
 *
 *   node scripts/generate-version.mjs   (tras `astro build`, antes del SW)
 *
 * Lo usa la app Android: al abrir comprueba si el `content` publicado
 * distinta del que trae dentro del APK y, si difiere, la notificación de
 * nueva versión menciona los ejercicios y rutinas que faltan.
 *
 * `content` solo cubre src/data (ejercicios, fichas y rutinas), así que un
 * cambio de estilo o de plantilla no cuenta como contenido nuevo. Los
 * contadores salen de los directorios generados en dist/, que es lo que de
 * verdad se publica.
 */
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Salida del build en curso (web, app o app-web): la fija scripts/build.mjs.
const DIST = path.join(ROOT, process.env.GYMRISER_OUT || "dist");
const DATA = path.join(ROOT, "src", "data");

async function walk(dir, base = dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out;
}

/**
 * Fichas generadas en dist/: cada una tiene su directorio propio. Las
 * páginas de categoría (mujeres.astro, acgym.astro…) también generan
 * directorio en el formato "directory" de Astro, así que se restan tomando
 * los nombres de src/pages en lugar de hardcodearlos.
 */
async function contarFichas(distRel, pagesRel) {
  let dirs;
  try {
    dirs = (await readdir(path.join(DIST, distRel), { withFileTypes: true }))
      .filter((e) => e.isDirectory())
      .map((e) => e.name);
  } catch {
    return 0;
  }

  let paginas = [];
  try {
    paginas = (await readdir(path.join(ROOT, "src", "pages", pagesRel)))
      .filter((f) => f.endsWith(".astro") && f !== "[id].astro")
      .map((f) => f.replace(/\.astro$/, ""));
  } catch {
    /* sin páginas de categoría: todo cuenta como ficha */
  }

  return dirs.filter((d) => !paginas.includes(d)).length;
}

async function main() {
  const files = (await walk(DATA)).sort();
  if (files.length < 10) {
    throw new Error(`Solo ${files.length} ficheros en src/data — ¿build incompleto?`);
  }

  const hash = createHash("sha256");
  for (const rel of files) {
    hash.update(rel);
    hash.update("\0");
    hash.update(await readFile(path.join(DATA, rel)));
    hash.update("\0");
  }

  const out = {
    content: hash.digest("hex").slice(0, 16),
    exercises: await contarFichas("es/exercises", "es/exercises"),
    routines: await contarFichas("es/routines", "es/routines"),
    builtAt: new Date().toISOString(),
  };

  if (!out.exercises || !out.routines) {
    throw new Error(
      `Contadores inválidos (ejercicios=${out.exercises}, rutinas=${out.routines}) — ¿se ejecutó \`astro build\`?`
    );
  }

  await writeFile(
    path.join(DIST, "version.json"),
    JSON.stringify(out, null, 2) + "\n",
    "utf8"
  );
  console.log(
    `version.json · content=${out.content} · ${out.exercises} ejercicios · ${out.routines} rutinas`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
