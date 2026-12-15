/**
 * Comprobación del catálogo de rutinas.
 *
 *   node scripts/check-routines.mjs
 *
 * Carga src/data/routines.ts (vite resuelve el TS y los imports sin
 * extensión) y valida la estructura de cada rutina: ids únicos, niveles y
 * audiencias del vocabulario, días coincidentes con daysPerWeek, ejercicios
 * completos en ES e imágenes que existen en public/.
 */
import { createServer } from "vite";
import { access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const AUDIENCIAS = {
  Hombres: "Men",
  Mujeres: "Women",
  Mixtas: "Mixed",
};
const NIVELES_ES = ["Principiante", "Intermedio", "Avanzado", "Principiante–Intermedio", "Intermedio–Avanzado"];
const NIVELES_EN = ["Beginner", "Intermediate", "Advanced", "Beginner–Intermediate", "Intermediate–Advanced"];
const DIAS = [3, 4, 5];

const errores = [];
const notas = [];

const server = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: "silent",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});

try {
  const mod = await server.ssrLoadModule("/src/data/routines.ts");
  const routines = mod.routines;
  if (!Array.isArray(routines)) throw new Error("routines no es un array");

  const ids = new Map();
  const porAudiencia = {};

  for (const [i, r] of routines.entries()) {
    const q = r?.id ? `#${r.id}` : `routines[${i}]`;

    if (!r || typeof r !== "object") { errores.push(`${q}: no es un objeto`); continue; }
    if (typeof r.id !== "string" || !r.id) { errores.push(`${q}: falta id`); continue; }
    if (ids.has(r.id)) errores.push(`${q}: id repetido (también en #${ids.get(r.id)})`);
    else ids.set(r.id, r.id);

    for (const k of ["titleEs", "titleEn", "goalEs", "goalEn"]) {
      if (typeof r[k] !== "string" || !r[k].trim()) errores.push(`${q}: "${k}" vacío`);
    }
    if (!NIVELES_ES.includes(r.levelEs)) errores.push(`${q}: levelEs "${r.levelEs}" fuera de vocabulario`);
    if (!NIVELES_EN.includes(r.levelEn)) errores.push(`${q}: levelEn "${r.levelEn}" fuera de vocabulario`);
    if (!(r.audienceEs in AUDIENCIAS)) errores.push(`${q}: audienceEs "${r.audienceEs}" desconocido`);
    else if (AUDIENCIAS[r.audienceEs] !== r.audienceEn) {
      errores.push(`${q}: audienceEn "${r.audienceEn}" no corresponde a "${r.audienceEs}"`);
    }
    porAudiencia[r.audienceEs] = (porAudiencia[r.audienceEs] || 0) + 1;

    if (!DIAS.includes(r.daysPerWeek)) errores.push(`${q}: daysPerWeek ${r.daysPerWeek} fuera de 3/4/5`);
    if (!Array.isArray(r.days) || !r.days.length) { errores.push(`${q}: sin días`); continue; }
    if (r.daysPerWeek !== r.days.length) {
      errores.push(`${q}: daysPerWeek ${r.daysPerWeek} pero ${r.days.length} días`);
    }

    if (typeof r.image !== "string" || !r.image.startsWith("/img/routines/")) {
      errores.push(`${q}: image "${r.image}" no apunta a /img/routines/`);
    } else {
      try { await access(path.join(ROOT, "public", r.image)); }
      catch { errores.push(`${q}: no existe public${r.image}`); }
    }

    for (const [j, day] of r.days.entries()) {
      const d = `${q} día ${j + 1}`;
      if (typeof day.titleEs !== "string" || !day.titleEs.trim()) errores.push(`${d}: titleEs vacío`);
      if (typeof day.titleEn !== "string" || !day.titleEn.trim()) errores.push(`${d}: titleEn vacío`);
      if (!Array.isArray(day.exercises) || !day.exercises.length) { errores.push(`${d}: sin ejercicios`); continue; }
      if (day.exercises.length < 3 || day.exercises.length > 7) {
        notas.push(`${d}: ${day.exercises.length} ejercicios (habitual: 3-7)`);
      }
      for (const [k, ex] of day.exercises.entries()) {
        if (typeof ex.nameEs !== "string" || !ex.nameEs.trim()) errores.push(`${d} ej. ${k + 1}: nameEs vacío`);
        if (typeof ex.nameEn !== "string" || !ex.nameEn.trim()) errores.push(`${d} ej. ${k + 1}: nameEn vacío`);
        if (ex.detailEs != null && typeof ex.detailEs !== "string") errores.push(`${d} ej. ${k + 1}: detailEs no es texto`);
        if (ex.detailEn != null && typeof ex.detailEn !== "string") errores.push(`${d} ej. ${k + 1}: detailEn no es texto`);
      }
    }
  }

  console.log(`rutinas: ${routines.length}`);
  console.log(JSON.stringify(porAudiencia, null, 1));

  // Contraste con lo que muestran las páginas (excluye ACGYM).
  const visibles = {
    mujeres: routines.filter((r) => r.audienceEs === "Mujeres" && !r.id.startsWith("acgym")).length,
    mixtas: routines.filter((r) => r.audienceEs === "Mixtas" && !r.id.startsWith("acgym")).length,
    hombres: routines.filter((r) => r.audienceEs === "Hombres" && !r.id.startsWith("acgym")).length,
  };
  console.log("visibles en catálogo:", JSON.stringify(visibles));

  if (notas.length) {
    console.log(`\nAVISOS (${notas.length}):`);
    for (const n of notas.slice(0, 20)) console.log("  · " + n);
  }
  if (errores.length) {
    console.log(`\nERRORES (${errores.length}):`);
    for (const e of errores.slice(0, 60)) console.log("  ✗ " + e);
    process.exitCode = 1;
  } else {
    console.log("\nTODO CORRECTO");
  }
} finally {
  await server.close();
}
