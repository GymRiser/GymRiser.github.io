/**
 * Compila uno de los tres builds del proyecto:
 *
 *   node scripts/build.mjs          web pública     -> dist/
 *   node scripts/build.mjs app      para el APK     -> dist-app/
 *   node scripts/build.mjs app-web  para publicar   -> dist-app-web/
 *
 * La web pública y la app son dos builds distintos del mismo código (ver
 * astro.config.mjs): así un cambio de la web no se refleja en la app ni al
 * revés, y la web puede servir la app congelada en /app/ sin que cada
 * cambio de contenido obligue a recompilar la APK.
 *
 * Se usa en vez de variables de entorno en package.json porque eso no
 * funciona en Windows.
 */
import { spawnSync } from "node:child_process";
import { readFile, writeFile, readdir, cp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { versionName } from "./version.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const MODOS = {
  web: { MODO: "web", BASE: "/", OUT: "dist" },
  app: { MODO: "app", BASE: "/", OUT: "dist-app" },
  "app-web": { MODO: "app", BASE: "/app/", OUT: "dist-app-web" },
};

const nombre = process.argv[2] || "web";
const cfg = MODOS[nombre];
if (!cfg) {
  console.error(`Modo desconocido: ${nombre} (usa: ${Object.keys(MODOS).join(", ")})`);
  process.exit(1);
}

// Versión de esta compilación: la misma regla que la APK (1.0.<nº de
// commits>, ver scripts/version.mjs), así la PWA publicada en /app/ y la
// app Android del mismo commit muestran el mismo número. Si no hay historia
// de git se queda vacía y las pantallas muestran «—».
let version = "";
try {
  version = versionName();
} catch {
  /* sin versión: no se puede comparar con ninguna publicada */
}

const env = {
  ...process.env,
  GYMRISER_MODO: cfg.MODO,
  GYMRISER_BASE: cfg.BASE,
  GYMRISER_OUT: cfg.OUT,
  // Solo la APK empaqueta las animaciones 3D: la web y la PWA las
  // piden al CDN (ver ExerciseDetail.astro).
  GYMRISER_ANIM_LOCAL: nombre === "app" ? "1" : "",
  PUBLIC_APP_VERSION: version,
};

/** Lanza un comando de npm con el entorno del modo elegido. */
function npm(args) {
  const r = spawnSync(args, { shell: true, cwd: ROOT, env, stdio: "inherit" });
  if (r.status !== 0) {
    console.error(`\nFallo al ejecutar: ${args}`);
    process.exit(r.status || 1);
  }
}

console.log(`\n=== build ${nombre} · modo=${cfg.MODO} base=${cfg.BASE} out=${cfg.OUT} ===\n`);
console.log(`versión · ${version || "(sin historia de git)"}\n`);

npm("npx astro build");

const OUT = path.join(ROOT, cfg.OUT);

// Animaciones 3D de open-exercises-3d (514 WebP, 37,8 MB): solo la APK
// las lleva dentro del paquete para que se muestran sin internet. Están
// fuera de public/ para que ni la web ni la PWA las suban ni las
// precacheen: esas siguen pidiéndolas al CDN.
if (nombre === "app") {
  await cp(path.join(ROOT, "animaciones"), path.join(OUT, "animaciones"), {
    recursive: true,
  });
  console.log("animaciones copiadas · dist-app/animaciones/");
}

// En el build de la app pública hay que reescribir los enlaces internos
// para que apunten a /app/… antes de calcular la caché del service worker.
if (nombre === "app-web") {
  npm("node scripts/app-prefix.mjs");
}

// En la web pública las pantallas de herramientas no existen: se sirven
// en /app/, donde está la versión de la app. Se reescriben como una
// redirección estática para que el contenido de la app no se publique en
// la web (ni aparezca en un buscador), y para que la llegada no dependa
// de JavaScript.
if (nombre === "web") {
  const HERRAMIENTAS = [
    "es/ajustes",
    "es/registro",
    "es/hoy",
    "es/perfil",
    "es/comunidad",
    "en/settings",
    "en/log",
    "en/today",
    "en/profile",
    "en/community",
  ];
  /** Página estática que redirige a la app sin depender de JavaScript. */
  const paginaRedireccion = (lang, destino) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="0;url=${destino}">
<link rel="canonical" href="${destino}">
<meta name="robots" content="noindex">
<title>GymRiser</title>
</head>
<body>
<p><a href="${destino}">GymRiser</a></p>
</body>
</html>
`;
  let redirecciones = 0;
  for (const ruta of HERRAMIENTAS) {
    const destino = `/app/${ruta}/`;
    const lang = ruta.startsWith("es/") ? "es" : "en";
    await writeFile(path.join(OUT, ruta, "index.html"), paginaRedireccion(lang, destino), "utf8");
    redirecciones++;
    // Cada opción del panel es una página propia bajo /es/perfil/… y
    // /en/profile/…: en la web pública se redirige también su contenido.
    const subs = await readdir(path.join(OUT, ruta), { withFileTypes: true }).catch(() => []);
    for (const s of subs.filter((e) => e.isDirectory())) {
      await writeFile(
        path.join(OUT, ruta, s.name, "index.html"),
        paginaRedireccion(lang, `${destino}${s.name}/`),
        "utf8"
      );
      redirecciones++;
    }
  }
  console.log(`redirecciones a /app/: ${redirecciones} pantallas de herramientas`);
}

// El manifest de la app pública (/app/) tiene que declarar un scope que
// empiece por /app/; el de la APK, que se sirve en la raíz, uno que empiece
// por /. La página pública usa además el de /app/, que es donde instala la
// PWA. Se genera aquí para no mantener tres ficheros distintos.
const scopeManifest = nombre === "web" ? "/app/" : cfg.BASE;
const manifest = JSON.parse(
  await readFile(path.join(ROOT, "public", "manifest.webmanifest"), "utf8")
);
manifest.id = scopeManifest;
manifest.start_url = scopeManifest;
manifest.scope = scopeManifest;
if (Array.isArray(manifest.shortcuts)) {
  for (const atajo of manifest.shortcuts) {
    if (typeof atajo.url === "string" && atajo.url.startsWith("/")) {
      atajo.url = atajo.url.startsWith("/app/")
        ? atajo.url
        : scopeManifest.replace(/\/$/, "") + atajo.url;
    }
  }
}
await writeFile(
  path.join(OUT, "manifest.webmanifest"),
  JSON.stringify(manifest, null, 2) + "\n",
  "utf8"
);
console.log(`manifest.webmanifest · scope=${scopeManifest}`);

npm("node scripts/generate-version.mjs");
npm("node scripts/generate-sw.mjs");

console.log(`\n=== build ${nombre} listo en ${cfg.OUT}/ ===`);
