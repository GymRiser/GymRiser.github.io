/**
 * Barra propia de copiar, cortar y pegar para la APK.
 *
 * En la app Android el menú flotante de selección está bloqueado en
 * MainActivity: al abrirse, la app enseñaba la imagen de arranque en vez
 * de las opciones de copiar/pegar. La selección en sí funciona (el
 * bloqueo es de la ventana del menú, no de la selección), así que esta
 * barra ofrece las mismas acciones con el portapapeles de la página.
 *
 * Solo se crea dentro de la app: la web y la PWA siguen usando el menú
 * nativo del navegador, que ahí funciona sin problemas.
 */
import { alPortapapeles, enNativo } from "./compartir";

/** Elemento con selección propia: un campo de texto o zona editable. */
type Campo = HTMLElement;

type Estado = {
  /** Texto seleccionado (vacío si en el campo solo está el cursor). */
  texto: string;
  /** Posición en pantalla de la selección (coordenadas del viewport). */
  rect: DOMRect;
  /** Campo editable; `null` si la selección es texto de la página. */
  campo: Campo | null;
  /** Inicio y fin dentro del campo; `null` fuera de un campo. */
  inicio: number | null;
  fin: number | null;
  /** Rango del documento, para el contenido editable. */
  rango: Range | null;
};

const T = {
  es: { copiar: "Copiar", cortar: "Cortar", pegar: "Pegar", barra: "Portapapeles" },
  en: { copiar: "Copy", cortar: "Cut", pegar: "Paste", barra: "Clipboard" },
};

/** Tipos de `input` donde no hay texto que cortar ni dónde pegarlo. */
const SIN_TEXTO = [
  "button", "checkbox", "color", "date", "datetime-local", "file", "image",
  "month", "number", "radio", "range", "reset", "submit", "time", "week",
];

/** ¿Es un campo donde `setRangeText` (cortar/pegar) tiene sentido? */
const esCampoTexto = (c: Element): c is HTMLInputElement | HTMLTextAreaElement =>
  c instanceof HTMLTextAreaElement ||
  (c instanceof HTMLInputElement && !SIN_TEXTO.includes(c.type));

/** Campo editable que contiene el nodo, si lo hay. */
const campoDe = (nodo: Node | null): Campo | null => {
  const el = !nodo ? null : nodo.nodeType === 1 ? (nodo as Element) : nodo.parentElement;
  if (!el) return null;
  const campo = el.closest("input, textarea");
  if (campo && esCampoTexto(campo)) return campo;
  return el.closest('[contenteditable="true"], [contenteditable=""]') as HTMLElement | null;
};

/** Estado de un campo con solo el cursor (para ofrecer pegar). */
const estadoDelCampo = (campo: Campo): Estado => {
  if (esCampoTexto(campo)) {
    const a = campo.selectionStart ?? 0;
    const b = campo.selectionEnd ?? a;
    return {
      texto: campo.value.slice(a, b),
      rect: campo.getBoundingClientRect(),
      campo,
      inicio: a,
      fin: b,
      rango: null,
    };
  }
  return { texto: "", rect: campo.getBoundingClientRect(), campo, inicio: null, fin: null, rango: null };
};

/** Selección actual, o `null` si no hay nada seleccionado. */
const estadoDeSeleccion = (): Estado | null => {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
    const rango = sel.getRangeAt(0);
    const campo = campoDe(rango.commonAncestorContainer);
    if (campo && esCampoTexto(campo)) {
      // En un campo manda su propio cursor: así se corta y se pega
      // exactamente lo que se ve, aunque el rango del documento diga otra.
      const a = campo.selectionStart ?? 0;
      const b = campo.selectionEnd ?? a;
      if (a !== b) {
        return {
          texto: campo.value.slice(a, b),
          rect: campo.getBoundingClientRect(),
          campo,
          inicio: a,
          fin: b,
          rango: null,
        };
      }
    } else {
      const texto = rango.toString();
      if (texto) {
        return { texto, rect: rango.getBoundingClientRect(), campo, inicio: null, fin: null, rango };
      }
    }
  }
  // A veces la selección de un campo no aparece en window.getSelection():
  // se lee directamente del campo activo.
  const activo = document.activeElement;
  if (activo && esCampoTexto(activo)) {
    const a = activo.selectionStart ?? 0;
    const b = activo.selectionEnd ?? a;
    if (a !== b) {
      return {
        texto: activo.value.slice(a, b),
        rect: activo.getBoundingClientRect(),
        campo: activo,
        inicio: a,
        fin: b,
        rango: null,
      };
    }
  }
  return null;
};

/* ---------------------------------------------------------------- */
/* Plugin nativo de portapapeles: leer desde la página no está       */
/* permitido en la WebView, así que se pide al sistema. Escribir lo   */
/* puede hacer la página, pero el plugin también, y sin depender de   */
/* los permisos del navegador.                                        */
/* ---------------------------------------------------------------- */

type Portapapeles = {
  leer(): Promise<{ valor?: string }>;
  escribir(datos: { texto: string }): Promise<void>;
};

let pluginPortapapeles: Portapapeles | null = null;
let cargaPlugin: Promise<void> | null = null;

/**
 * Carga el plugin, una sola vez.
 *
 * `registerPlugin` devuelve un `Proxy` al que cualquier propiedad, también
 * `.then`, le devuelve una función. Si ese objeto pasa por una promesa —
 * devuelto desde una `async` o desde un `.then`— el motor lo toma por un
 * thenable y la promesa acaba rechazándose sin llegar a usarse. Por eso
 * el proxy se guarda en una variable y jamás sale de aquí dentro de una
 * promesa: lo único que se promete es `void`.
 */
const cargarPlugin = (): Promise<void> => {
  if (pluginPortapapeles) return Promise.resolve();
  if (!cargaPlugin) {
    cargaPlugin = import("@capacitor/core")
      .then(({ registerPlugin }) => {
        pluginPortapapeles = registerPlugin<Portapapeles>("Portapapeles");
      })
      .catch(() => {
        pluginPortapapeles = null;
      });
  }
  return cargaPlugin;
};

const leerPortapapeles = async (): Promise<string> => {
  await cargarPlugin();
  const p = pluginPortapapeles;
  if (p) {
    try {
      const r = await p.leer();
      if (r?.valor) return r.valor;
    } catch {
      /* sin plugin: se intenta la API del navegador */
    }
  }
  try {
    if (navigator.clipboard?.readText) return await navigator.clipboard.readText();
  } catch {
    /* sin permiso */
  }
  return "";
};

/** Copia al portapapeles; `false` si ni el plugin ni la página pueden. */
const escribirPortapapeles = async (texto: string): Promise<boolean> => {
  await cargarPlugin();
  const p = pluginPortapapeles;
  if (p) {
    try {
      await p.escribir({ texto });
      return true;
    } catch {
      /* se prueba desde la página */
    }
  }
  return alPortapapeles(texto);
};

/* ---------------------------------------------------------------- */
/* Barra                                                             */
/* ---------------------------------------------------------------- */

let barra: HTMLElement | null = null;
let botones: { copiar: HTMLButtonElement; cortar: HTMLButtonElement; pegar: HTMLButtonElement } | null = null;
/** Selección mostrada; es con lo que se actúa al tocar un botón. */
let estado: Estado | null = null;
/** Campo vacío con la barra de pegar abierta (por pulsación larga). */
let soloPegar: Campo | null = null;

const etiquetasBarra = () => (document.documentElement.lang || "es").startsWith("en") ? T.en : T.es;

const ocultar = () => {
  if (barra) barra.hidden = true;
  estado = null;
  soloPegar = null;
};

/** Comprueba si hay algo que pegar para no dejar un botón que no hace nada. */
const comprobarPegar = async (e: Estado) => {
  const texto = await leerPortapapeles();
  if (botones && estado === e) botones.pegar.disabled = !texto;
};

/** Coloca la barra sobre la selección, dentro de lo que se ve en pantalla. */
const colocar = (rect: DOMRect) => {
  if (!barra) return;
  barra.hidden = false;
  const ancho = barra.offsetWidth;
  const alto = barra.offsetHeight;
  // `position: fixed` se mide contra el viewport de diseño, el mismo del
  // rectángulo: aquí no interviene visualViewport (la barra no debe
  // seguir el desplazamiento del teclado, solo caber en pantalla).
  const visAncho = window.innerWidth;
  const visAlto = window.innerHeight;
  let top = rect.top - alto - 10;
  if (top < 8) top = rect.bottom + 10;
  if (top + alto > visAlto - 8) top = Math.max(8, visAlto - alto - 8);
  const centro = rect.left + rect.width / 2 - ancho / 2;
  const left = Math.max(8, Math.min(centro, visAncho - ancho - 8));
  barra.style.top = `${Math.round(top)}px`;
  barra.style.left = `${Math.round(left)}px`;
};

const mostrar = (e: Estado) => {
  if (!barra || !botones) return;
  const t = etiquetasBarra();
  barra.setAttribute("aria-label", t.barra);
  botones.copiar.textContent = t.copiar;
  botones.cortar.textContent = t.cortar;
  botones.pegar.textContent = t.pegar;
  const editable = e.campo !== null;
  botones.copiar.disabled = !e.texto;
  // Cortar necesita texto seleccionado y dónde quitarlo.
  botones.cortar.disabled = !editable || !e.texto;
  botones.pegar.disabled = !editable;
  estado = e;
  colocar(e.rect);
  if (editable) void comprobarPegar(e);
};

let reloj = 0;
const programar = () => {
  window.clearTimeout(reloj);
  reloj = window.setTimeout(actualizar, 120);
};

const actualizar = () => {
  if (!barra) return;
  const e = estadoDeSeleccion();
  if (e) {
    soloPegar = null;
    mostrar(e);
    return;
  }
  if (soloPegar) {
    const s = estadoDelCampo(soloPegar);
    if (s.rect.bottom < 0 || s.rect.top > window.innerHeight) ocultar();
    else mostrar(s);
    return;
  }
  ocultar();
};

/* ---------------------------------------------------------------- */
/* Acciones                                                          */
/* ---------------------------------------------------------------- */

const alCopiar = async () => {
  const e = estado;
  if (!e?.texto) return;
  // El respaldo antiguo del portapapeles roba el foco un instante y, en
  // el texto de la página, la selección: se guarda todo para devolverlo,
  // haya ido bien la copia o no.
  const foco = document.activeElement;
  const rango = e.campo ? null : e.rango?.cloneRange();
  await escribirPortapapeles(e.texto);
  if (foco instanceof HTMLElement && foco !== document.body) foco.focus();
  if (rango) {
    try {
      const sel = window.getSelection();
      if (sel && (!sel.rangeCount || sel.isCollapsed)) {
        sel.removeAllRanges();
        sel.addRange(rango);
      }
    } catch {
      /* el rango ya no está en el documento: la copia no se pierde */
    }
  }
};

const quitar = (e: Estado) => {
  const campo = e.campo;
  if (!campo) return;
  if (esCampoTexto(campo) && e.inicio != null) {
    try {
      campo.setRangeText("", e.inicio, e.fin ?? e.inicio, "end");
    } catch {
      return;
    }
    campo.dispatchEvent(new Event("input", { bubbles: true }));
    campo.focus();
    return;
  }
  if (e.rango) {
    e.rango.deleteContents();
    campo.dispatchEvent(new Event("input", { bubbles: true }));
  }
};

const alCortar = async () => {
  const e = estado;
  if (!e?.campo || !e.texto) return;
  if (!(await escribirPortapapeles(e.texto))) return;
  quitar(e);
  programar();
};

const insertar = (e: Estado, texto: string) => {
  const campo = e.campo;
  if (!campo) return;
  if (esCampoTexto(campo) && e.inicio != null) {
    try {
      campo.setRangeText(texto, e.inicio, e.fin ?? e.inicio, "end");
    } catch {
      return;
    }
    campo.dispatchEvent(new Event("input", { bubbles: true }));
    campo.focus();
    return;
  }
  campo.focus();
  if (e.rango) {
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(e.rango);
    }
  }
  let hecho = false;
  try {
    hecho = document.execCommand("insertText", false, texto);
  } catch {
    /* sin soporte: se escribe a mano */
  }
  if (hecho) return;
  try {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const r = sel.getRangeAt(0);
    r.deleteContents();
    const nodo = document.createTextNode(texto);
    r.insertNode(nodo);
    r.setStartAfter(nodo);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
    campo.dispatchEvent(new Event("input", { bubbles: true }));
  } catch {
    /* sin forma de escribir: no se hace nada */
  }
};

const alPegar = async () => {
  const e = estado;
  if (!e?.campo) return;
  const texto = await leerPortapapeles();
  if (!texto) return;
  insertar(e, texto);
  programar();
};

/* ---------------------------------------------------------------- */
/* Eventos                                                           */
/* ---------------------------------------------------------------- */

let relojLargo = 0;
let xLargo = 0;
let yLargo = 0;

const cancelarLargo = () => {
  if (relojLargo) {
    window.clearTimeout(relojLargo);
    relojLargo = 0;
  }
};

const alBajar = (ev: PointerEvent) => {
  const destino = ev.target as Node | null;
  // La barra no se cierra a sí misma; el resto de toques la cierran.
  if (barra && destino && barra.contains(destino)) return;
  cancelarLargo();
  ocultar();
  const campo = campoDe(destino);
  if (!campo) return;
  // Pulsación larga en un campo: si no hay selección (campo vacío) el
  // menú de Android habría ofrecido pegar, así que se ofrece aquí.
  // `pointercancel` no cancela el reloj: alargar el dedo hace que la
  // WebView tome el gesto para seleccionar y cancele el puntero, que es
  // justo cuando hay que mantener la barra. Lo que sí lo cancela es
  // mover el dedo o mover la página.
  xLargo = ev.clientX;
  yLargo = ev.clientY;
  relojLargo = window.setTimeout(() => {
    relojLargo = 0;
    const e = estadoDeSeleccion();
    if (e) {
      soloPegar = null;
      mostrar(e);
    } else {
      soloPegar = campo;
      mostrar(estadoDelCampo(campo));
    }
  }, 500);
};

const alMover = (ev: PointerEvent) => {
  if (!relojLargo) return;
  if (Math.abs(ev.clientX - xLargo) > 12 || Math.abs(ev.clientY - yLargo) > 12) cancelarLargo();
};

const alClicBarra = (ev: MouseEvent) => {
  const btn = (ev.target as HTMLElement | null)?.closest("button") as HTMLButtonElement | null;
  if (!btn) return;
  if (btn.dataset.accion === "copiar") void alCopiar();
  else if (btn.dataset.accion === "cortar") void alCortar();
  else if (btn.dataset.accion === "pegar") void alPegar();
};

const crearBarra = () => {
  const b = document.createElement("div");
  b.id = "barra-seleccion";
  b.hidden = true;
  b.setAttribute("role", "toolbar");
  const boton = (accion: "copiar" | "cortar" | "pegar") => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.accion = accion;
    b.appendChild(btn);
    return btn;
  };
  const botonesNuevos = { copiar: boton("copiar"), cortar: boton("cortar"), pegar: boton("pegar") };
  document.body.appendChild(b);

  // Evita que tocar la barra cambie el foco o colapse la selección.
  b.addEventListener("pointerdown", (ev) => ev.preventDefault());
  b.addEventListener("click", alClicBarra);

  barra = b;
  botones = botonesNuevos;
};

/** Monta la barra y sus oyentes. Sin efecto fuera de la app Android. */
export const iniciarBarraSeleccion = (): void => {
  if (!enNativo() || barra) return;
  const arrancar = () => {
    if (barra || !document.body) return;
    crearBarra();
    document.addEventListener("selectionchange", programar);
    document.addEventListener("pointerdown", alBajar, { passive: true });
    document.addEventListener("pointerup", cancelarLargo, { passive: true });
    document.addEventListener("pointermove", alMover, { passive: true });
    // Cualquier tecla escribe: la barra deje de estorbar.
    document.addEventListener("keydown", () => {
      if (barra && !barra.hidden) ocultar();
    });
    // Al mover la página la selección cambia de sitio: se recoloca y se
    // cancela la pulsación larga (el gesto era un scroll, no un toque).
    const mover = () => {
      cancelarLargo();
      programar();
    };
    window.addEventListener("scroll", mover, { capture: true, passive: true });
    window.addEventListener("resize", mover);
    window.visualViewport?.addEventListener("scroll", programar);
    window.visualViewport?.addEventListener("resize", programar);
  };
  if (document.body) arrancar();
  else document.addEventListener("DOMContentLoaded", arrancar, { once: true });
};
