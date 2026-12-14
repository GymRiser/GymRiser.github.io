/**
 * Comprobación de la ficha ampliada de ejercicios.
 *
 *   node scripts/check-details.mjs             # todo
 *   node scripts/check-details.mjs d01 d02     # solo esos ficheros
 *
 * Comprueba: JSON válido, ids existentes y únicos, claves completas, sin
 * arrays vacíos, idiomas es/en completos y vocabulario de nivel válido.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "src", "data", "exercise-details");
const MANIFEST = path.join(ROOT, "node_modules", ".cache", "gymriser", "exercises-manifest.json");

const CLAVES = [
  "id",
  "equipmentEs", "equipmentEn",
  "levelEs", "levelEn",
  "techniqueEs", "techniqueEn",
  "mistakesEs", "mistakesEn",
  "risksEs", "risksEn",
  "beginnerEs", "beginnerEn",
  "tipsEs", "tipsEn",
  "variationsEs", "variationsEn",
];

const ARRAYS = [
  "techniqueEs", "techniqueEn",
  "mistakesEs", "mistakesEn",
  "risksEs", "risksEn",
  "beginnerEs", "beginnerEn",
  "tipsEs", "tipsEn",
  "variationsEs", "variationsEn",
];

const TEXTOS = [
  "equipmentEs", "equipmentEn",
  "levelEs", "levelEn",
];

const NIVELES = {
  levelEs: ["Inicial", "Intermedio", "Avanzado"],
  levelEn: ["Beginner", "Intermediate", "Advanced"],
};

const MIN = { technique: 4, mistakes: 3, risks: 2, beginner: 2, tips: 3, variations: 3 };

const errores = [];
const notas = [];
const solo = process.argv.slice(2);

const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
const idsValidos = new Set(manifest.map((e) => e.id));

const ficheros = (await readdir(DIR))
  .filter((f) => f.endsWith(".json"))
  .filter((f) => !solo.length || solo.some((s) => f.startsWith(s)))
  .sort();

if (!ficheros.length) {
  console.error("No hay ficheros que comprobar.");
  process.exit(1);
}

const vistas = new Map();

for (const fichero of ficheros) {
  const ruta = path.join(DIR, fichero);
  let datos;
  try {
    datos = JSON.parse(await readFile(ruta, "utf8"));
  } catch (e) {
    errores.push(`${fichero}: JSON inválido → ${e.message}`);
    continue;
  }
  if (!Array.isArray(datos)) {
    errores.push(`${fichero}: la raíz debe ser un array`);
    continue;
  }

  for (const [i, d] of datos.entries()) {
    const quien = `${fichero}[${i}]${d && d.id ? " " + d.id : ""}`;

    if (!d || typeof d !== "object") {
      errores.push(`${quien}: no es un objeto`);
      continue;
    }
    if (typeof d.id !== "string" || !d.id) {
      errores.push(`${quien}: falta id`);
      continue;
    }
    if (!idsValidos.has(d.id)) {
      errores.push(`${quien}: el id no existe en exercises.ts`);
    }
    if (vistas.has(d.id)) {
      errores.push(`${quien}: id repetido (también en ${vistas.get(d.id)})`);
    } else {
      vistas.set(d.id, fichero);
    }

    for (const k of CLAVES) {
      if (!(k in d)) errores.push(`${quien}: falta la clave "${k}"`);
    }
    for (const k of Object.keys(d)) {
      if (!CLAVES.includes(k)) errores.push(`${quien}: clave desconocida "${k}"`);
    }

    for (const k of TEXTOS) {
      if (k in d && (typeof d[k] !== "string" || !d[k].trim())) {
        errores.push(`${quien}: "${k}" debe ser texto no vacío`);
      }
      if (k in d && typeof d[k] === "string" && d[k].length > 220) {
        errores.push(`${quien}: "${k}" demasiado largo (${d[k].length} car.)`);
      }
    }

    for (const [k, permitidos] of Object.entries(NIVELES)) {
      if (k in d && !permitidos.includes(d[k])) {
        errores.push(`${quien}: "${k}" = "${d[k]}" fuera de ${permitidos.join("/")}`);
      }
    }

    for (const k of ARRAYS) {
      if (!(k in d)) continue;
      const v = d[k];
      if (!Array.isArray(v) || !v.length) {
        errores.push(`${quien}: "${k}" debe ser un array con contenido`);
        continue;
      }
      for (const [j, item] of v.entries()) {
        if (typeof item !== "string" || !item.trim()) {
          errores.push(`${quien}: "${k}[${j}]" vacío o no es texto`);
        } else if (item.length > 240) {
          errores.push(`${quien}: "${k}[${j}]" demasiado largo (${item.length} car.)`);
        }
      }
      const minimo =
        k.startsWith("technique") ? MIN.technique :
        k.startsWith("mistakes") ? MIN.mistakes :
        k.startsWith("risks") ? MIN.risks :
        k.startsWith("beginner") ? MIN.beginner :
        k.startsWith("tips") ? MIN.tips : MIN.variations;
      if (v.length < minimo) {
        errores.push(`${quien}: "${k}" tiene ${v.length} y el mínimo es ${minimo}`);
      }
      // El espejo ES/EN debe tener el mismo número de puntos.
      const otro = k.endsWith("Es") ? k.slice(0, -2) + "En" : k.slice(0, -2) + "Es";
      if (otro in d && Array.isArray(d[otro]) && Array.isArray(v) && d[otro].length !== v.length) {
        errores.push(`${quien}: "${k}" (${v.length}) y "${otro}" (${d[otro].length}) no coinciden`);
      }
    }

    // Español sin restos de inglés evidentes en los bloques ES.
    for (const k of CLAVES.filter((c) => c.endsWith("Es") && c !== "id")) {
      const val = d[k];
      const textos = Array.isArray(val) ? val : [val];
      for (const t of textos) {
        if (typeof t !== "string") continue;
        if (/\b(the|and|with|your|you|this|that|from)\b/i.test(t) && !/\b(set|rep|reps|tempo|core|warm|cool|drop|super|cable|bar|bench|squat|deadlift|curl|press|row|pull|push)\b/i.test(t)) {
          notas.push(`${quien}: "${k}" contiene inglés → "${t.slice(0, 70)}"`);
        }
      }
    }
  }
}

const cubiertos = vistas.size;
console.log(`ficheros: ${ficheros.length}   ejercicios con ficha: ${cubiertos}/${idsValidos.size}`);

if (notas.length) {
  console.log(`\nAVISOS (${notas.length}):`);
  for (const n of notas.slice(0, 25)) console.log("  · " + n);
}

if (errores.length) {
  console.log(`\nERRORES (${errores.length}):`);
  for (const e of errores.slice(0, 60)) console.log("  ✗ " + e);
  if (errores.length > 60) console.log(`  … y ${errores.length - 60} más`);
  process.exit(1);
}

console.log("\nTODO CORRECTO");
