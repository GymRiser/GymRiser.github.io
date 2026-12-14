/**
 * Extrae el catálogo de ejercicios a JSON para repartir el trabajo de
 * contenido entre los agentes y para las comprobaciones de cobertura.
 *
 *   node scripts/build-exercises-manifest.mjs
 *
 * Usa el servidor de Vite en modo SSR (configFile:false) para cargar
 * src/data/exercises.ts: resuelve los imports sin extensión y transpila
 * el TS, cosas que Node puro no hace.
 */
import { createServer } from "vite";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "node_modules", ".cache", "gymriser", "exercises-manifest.json");

const server = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: "silent",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});

try {
  const mod = await server.ssrLoadModule("/src/data/exercises.ts");
  const exercises = mod.exercises;
  if (!Array.isArray(exercises) || exercises.length < 200) {
    throw new Error(`catálogo sospechoso: ${exercises?.length}`);
  }

  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(exercises, null, 1), "utf8");

  const porCat = {};
  for (const e of exercises) porCat[e.categoryEs] = (porCat[e.categoryEs] || 0) + 1;

  const ids = new Set(exercises.map((e) => e.id));
  console.log(`ejercicios: ${exercises.length}  ids únicos: ${ids.size}`);
  console.log(JSON.stringify(porCat, null, 1));
  console.log(`manifest: ${OUT}`);
} finally {
  await server.close();
}
