/**
 * Genera los recursos de la app Android a partir de los assets del sitio:
 *
 *   resources/icon.png    ← public/icons/icon-512.png  (icono de lanzamiento)
 *   resources/splash.png  ← logo sobre fondo oscuro     (pantalla de arranque)
 *
 *   node scripts/generate-app-assets.mjs
 *
 * Después hay que ejecutar `npx capacitor-assets generate --android` para
 * que se apliquen a android/app/src/main/res/mipmap-* y a los splash.
 */
import { mkdir, copyFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RES = path.join(ROOT, "resources");
const FONDO = "#141821";

await mkdir(RES, { recursive: true });

// Icono: se usa tal cual, con su margen de seguridad ya incluido.
await copyFile(
  path.join(ROOT, "public", "icons", "icon-512.png"),
  path.join(RES, "icon.png")
);

// Splash: logo centrado (≈26 % del ancho) sobre el color de superficie.
const logo = await readFile(path.join(ROOT, "public", "logo.svg"));
const size = 2732;
const marca = Math.round(size * 0.26);

await sharp({
  create: {
    width: size,
    height: size,
    channels: 4,
    background: FONDO,
  },
})
  .composite([{ input: logo, density: 300, width: marca, gravity: "centre" }])
  .png()
  .toFile(path.join(RES, "splash.png"));

console.log("resources/icon.png y resources/splash.png generados");
console.log("Ahora: npx capacitor-assets generate --android");
