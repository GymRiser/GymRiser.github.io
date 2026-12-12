/* GymRiser service worker.
 *
 * Plantilla leída por scripts/generate-sw.mjs, que sustituye aquí mismo los
 * marcadores de build y de precache y escribe el resultado en dist/sw.js.
 * OJO: ese script reemplaza TODAS las apariciones; si este comentario
 * volviera a contener los marcadores literales, el reemplazo se comería
 * esta línea y el código de abajo quedaría sin sustituir (el SW moriría
 * con un ReferenceError y no habría modo offline en absoluto).
 *
 * Estrategia:
 *   - install : se precachea TODO el sitio. Si un archivo no cambió respecto
 *               al build anterior (mismo hash) se copia de la caché vieja sin
 *               pasar por la red, así un deploy solo descarga lo que cambió.
 *   - activate: se borran las cachés de builds anteriores y se toma el control.
 *   - fetch   : cache-first para todo el mismo origen, con cadena de
 *               resolución para navegaciones (/es  → /es/ → /es/index.html)
 *               y página de respaldo si algo se queda sin caché.
 */
"use strict";

const BUILD = "__BUILD__";
const CACHE = "gymriser-" + BUILD;
const META = "gymriser-meta";
const RUNTIME = "gymriser-runtime";
const PRECACHE = __PRECACHE__; // [{ url, hash }]

const CONCURRENCY = 8;
const RETRIES = 3;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache());
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(activate());
});

async function activate() {
  const keep = new Set([CACHE, META, RUNTIME]);
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((n) => n.startsWith("gymriser-") && !keep.has(n))
      .map((n) => caches.delete(n))
  );
  await self.clients.claim();
}

/* ------------------------------------------------------------------ install */

async function findOldCache() {
  const names = await caches.keys();
  const old = names.filter(
    (n) => n.startsWith("gymriser-") && n !== CACHE && n !== META && n !== RUNTIME
  );
  if (!old.length) return null;
  return caches.open(old[old.length - 1]);
}

async function readMeta() {
  try {
    const res = await (await caches.open(META)).match("meta");
    return res ? await res.json() : {};
  } catch (err) {
    return {};
  }
}

async function writeMeta(map) {
  try {
    await (await caches.open(META)).put(
      "meta",
      new Response(JSON.stringify(map), {
        headers: { "Content-Type": "application/json" },
      })
    );
  } catch (err) {
    /* la meta es una optimización, no esencial */
  }
}

async function precache() {
  const cache = await caches.open(CACHE);
  const oldCache = await findOldCache();
  const oldMeta = oldCache ? await readMeta() : {};
  const newMeta = {};
  const errors = [];
  let reused = 0;
  let fetched = 0;

  const queue = PRECACHE.slice();

  async function worker() {
    for (;;) {
      const item = queue.shift();
      if (!item) return;
      newMeta[item.url] = item.hash;
      try {
        // 1) Sin red si el contenido es idéntico al del build anterior.
        if (oldCache && oldMeta[item.url] === item.hash) {
          const hit = await oldCache.match(item.url, { ignoreVary: true });
          if (hit) {
            await cache.put(item.url, hit);
            reused++;
            continue;
          }
        }

        // 2) Descargar, con reintentos.
        let failure = null;
        for (let attempt = 0; attempt < RETRIES; attempt++) {
          try {
            const res = await fetch(item.url, { cache: "no-cache" });
            if (!res.ok) throw new Error("HTTP " + res.status);
            await cache.put(item.url, res);
            fetched++;
            failure = null;
            break;
          } catch (err) {
            failure = err;
            if (attempt < RETRIES - 1) await sleep(300 * (attempt + 1));
          }
        }
        if (failure) throw failure;
      } catch (err) {
        errors.push(item.url + " (" + (err && err.message ? err.message : err) + ")");
      }
    }
  }

  const workers = Math.max(1, Math.min(CONCURRENCY, PRECACHE.length));
  await Promise.all(Array.from({ length: workers }, worker));

  if (errors.length) {
    throw new Error(
      "Precache incompleto: " +
        errors.length +
        "/" +
        PRECACHE.length +
        " fallos. Ej: " +
        errors.slice(0, 3).join(", ")
    );
  }

  await writeMeta(newMeta);
  // reused/fetched solo se ven si se abre DevTools antes de cerrar la pestaña.
  void reused;
  void fetched;
}

/* --------------------------------------------------------------------- fetch */

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  // Recursos de otro origen (analítica, embeds): comportamiento normal.
  if (new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(handle(req));
});

async function handle(req) {
  const cache = await caches.open(CACHE);
  const url = new URL(req.url);
  const isNav = req.mode === "navigate";

  const keys = [url.pathname + url.search];
  if (url.search) keys.push(url.pathname);

  if (isNav) {
    if (url.pathname.endsWith("/")) {
      keys.push(url.pathname + "index.html");
    } else {
      keys.push(url.pathname + "/", url.pathname.replace(/\/?$/, "/index.html"));
    }
  }

  for (const key of keys) {
    const hit = await cache.match(key, { ignoreVary: true });
    if (hit) return hit;
  }

  try {
    const res = await fetch(req);
    if (res && res.ok && res.type === "basic") {
      cache.put(keys[0], res.clone()).catch(() => {});
    }
    return res;
  } catch (err) {
    if (isNav) {
      const fallback =
        (await cache.match("/es/index.html", { ignoreVary: true })) ||
        (await cache.match("/es/", { ignoreVary: true }));
      if (fallback) return fallback;
    }
    return Response.error();
  }
}
