/**
 * Sella la versión de la app Android nativa en android/gradle.properties.
 *
 *   node scripts/set-android-version.mjs
 *
 * appVersionCode = número de commits del repo (monótono creciente, exigido
 * por Android para poder actualizar la app instalada) y appVersionName =
 * 2.0.<lo mismo>, que es lo que se muestra en Ajustes. La serie mayor
 * cambió con el menú de entrenador (2.0.0).
 *
 * Si no hay historia de git disponible (checkout sin `--depth 0`, contenedor
 * sin git…) se usa GITHUB_RUN_NUMBER como respaldo y se emite una anotación
 * para poder detectarlo desde la API pública.
 */
import { readFile, writeFile, appendFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROPS = path.join(ROOT, "android", "gradle.properties");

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
  const name = "2.0." + code;

  const raw = await readFile(PROPS, "utf8");
  const prev = /^appVersionCode=(.*)$/m.exec(raw)?.[1];

  // Se reescriben solo esas dos claves: el resto de gradle.properties (jvmargs,
  // androidx…) se conserva tal cual.
  const limpio = raw
    .split(/\r?\n/)
    .filter((l) => !/^appVersionCode=/.test(l) && !/^appVersionName=/.test(l))
    .join("\n")
    .replace(/\n*$/, "\n");

  await writeFile(
    PROPS,
    `${limpio}appVersionCode=${code}\nappVersionName=${name}\n`,
    "utf8"
  );

  if (process.env.GITHUB_OUTPUT) {
    await appendFile(
      process.env.GITHUB_OUTPUT,
      `version=${name}\nversionCode=${code}\n`
    );
  }

  console.log(`android/gradle.properties → versionCode ${prev ?? "-"} → ${code} (${src})`);
  console.log(`                             versionName ${name}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
