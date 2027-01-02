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
 *   - fetch   : las NAVEGACIONES (HTML) van primero por la red con una espera
 *               máxima: así un deploy se ve al instante sin borrar caché del
 *               navegador. Si no hay red (o va lenta) se cae a la caché del
 *               build anterior, que es lo que mantiene el modo offline.
 *               El resto de recursos (CSS, JS con hash, imágenes, fuentes)
 *               sigue en cache-first: al llevar hash en el nombre nunca se
 *               sirve nada viejo.
 *               Cadena de resolución para navegaciones (/es → /es/ →
 *               /es/index.html) y página de respaldo si algo se queda sin
 *               caché.
 */
"use strict";

const BUILD = "__BUILD__";
// Prefijo de las URLs en este build: "/" en la web pública y en la APK,
// "/app/" en la app publicada dentro de la propia web.
const BASE = "__BASE__";
// La web pública y la app publicada en /app/ conviven en el mismo origen,
// cada una con su worker: los nombres de caché llevan un sufijo para que
// no se borren la una a la otra al activarse. OJO: el sufijo va sin guion
// ("gymriserapp-", no "gymriser-app-"), porque el worker de la web borra
// todo lo que empiece por "gymriser-" y se comería la caché de la app.
const SUFIJO = BASE === "/app/" ? "app" : "";
const PREFIJO = "gymriser" + SUFIJO + "-";
const CACHE = PREFIJO + BUILD;
const META = PREFIJO + "meta";
const RUNTIME = PREFIJO + "runtime";
// Animaciones 3D de open-exercises-3d servidas por jsDelivr: caché aparte
// que sobrevive a los deploys (son archivos versionados por tag en el CDN,
// no hace falta revalidarlos en cada build).
const CDN = PREFIJO + "cdn";
const PRECACHE = __PRECACHE__; // [{ url, hash }]

const CONCURRENCY = 8;
const RETRIES = 3;
/** Máximo que se espera a la red antes de servir la HTML en caché. */
const NAV_TIMEOUT = 3500;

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
  const keep = new Set([CACHE, META, RUNTIME, CDN]);
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((n) => n.startsWith(PREFIJO) && !keep.has(n))
      .map((n) => caches.delete(n))
  );
  await self.clients.claim();
}

/* ------------------------------------------------------------------ install */

async function findOldCache() {
  const names = await caches.keys();
  const old = names.filter(
    (n) =>
      n.startsWith(PREFIJO) &&
      n !== CACHE &&
      n !== META &&
      n !== RUNTIME &&
      n !== CDN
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
  // Si el nombre de caché no cambió (se tocó solo el código del SW, que no
  // entra en el manifiesto), la caché actual ES la del build anterior: se
  // reutiliza igual y no se re-descargan 25 MB por nada. Los hashes siguen
  // siendo la garantía de que lo que se copia coincide con lo pedido.
  const oldCache = (await findOldCache()) || cache;
  const oldMeta = await readMeta();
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

  const url = new URL(req.url);

  // Recursos de otro origen: comportamiento normal del navegador… salvo
  // las animaciones 3D de open-exercises-3d (jsDelivr), que sí se guardan
  // en su propia caché para que la ficha se vea sin red tras la primera
  // visita. Si no están en caché y falla la red, se devuelve un error que
  // dispara el onerror del <img> y la ficha cae a la foto estática.
  if (url.origin !== self.location.origin) {
    if (esAnimacionOex(url)) event.respondWith(cdnAnim(url, req));
    return;
  }

  // El archivo de anuncios pasa siempre a la red: si se sirviera de la
  // caché nunca llegarían los avisos nuevos.
  if (url.pathname === "/anuncios.json") return;

  // La app publicada en /app/ lleva su propio worker con su propio scope:
  // este (el de la web pública) no debe gestionarla. Hay que responder con
  // fetch() y no con un simple return, porque mientras el worker de la app
  // se instala el navegador volvería a preguntarle a este mismo, que es el
  // único con alcance sobre /app/, y el bucle rompería la instalación.
  if (BASE !== "/app/" && url.pathname.startsWith("/app/")) {
    event.respondWith(fetch(req));
    return;
  }

  event.respondWith(handle(req));
});

async function handle(req) {
  const cache = await caches.open(CACHE);
  const url = new URL(req.url);

  if (req.mode === "navigate") return navigate(req, url, cache);
  return asset(req, url, cache);
}

/* --------------------------------------------------- animaciones (CDN) */

/** ¿Es una animación WebP de open-exercises-3d servida por jsDelivr? */
function esAnimacionOex(url) {
  return (
    url.hostname === "cdn.jsdelivr.net" &&
    url.pathname.includes("/open-exercises-3d@") &&
    url.pathname.endsWith("/animation.webp")
  );
}

/**
 * Caché primero para las animaciones del CDN: el tag está fijado en la
 * URL, así que el archivo no cambia y no hace esperar a la red. Solo se
 * guardan respuestas verificables (CORS: jsDelivr envía
 * Access-Control-Allow-Origin: * y el <img> usa crossorigin="anonymous");
 * una respuesta opaca (img sin crossorigin) se sirve pero no se cachea,
 * porque no deja comprobar si es un 404. Sin red y sin caché se devuelve
 * un error de red, que dispara el onerror de la ficha y cae a la foto.
 */
async function cdnAnim(url, req) {
  const key = url.href;
  try {
    const cache = await caches.open(CDN);
    const hit = await cache.match(key, { ignoreVary: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res && res.ok) cache.put(key, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    return Response.error();
  }
}

/* ------------------------------------------------------------- navegación */

/**
 * Las páginas (HTML) van primero por la red: así un deploy nuevo se ve en la
 * siguiente recarga, sin tener que borrar la caché del navegador. Si no hay
 * red, o la respuesta tarda más de NAV_TIMEOUT, se sirve la caché del build
 * actual (que es lo que mantiene el modo offline).
 */
async function navigate(req, url, cache) {
  const keys = navKeys(url);

  let res = null;
  let timer = null;
  try {
    const ctrl = typeof AbortController === "undefined" ? null : new AbortController();
    if (ctrl) timer = setTimeout(() => ctrl.abort(), NAV_TIMEOUT);
    res = await fetch(req, { cache: "no-cache", signal: ctrl ? ctrl.signal : undefined });
  } catch (err) {
    res = null; // sin red o demasiado lenta
  } finally {
    if (timer) clearTimeout(timer);
  }

  // `ok` cubre el 200 normal; `opaqueredirect` es la respuesta de una
  // redirección con redirect:"manual" (p. ej. /es → /es/), que hay que
  // devolver tal cual para que el navegador la siga.
  if (res && (res.ok || res.type === "opaqueredirect")) {
    if (res.ok) {
      // Se guarda para que la siguiente navegación sea instantánea.
      const copies = navStoreKeys(url).map((k) => cache.put(k, res.clone()));
      Promise.all(copies).catch(() => {});
    }
    return res;
  }

  const hit = await matchAll(cache, keys);
  if (hit) return hit;

  if (res) return res; // respuesta real de la red (404, 500…) sin nada en caché

  const fallback =
    (await cache.match(BASE + "es/index.html", { ignoreVary: true })) ||
    (await cache.match(BASE + "es/", { ignoreVary: true }));
  return fallback || Response.error();
}

/** Claves probadas al servir una página desde la caché. */
function navKeys(url) {
  const keys = [url.pathname + url.search];
  if (url.search) keys.push(url.pathname);
  if (url.pathname.endsWith("/")) keys.push(url.pathname + "index.html");
  else keys.push(url.pathname + "/", url.pathname.replace(/\/?$/, "/index.html"));
  return keys;
}

/** Claves bajo las que se guarda una página recién servida desde la red. */
function navStoreKeys(url) {
  return url.pathname.endsWith("/")
    ? [url.pathname, url.pathname + "index.html"]
    : [url.pathname, url.pathname + "/index.html"];
}

async function matchAll(cache, keys) {
  for (const key of keys) {
    const hit = await cache.match(key, { ignoreVary: true });
    if (hit) return hit;
  }
  return null;
}

/* ------------------------------------------------------------------ recursos */

async function asset(req, url, cache) {
  const keys = [url.pathname + url.search];
  if (url.search) keys.push(url.pathname);

  const hit = await matchAll(cache, keys);
  if (hit) return hit;

  try {
    const res = await fetch(req);
    if (res && res.ok && res.type === "basic") {
      cache.put(keys[0], res.clone()).catch(() => {});
    }
    return res;
  } catch (err) {
    return Response.error();
  }
}

/* --------------------------------------------------------- notificaciones */

// Aviso tocado en la PWA instalada (versión nueva o anuncio): se abre
// la URL que llevaba dentro de la notificación —la campanita con ese
// anuncio—. Si ya hay una ventana abierta se enfoca y se navega en
// ella; si no, se abre una nueva.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(async (lista) => {
        for (const c of lista) {
          if (!("focus" in c)) continue;
          await c.focus();
          try {
            if (typeof c.navigate === "function") await c.navigate(url);
          } catch {
            /* sin navigate: la ventana queda donde estaba */
          }
          return;
        }
        await self.clients.openWindow(url);
      })
      .catch(() => {})
  );
});
