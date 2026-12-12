/**
 * Genera los iconos de la PWA/app Android a partir de public/logo.svg.
 *
 *   node scripts/generate-icons.mjs
 *
 * Salida en public/icons/:
 *   icon-192.png / icon-512.png   propósito "any"
 *   maskable-512.png              propósito "maskable" (reserva el 80% central)
 *   monochrome-192.png            propósito "monochrome" (notificaciones)
 *
 * La caja real del logo en el viewBox 0 0 64 64 es x:[3,61] y:[9.75,49],
 * es decir centro (32, 29.375) y radio máximo 35.0. La zona segura de un
 * icono maskable tiene radio 0.4*64 = 25.6, por eso la escala nunca supera
 * 25.6/35.0 = 0.731.
 */
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "public", "logo.svg");
const OUT = path.join(ROOT, "public", "icons");

const BG = "#141821"; // --surface
const GOLD = "#f2b705"; // --accent
const WHITE = "#ffffff";

const CENTER = { x: 32, y: 29.375 };
const MAX_R = 35.0;
const SAFE_R = 25.6; // 0.4 * 64

async function main() {
  const raw = await readFile(SRC, "utf8");
  const inner = raw
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .trim();

  if (!inner.includes("#f2b705")) {
    throw new Error("No se encontró el color del logo en logo.svg");
  }

  const svgFor = (size, scale, { background, color }) => {
    const art = inner.replaceAll("#f2b705", color);
    const bg = background ? `<rect width="64" height="64" fill="${background}"/>` : "";
    const t = `translate(${CENTER.x},${CENTER.y}) scale(${scale}) translate(${-CENTER.x},${-CENTER.y})`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
${bg}
<g transform="${t}">${art}</g>
</svg>`;
  };

  const anyScale = 0.7; // radio 24.5 < 25.6
  const maskableScale = 0.62; // radio 21.7, margen extra bajo la máscara
  const monoScale = 0.7;

  const targets = [
    ["icon-192.png", 192, anyScale, { background: BG, color: GOLD }],
    ["icon-512.png", 512, anyScale, { background: BG, color: GOLD }],
    ["maskable-512.png", 512, maskableScale, { background: BG, color: GOLD }],
    ["monochrome-192.png", 192, monoScale, { background: null, color: WHITE }],
  ];

  await mkdir(OUT, { recursive: true });

  for (const [name, size, scale, opts] of targets) {
    const svg = svgFor(size, scale, opts);
    const dest = path.join(OUT, name);
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(dest);
    const meta = await sharp(dest).metadata();
    console.log(
      `  ${name.padEnd(22)} ${meta.width}x${meta.height}  escala=${scale}` +
        `  (radio ${(MAX_R * scale).toFixed(1)}/64)`
    );
  }

  // Hoja de contactos para revisión visual en el navegador.
  const sheet = `<!doctype html><meta charset="utf-8"><title>Iconos PWA</title>
<style>
 body{background:#141821;color:#a9b3c9;font:14px system-ui;padding:32px}
 h1{color:#f2b705;font-size:20px} .row{display:flex;gap:24px;align-items:flex-end;flex-wrap:wrap;margin:18px 0}
 .cell{text-align:center} .cell img{background:#000;display:block;border-radius:12px}
 .cell small{display:block;margin-top:8px;font-size:11px}
 .dark{background:#f2b705!important;border-radius:12px;padding:16px}
</style>
<h1>Iconos GymRiser</h1>
<div class="row">
 ${targets
   .map(
     ([n, s]) =>
       `<div class="cell"><img src="/icons/${n}" width="${Math.min(s, 160)}" height="${Math.min(
         s,
         160
       )}"><small>${n}</small></div>`
   )
   .join("")}
</div>
<h1>Sobre fondo dorado (prueba de contraste)</h1>
<div class="row dark">
 ${targets
   .filter(([n]) => n !== "monochrome-192.png")
   .map(
     ([n, s]) =>
       `<div class="cell"><img src="/icons/${n}" width="${Math.min(s, 160)}" height="${Math.min(
         s,
         160
       )}"><small>${n}</small></div>`
   )
   .join("")}
</div>`;
  await writeFile(path.join(ROOT, "public", "_icons.html"), sheet);
  console.log("\nGenerados en public/icons/  (revisión: public/_icons.html)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
