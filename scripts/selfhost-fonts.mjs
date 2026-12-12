/**
 * Descarga las tipografías de Google Fonts y las aloja localmente en
 * public/fonts/, generando un CSS con las mismas reglas @font-face.
 *
 *   node scripts/selfhost-fonts.mjs
 *
 * Elimina el último dominio externo del sitio (fonts.googleapis.com /
 * fonts.gstatic.com) y permite precachear las fuentes en el service worker.
 *
 * DM Sans es una fuente variable: Google sirve el MISMO archivo woff2 para
 * 400/600/700. Por eso los ficheros se deduplican por URL y cada peso
 * apunta al mismo archivo, conservando las declaraciones de peso originales
 * (idénticas a las de Google, renderizado garantizado igual).
 */
import { mkdir, writeFile, readdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "fonts");

// Mismo navegador para que Google sirva woff2 en lugar de ttf.
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const CSS_URL =
  "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;600;700&display=swap";

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 24);

async function main() {
  const res = await fetch(CSS_URL, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Google Fonts respondió ${res.status}`);
  const css = await res.text();

  if (!css.includes("woff2")) {
    throw new Error("No se recibió CSS con woff2 (UA no soportado?)");
  }

  await mkdir(OUT, { recursive: true });

  const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*\{[^}]*\})/g)];
  if (!blocks.length) throw new Error("No se encontraron bloques @font-face");

  /** url -> nombre de fichero (deduplica fuentes variables) */
  const byUrl = new Map();
  let outCss = "/* Generado por scripts/selfhost-fonts.mjs — no editar a mano. */\n";

  for (const [, subset, block] of blocks) {
    const family = /font-family:\s*'([^']+)'/.exec(block)?.[1];
    const weight = /font-weight:\s*(\d+)/.exec(block)?.[1] ?? "400";
    const url = /url\((https:\/\/[^)]+\.woff2)\)/.exec(block)?.[1];
    const range = /unicode-range:\s*([^;]+);/.exec(block)?.[1]?.trim();
    if (!family || !url) continue;

    let name = byUrl.get(url);
    if (!name) {
      const digest = createHash("sha256").update(url).digest("hex").slice(0, 8);
      name = `${slug(family)}-${subset}-${digest}.woff2`;
      const fontRes = await fetch(url, { headers: { "User-Agent": UA } });
      if (!fontRes.ok) throw new Error(`${url} → ${fontRes.status}`);
      const buf = Buffer.from(await fontRes.arrayBuffer());
      await writeFile(path.join(OUT, name), buf);
      byUrl.set(url, name);
      console.log(`  ${name.padEnd(36)} ${family} ${subset}  ${(buf.length / 1024).toFixed(1)} KB`);
    } else {
      console.log(`  ${name.padEnd(36)} ${family} ${subset}  (reutiliza, fuente variable)`);
    }

    outCss += `
@font-face {
  font-family: '${family}';
  font-style: normal;
  font-weight: ${weight};
  font-display: swap;
  src: url('/fonts/${name}') format('woff2');
${range ? `  unicode-range: ${range};\n` : ""}}
`;
  }

  await writeFile(path.join(OUT, "fonts.css"), outCss);

  const files = (await readdir(OUT)).filter((f) => f.endsWith(".woff2"));
  let total = 0;
  for (const f of files) total += (await stat(path.join(OUT, f))).size;

  console.log(`\n${files.length} ficheros · ${(total / 1024).toFixed(1)} KB → public/fonts/`);
  console.log(`${byUrl.size} fuentes distintas (${blocks.length} declaraciones @font-face)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
