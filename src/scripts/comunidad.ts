/**
 * Sección Comunidad (solo app): da de alta este dispositivo en el
 * directorio público y mantiene la lista al día.
 *
 * No hay base de datos: la lista es un JSON en el repositorio
 * GymRiser/comunidad y quien valida las altas es su Action. Aquí solo
 * se envía la solicitud (una vez por perfil) y se descarga la lista,
 * que se guarda en el dispositivo para verla también sin conexión.
 *
 * El token va en PUBLIC_COMUNIDAD_TOKEN, que la CI coge del secreto
 * COMUNIDAD_TOKEN: no está en git. Si falta, no se envía nada y la
 * sección sigue mostrando la lista.
 */

type Perfil = { nombre: string; avatar: string; telefono: string };

export type Miembro = {
  id: string;
  nombre: string;
  pais: string;
  alta: string;
  foto?: string;
};

type Lista = { actualizado?: string; total?: number; miembros: Miembro[] };

const CLAVE_ID = "gymriser:id";
const CLAVE_PERFIL = "gymriser:perfil";
const CLAVE_LISTA = "gymriser:comunidad-lista";
const CLAVE_ALTA = "gymriser:comunidad-alta";
const CLAVE_INTENTO = "gymriser:comunidad-intento";

const URL_LISTA =
  "https://raw.githubusercontent.com/GymRiser/comunidad/main/miembros.json";
const URL_AVATAR = "https://raw.githubusercontent.com/GymRiser/comunidad/main/avatar/";
const URL_API =
  "https://api.github.com/repos/GymRiser/comunidad/contents/solicitudes/";
const TOKEN: string = (import.meta.env.PUBLIC_COMUNIDAD_TOKEN as string) || "";

/** Zonas horarias → país, para cuando el navegador no trae región. */
const ZONAS: Record<string, string> = {
  "America/Havana": "CU",
  "America/Santo_Domingo": "DO",
  "America/Puerto_Rico": "PR",
  "America/Mexico_City": "MX",
  "America/Monterrey": "MX",
  "America/Tijuana": "MX",
  "America/New_York": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Los_Angeles": "US",
  "America/Anchorage": "US",
  "America/Honolulu": "US",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "America/Bogota": "CO",
  "America/Caracas": "VE",
  "America/Lima": "PE",
  "America/Santiago": "CL",
  "America/Argentina/Buenos_aires": "AR",
  "America/Montevideo": "UY",
  "America/Asuncion": "PY",
  "America/La_Paz": "BO",
  "America/Quito": "EC",
  "America/Guatemala": "GT",
  "America/Tegucigalpa": "HN",
  "America/El_Salvador": "SV",
  "America/Managua": "NI",
  "America/Panama": "PA",
  "America/Costa_Rica": "CR",
  "America/Jamaica": "JM",
  "America/Port_of_Spain": "TT",
  "America/Guadeloupe": "GP",
  "America/Martinique": "MQ",
  "America/Curacao": "CW",
  "Europe/Madrid": "ES",
  "Atlantic/Canary": "ES",
  "Europe/Lisbon": "PT",
  "Atlantic/Azores": "PT",
  "Europe/Paris": "FR",
  "Europe/London": "GB",
  "Europe/Berlin": "DE",
  "Europe/Rome": "IT",
  "Europe/Amsterdam": "NL",
  "Europe/Brussels": "BE",
  "Europe/Zurich": "CH",
  "Europe/Vienna": "AT",
  "Europe/Prague": "CZ",
  "Europe/Warsaw": "PL",
  "Europe/Bucharest": "RO",
  "Europe/Sofia": "BG",
  "Europe/Athens": "GR",
  "Europe/Istanbul": "TR",
  "Europe/Kiev": "UA",
  "Europe/Kyiv": "UA",
  "Europe/Moscow": "RU",
  "Africa/Cairo": "EG",
  "Africa/Lagos": "NG",
  "Africa/Casablanca": "MA",
  "Africa/Johannesburg": "ZA",
  "Asia/Tokyo": "JP",
  "Asia/Seoul": "KR",
  "Asia/Shanghai": "CN",
  "Asia/Hong_Kong": "HK",
  "Asia/Singapore": "SG",
  "Asia/Kolkata": "IN",
  "Asia/Karachi": "PK",
  "Asia/Dubai": "AE",
  "Asia/Tel_Aviv": "IL",
  "Australia/Sydney": "AU",
  "Pacific/Auckland": "NZ",
};

const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T | null;

/* --------------------------------------------------------------- datos */

const leerId = (): string => {
  try {
    let id = localStorage.getItem(CLAVE_ID) || "";
    if (!id) {
      id = "GR-" + Math.random().toString(36).slice(2, 10).toUpperCase();
      localStorage.setItem(CLAVE_ID, id);
    }
    return id;
  } catch {
    return "";
  }
};

const leerPerfil = (): Perfil => {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_PERFIL) || "null");
    if (v && typeof v === "object") {
      return {
        nombre: String(v.nombre || ""),
        avatar: String(v.avatar || ""),
        telefono: String(v.telefono || ""),
      };
    }
  } catch {
    /* dato ilegible: se usa el valor vacío */
  }
  return { nombre: "", avatar: "", telefono: "" };
};

/** País: la región del idioma si la trae, si no la zona horaria. */
const paisDe = (): string => {
  try {
    const loc = navigator.language || "";
    const m = loc.match(/-([A-Za-z]{2})$/);
    if (m && !/^\d+$/.test(m[1])) return m[1].toUpperCase();
  } catch {
    /* sin idioma utilizable */
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (ZONAS[tz]) return ZONAS[tz];
    // Último intento: la región probable del idioma (es → ES).
    const probable = new Intl.Locale(navigator.language || "es").maximize().region;
    if (probable && /^[A-Z]{2}$/.test(probable)) return probable;
  } catch {
    /* sin zona horaria utilizable */
  }
  return "--";
};

const leerLista = (): Lista => {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_LISTA) || "null");
    if (v && Array.isArray(v.miembros)) return v as Lista;
  } catch {
    /* sin lista guardada: se pinta vacía */
  }
  return { miembros: [] };
};

const guardarLista = (l: Lista): void => {
  try {
    localStorage.setItem(CLAVE_LISTA, JSON.stringify(l));
  } catch {
    /* sin almacenamiento se vuelve a pedir en cada apertura */
  }
};

/* ---------------------------------------------------------------- alta */

/** Marca de lo que ya se ha enviado: si cambia el nombre o la foto, se reenvía. */
const sello = (id: string, p: Perfil, pais: string) =>
  [id, p.nombre, pais, p.avatar.length].join("|");

const aBase64 = (texto: string): string => {
  const bytes = new TextEncoder().encode(texto);
  let salida = "";
  for (const b of bytes) salida += String.fromCharCode(b);
  return btoa(salida);
};

const enviar = async (id: string, cuerpo: string, sha?: string): Promise<Response> =>
  fetch(`${URL_API}${id}.json`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: sha ? `Actualiza la ficha de ${id}` : `Alta de ${id}`,
      content: aBase64(cuerpo),
      ...(sha ? { sha } : {}),
    }),
  });

/**
 * ¿Estamos dentro de una instalación? La APK (Capacitor) o la PWA abierta
 * en ventana propia. Quien solo abre la página de la app en el navegador
 * no se da de alta: si no, cada visita crearía un miembro con un ID al
 * azar.
 */
const esInstalada = (): boolean => {
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    if (cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform()) return true;
  } catch {
    /* sin Capacitor: seguimos comprobando la PWA */
  }
  try {
    if (window.matchMedia?.("(display-mode: standalone)").matches) return true;
    // iOS Safari (y derivados) no implementa matchMedia de esa forma.
    if ((navigator as unknown as { standalone?: boolean }).standalone === true) return true;
  } catch {
    /* sin matchMedia: no se puede saber, no se da de alta */
  }
  return false;
};

/**
 * Envía la ficha de este dispositivo una sola vez (y de nuevo si cambia
 * el nombre, la foto o el país). Sin token, sin instalación o sin red no
 * pasa nada: se reintenta en la próxima apertura.
 */
const darDeAlta = async (): Promise<void> => {
  // El alta es cosa de la app instalada: en la web pública (o en una
  // pestaña normal del navegador) jamás se envía nada.
  if (document.documentElement.dataset.ui !== "app") return;
  if (!esInstalada()) return;
  if (!TOKEN) return;
  const id = leerId();
  if (!id) return;

  const perfil = leerPerfil();
  const pais = paisDe();
  const marca = sello(id, perfil, pais);
  try {
    if (localStorage.getItem(CLAVE_ALTA) === marca) return;
    // No martillear: como mucho un envío cada 10 minutos.
    const ultimo = Number(localStorage.getItem(CLAVE_INTENTO) || 0);
    if (Date.now() - ultimo < 10 * 60_000) return;
    localStorage.setItem(CLAVE_INTENTO, String(Date.now()));
  } catch {
    /* sin almacenamiento se intenta igual */
  }

  const cuerpo = JSON.stringify({
    id,
    nombre: perfil.nombre.trim() || id,
    pais,
    ...(perfil.avatar ? { avatar: perfil.avatar } : {}),
    ts: new Date().toISOString(),
  });

  try {
    let r = await enviar(id, cuerpo);
    if (r.status === 422) {
      // Ya existe: se pide el sha y se vuelve a enviar como actualización.
      const previo = await fetch(`${URL_API}${id}.json`, {
        headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json" },
      });
      if (previo.ok) {
        const datos = (await previo.json()) as { sha?: string };
        if (datos.sha) r = await enviar(id, cuerpo, datos.sha);
      }
    }
    if (r.ok) {
      try {
        localStorage.setItem(CLAVE_ALTA, marca);
      } catch {
        /* sin almacenamiento se reenvía en la próxima apertura */
      }
    }
  } catch (err) {
    /* sin red: se reintentará más tarde */
    console.info("Comunidad: alta pendiente", err);
  }
  pintarEstado();
};

/* --------------------------------------------------------------- lista */

const sondear = async (): Promise<void> => {
  try {
    const r = await fetch(URL_LISTA, { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    const datos = (await r.json()) as Lista;
    if (!Array.isArray(datos.miembros)) return;
    guardarLista(datos);
    pintar(datos);
  } catch {
    /* sin red: se queda la última lista guardada */
  }
};

/* -------------------------------------------------------------- pintar */

const raiz = () => $("comunidad");

const texto = (clave: string, defecto = "") =>
  raiz()?.dataset[clave as "tu"] || defecto;

/** Bandera emoji a partir del código ISO de dos letras. */
const bandera = (codigo: string): string => {
  if (!/^[A-Z]{2}$/.test(codigo)) return "";
  return String.fromCodePoint(
    0x1f1e6 + codigo.charCodeAt(0) - 65,
    0x1f1e6 + codigo.charCodeAt(1) - 65,
  );
};

const nombrePais = (codigo: string, lang: string): string => {
  if (!/^[A-Z]{2}$/.test(codigo)) return "";
  try {
    return new Intl.DisplayNames([lang], { type: "region" }).of(codigo) || "";
  } catch {
    return "";
  }
};

/** "ahora", "hace 5 min", "hace 3 h", o la fecha si es de otro día. */
const haceCuanto = (iso: string, lang: string): string => {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const min = Math.round((Date.now() - t) / 60000);
  const ahora = lang === "es" ? "ahora mismo" : "just now";
  const hace = (s: string) => (lang === "es" ? `hace ${s}` : `${s} ago`);
  if (min < 1) return ahora;
  if (min < 60) return hace(`${min} min`);
  const h = Math.round(min / 60);
  if (h < 24) return hace(`${h} h`);
  try {
    return new Date(t).toLocaleDateString(lang);
  } catch {
    return "";
  }
};

const pintarEstado = (): void => {
  const caja = $("cm-estado");
  if (!caja || !TOKEN) return;
  try {
    const id = leerId();
    const marca = sello(id, leerPerfil(), paisDe());
    const hecho = localStorage.getItem(CLAVE_ALTA) === marca;
    const t = texto("altaOk", "");
    if (!t) return;
    caja.textContent = hecho ? t : "";
    caja.hidden = !hecho;
    caja.classList.toggle("cm-estado-ok", hecho);
  } catch {
    /* sin almacenamiento no hay estado que mostrar */
  }
};

const pintar = (l: Lista): void => {
  const cont = raiz();
  if (!cont) return;
  const lang = cont.dataset.lang || "es";
  const lista = $("cm-lista");
  const vacia = $("cm-vacia");
  const total = $("cm-total");
  const actualizado = $("cm-actualizado");
  if (!lista || !vacia || !total || !actualizado) return;

  const miembros = Array.isArray(l.miembros) ? l.miembros : [];
  const mio = (() => {
    try {
      return localStorage.getItem(CLAVE_ID) || "";
    } catch {
      return "";
    }
  })();

  const n = miembros.length;
  total.textContent =
    lang === "es" ? `${n} ${n === 1 ? "persona" : "personas"}` : `${n} ${n === 1 ? "person" : "people"}`;
  actualizado.textContent = l.actualizado
    ? (lang === "es" ? "Actualizado " : "Updated ") + haceCuanto(l.actualizado, lang)
    : "";

  const filtro = ($("cm-buscar") as HTMLInputElement | null)?.value.trim().toLowerCase() || "";
  const visibles = filtro
    ? miembros.filter((m) => {
        const nombre = String(m.nombre || "").toLowerCase();
        const id = String(m.id || "").toLowerCase();
        return (
          nombre.includes(filtro) ||
          id.includes(filtro) ||
          String(m.pais || "").toLowerCase().includes(filtro)
        );
      })
    : miembros;

  lista.textContent = "";
  vacia.hidden = visibles.length > 0;
  if (!visibles.length) {
    vacia.textContent = filtro
      ? texto("sinResultados", "")
      : n === 0
        ? texto("vacia", "")
        : texto("sinResultados", "");
    return;
  }

  const frag = document.createDocumentFragment();
  for (const m of visibles) {
    const li = document.createElement("li");
    li.className = "cm-fila" + (m.id === mio ? " cm-mio" : "");

    const av = document.createElement("span");
    av.className = "cm-avatar";
    if (m.foto && /^[a-z]+$/.test(m.foto)) {
      const img = document.createElement("img");
      img.src = `${URL_AVATAR}${encodeURIComponent(m.id)}.${m.foto}`;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      av.appendChild(img);
    } else {
      av.textContent = (String(m.nombre || m.id || "?").trim()[0] || "?").toUpperCase();
      av.classList.add("cm-avatar-sin");
    }

    const caja = document.createElement("span");
    caja.className = "cm-info";
    const nombre = document.createElement("strong");
    nombre.textContent = m.nombre || m.id;
    const id = document.createElement("small");
    id.textContent = m.id;
    caja.append(nombre, id);

    const der = document.createElement("span");
    der.className = "cm-der";
    if (m.id === mio) {
      const yo = document.createElement("em");
      yo.className = "cm-tu";
      yo.textContent = texto("tu", "Tú");
      der.appendChild(yo);
    }
    const band = bandera(m.pais);
    if (band) {
      const b = document.createElement("span");
      b.className = "cm-bandera";
      b.textContent = band;
      b.title = nombrePais(m.pais, lang);
      der.appendChild(b);
    }

    li.append(av, caja, der);
    frag.appendChild(li);
  }
  lista.appendChild(frag);
  pintarEstado();
};

/* ------------------------------------------------------------- arranque */

export function iniciarComunidad(): void {
  const cont = raiz();

  // La ficha se envía aunque nunca se abra la sección: es el alta
  // automática. Sin token no se hace nada.
  void darDeAlta();

  // La lista se pinta desde la caché y se sondea la red si la sección
  // está abierta; si no, solo al volver a haber conexión.
  if (cont) {
    pintar(leerLista());
    void sondear();
    const refrescar = window.setInterval(() => void sondear(), 10 * 60_000);
    window.addEventListener("pagehide", () => window.clearInterval(refrescar), { once: true });
  }

  window.addEventListener("online", () => {
    void darDeAlta();
    if (raiz()) void sondear();
  });

  if (!cont) return;

  const buscar = $("cm-buscar") as HTMLInputElement | null;
  buscar?.addEventListener("input", () => pintar(leerLista()));

  const boton = $("cm-actualizar");
  boton?.addEventListener("click", () => {
    boton.classList.add("cm-girando");
    void sondear().finally(() => boton.classList.remove("cm-girando"));
  });

  // Si el usuario vuelve a la sección, la caché se muestra ya y la
  // red se actualiza en cuanto termine.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void sondear();
  });
}
