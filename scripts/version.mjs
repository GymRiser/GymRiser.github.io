/**
 * Versión de la app: `1.0.<nº de commits>`.
 *
 * La misma regla tiene que servir para las dos formas de distribuirse, para
 * que la APK y la PWA publicada en /app/ muestren siempre el mismo número:
 *
 *   - scripts/set-android-version.mjs la sella en android/gradle.properties
 *     (es la que lee la app Android con App.getInfo());
 *   - scripts/build.mjs la exporta como PUBLIC_APP_VERSION, con la que
 *     «Acerca de» y «Actualizar» rellenan la versión en la web y en la PWA.
 *
 * Como las dos compilaciones salen del mismo commit (las hace el mismo flujo
 * de Android), el número es idéntico.
 *
 * Si no hay historia de git (checkout con `--depth 0`, contenedor sin git…)
 * se usa GITHUB_RUN_NUMBER como respaldo y se emite una anotación para poder
 * detectarlo desde la API pública.
 */
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Nº de commits del repo (lo que Android exige monótono creciente). */
export function versionCode() {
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
    "No se pudo calcular la versión (ni historia de git ni GITHUB_RUN_NUMBER)."
  );
}

/** `1.0.<code>`: la misma forma que versionName de la APK. */
export function versionName() {
  return "1.0." + versionCode().code;
}
