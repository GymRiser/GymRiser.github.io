/**
 * Servidor local del activador: permite probar el menú de entrenador
 * sin desplegar nada.
 *
 *   node backend/local.mjs        →  http://localhost:8787/canjear
 *
 * En desarrollo, src/data/activador.ts está vacío y el módulo
 * `entrenador.ts` usa esta URL cuando `import.meta.env.DEV` es
 * verdadero, así que con el servidor en marcha el código se canjea de
 * verdad (contra este archivo) y una vez activado todo sigue sin red.
 *
 * Los códigos válidos se leen de backend/codigos.json (un objeto con
 * un código por clave); los canjes se guardan en memoria, de modo que
 * al reiniciar el servidor vuelven a estar disponibles. Ese detalle es
 * solo de desarrollo: en producción el control lo hace la base de
 * datos y ahí no se puede repetir un código.
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PUERTO = 8787;
const DIR = path.dirname(fileURLToPath(import.meta.url));

const activarOrigen = (origen) =>
  !origen ||
  origen === "https://localhost" ||
  /^https?:\/\/localhost(:\d+)?$/.test(origen);

const leerCodigos = async () => {
  const conjunto = new Set();
  try {
    const bruto = await readFile(path.join(DIR, "codigos.json"), "utf8");
    for (const clave of Object.keys(JSON.parse(bruto))) {
      conjunto.add(String(clave).trim().toUpperCase());
    }
  } catch {
    conjunto.add("PRUEBA-2026");
  }
  return conjunto;
};

const codigos = await leerCodigos();
const usados = new Set();

const servidor = createServer(async (req, res) => {
  const origen = req.headers.origin || "";
  const cab = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": activarOrigen(origen) ? origen || "*" : "null",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
  };
  const contestar = (datos, status = 200) => {
    res.writeHead(status, cab);
    res.end(JSON.stringify(datos));
  };

  if (req.method === "OPTIONS") {
    res.writeHead(204, cab);
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://localhost:${PUERTO}`);

  if (url.pathname === "/" && req.method === "GET") {
    contestar({
      servicio: "gymriser-activador (local)",
      codigos: codigos.size,
      canjeados: usados.size,
    });
    return;
  }

  if (url.pathname !== "/canjear" || req.method !== "POST") {
    contestar({ ok: false, motivo: "formato" }, 404);
    return;
  }

  let cuerpo = "";
  for await (const trozo of req) cuerpo += trozo;
  let datos;
  try {
    datos = JSON.parse(cuerpo || "{}");
  } catch {
    contestar({ ok: false, motivo: "formato" }, 400);
    return;
  }

  const codigo = String(datos.codigo || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  if (!/^[A-Z0-9][A-Z0-9-]{4,38}$/.test(codigo)) {
    contestar({ ok: false, motivo: "formato" }, 400);
    return;
  }
  if (!codigos.has(codigo)) {
    contestar({ ok: false, motivo: "invalido" });
    return;
  }
  if (usados.has(codigo)) {
    contestar({ ok: false, motivo: "usado" });
    return;
  }
  usados.add(codigo);
  console.log(`[activador] código canjeado: ${codigo} (equipo ${datos.equipo || "-"})`);
  contestar({ ok: true });
});

servidor.listen(PUERTO, () => {
  console.log(`Activador local en http://localhost:${PUERTO}/canjear`);
  console.log(`Códigos válidos: ${[...codigos].join(", ") || "(ninguno)"}`);
});
