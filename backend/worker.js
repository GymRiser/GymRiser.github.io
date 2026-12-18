/**
 * Activador de códigos del menú de entrenador de GymRiser.
 *
 * Servicio mínimo para Cloudflare Workers con D1 (SQLite). Recibe
 *
 *     POST /canjear  { "codigo": "XXXX-XXXX", "equipo": "<id>" }
 *
 * y contesta `{ "ok": true }` o `{ "ok": false, "motivo" }` con
 * `motivo` igual a `formato`, `invalido` o `usado`. El control de «una
 * sola vez» lo hace la base de datos: `canjes.codigo` es clave
 * primaria, así que la segunda inserción del mismo código falla.
 *
 * Despliegue: ver backend/README.md
 */

/** Orígenes desde los que se puede canjear un código. */
const permitido = (origen) =>
  !origen ||
  origen === "https://gymriser.github.io" ||
  origen === "https://localhost" ||
  /^http:\/\/localhost(:\d+)?$/.test(origen);

const contestar = (datos, status, origen) =>
  new Response(JSON.stringify(datos), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": permitido(origen) ? origen || "*" : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Cache-Control": "no-store",
    },
  });

export default {
  async fetch(req, env) {
    const origen = req.headers.get("Origin") || "";
    if (req.method === "OPTIONS") return contestar({}, 204, origen);
    if (!permitido(origen)) return contestar({ ok: false, motivo: "origen" }, 403, origen);

    const url = new URL(req.url);
    if (url.pathname !== "/canjear" || req.method !== "POST") {
      return contestar({ ok: false, motivo: "formato" }, 404, origen);
    }

    let cuerpo;
    try {
      cuerpo = await req.json();
    } catch {
      return contestar({ ok: false, motivo: "formato" }, 400, origen);
    }
    const codigo = String(cuerpo?.codigo || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
    if (!/^[A-Z0-9][A-Z0-9-]{4,38}$/.test(codigo)) {
      return contestar({ ok: false, motivo: "formato" }, 400, origen);
    }
    const equipo = String(cuerpo?.equipo || "").slice(0, 64);

    const activo = await env.D1.prepare(
      "SELECT 1 FROM codigos WHERE codigo = ?1 AND activo = 1"
    )
      .bind(codigo)
      .first();
    if (!activo) return contestar({ ok: false, motivo: "invalido" }, 200, origen);

    try {
      const r = await env.D1.prepare(
        "INSERT INTO canjes (codigo, equipo) VALUES (?1, ?2)"
      )
        .bind(codigo, equipo)
        .run();
      if (r && r.meta && r.meta.changes === 0) {
        return contestar({ ok: false, motivo: "usado" }, 200, origen);
      }
    } catch {
      // Clave primaria duplicada: el código ya se canjeó antes.
      return contestar({ ok: false, motivo: "usado" }, 200, origen);
    }

    return contestar({ ok: true }, 200, origen);
  },
};
