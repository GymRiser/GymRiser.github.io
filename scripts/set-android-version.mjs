/**
 * Sella la versión de la app Android nativa en android/gradle.properties.
 *
 *   node scripts/set-android-version.mjs
 *
 * appVersionCode = número de commits del repo (monótono creciente, exigido
 * por Android para poder actualizar la app instalada) y appVersionName =
 * 1.0.<lo mismo>, que es lo que se muestra en Ajustes.
 *
 * El número sale de scripts/version.mjs, el mismo que usa el build web/PWA
 * (PUBLIC_APP_VERSION): APK y PWA se compilan del mismo commit y muestran la
 * misma versión.
 */
import { readFile, writeFile, appendFile } from "node:fs/promises";
import path from "node:path";
import { versionCode, ROOT } from "./version.mjs";

const PROPS = path.join(ROOT, "android", "gradle.properties");

async function main() {
  const { code, src } = versionCode();
  const name = "1.0." + code;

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
