/**
 * Reparte los ejercicios en tareas para los agentes de contenido.
 *
 *   node scripts/split-details-tasks.mjs
 *
 * Agrupa por categoría y parte en bloques equilibrados de hasta MAX
 * ejercicios, creando además los JSON de destino vacíos (para que el
 * build siga funcionando mientras se rellenan).
 *
 * El reparto queda en node_modules/.cache/gymriser/tasks.json
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = path.join(ROOT, "node_modules", ".cache", "gymriser");
const DIR = path.join(ROOT, "src", "data", "exercise-details");
const MAX = 14;

const manifest = JSON.parse(await readFile(path.join(CACHE, "exercises-manifest.json"), "utf8"));
const porId = new Map(manifest.map((e) => [e.id, e]));

// Orden de categorías tal y como las muestra la web (orden de aparición).
const orden = [...new Set(manifest.map((e) => e.categoryEs))];
const porCat = new Map(orden.map((c) => [c, []]));
for (const e of manifest) porCat.get(e.categoryEs).push(e.id);

// Datos que necesita el agente para redactar (sin tener que ir a buscarlos).
const resumen = (e) => ({
  id: e.id,
  nameEs: e.nameEs,
  nameEn: e.nameEn,
  categoryEs: e.categoryEs,
  muscleEs: e.muscleEs,
  goalEs: e.goalEs,
  howToEs: e.howToEs,
  howToEn: e.howToEn,
});

const tareas = [];
for (const cat of orden) {
  const ids = porCat.get(cat);
  const n = Math.ceil(ids.length / MAX);
  const tam = Math.ceil(ids.length / n);
  for (let i = 0; i < n; i++) {
    const trozo = ids.slice(i * tam, (i + 1) * tam);
    if (!trozo.length) continue;
    tareas.push({
      file: `d${String(tareas.length + 1).padStart(2, "0")}.json`,
      category: cat,
      label: `${cat} ${i + 1}/${n}`,
      ids: trozo,
      exercises: trozo.map((id) => resumen(porId.get(id))),
    });
  }
}

await mkdir(DIR, { recursive: true });
for (const t of tareas) {
  const ruta = path.join(DIR, t.file);
  try {
    await readFile(ruta, "utf8"); // ya existe: no lo tocamos
  } catch {
    await writeFile(ruta, "[]\n", "utf8");
  }
}

await writeFile(path.join(CACHE, "tasks.json"), JSON.stringify(tareas, null, 1), "utf8");

console.log(`tareas: ${tareas.length}  ejercicios: ${manifest.length}`);
for (const t of tareas) console.log(`  ${t.file}  ${t.label.padEnd(18)} ${t.ids.length}`);
