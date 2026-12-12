/**
 * Sella la versión de la app Android en twa/twa-manifest.json.
 *
 *   node scripts/set-twa-version.mjs
 *
 * appVersionCode = número de commits del repo (monótono creciente, exigido
 * por Android para poder actualizar la app instalada) y appVersion = lo mismo
 * como cadena, que es lo que se muestra en Ajustes.
 *
 * Si no hay historia de git disponible (checkout sin `--depth 0`, contenedor
 * sin git…) se usa GITHUB_RUN_NUMBER como respaldo.
 */
import { readFile, writeFile, appendFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = path.join(ROOT, "twa", "twa-manifest.json");

function versionCode() {
  try {
    const out = execFileSync("git", ["rev-list", "--count", "HEAD"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    const n = Number.parseInt(out, 10);
    if (Number.isInteger(n) && n > 0) return { code: n, src: "git rev-list" };
    throw new Error(out || "sin salida");
  } catch (err) {
    // Se emite como anotación para poder detectarlo desde la API pública.
    console.log(
      "::warning::git rev-list --count HEAD falló (" +
        String(err && err.message ? err.message : err).split("\n")[0] +
        "); se usará el nº de run"
    );
  }

  const run = Number.parseInt(process.env.GITHUB_RUN_NUMBER ?? "", 10);
  if (Number.isInteger(run) && run > 0) {
    return { code: run, src: "GITHUB_RUN_NUMBER" };
  }

  throw new Error(
    "No se pudo calcular appVersionCode (ni historia de git ni GITHUB_RUN_NUMBER)."
  );
}

async function main() {
  const { code, src } = versionCode();

  const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
  const prev = manifest.appVersionCode;

  // Android exige versionCode estrictamente creciente entre actualizaciones.
  manifest.appVersionCode = code;
  manifest.appVersion = "1.0." + code;

  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  // El workflow la usa para nombrar el APK y el artefacto.
  if (process.env.GITHUB_OUTPUT) {
    await appendFile(process.env.GITHUB_OUTPUT, `version=${manifest.appVersion}\n`);
  }

  console.log(`twa/twa-manifest.json → versionCode ${prev} → ${code} (${src})`);
  console.log(`                        versionName ${manifest.appVersion}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
