/**
 * Menú de entrenador (GymRiser 2.0).
 *
 * Se abre desde el Perfil y mientras no esté activado solo muestra la
 * pantalla de activación: el código se comprueba en línea, que es lo
 * único que necesita red, y cada código sirve una sola vez. Una vez
 * activado, todo el menú funciona sin conexión y los datos se guardan
 * en el dispositivo (y viajan con la copia de seguridad, porque la
 * clave empieza por «gymriser:»).
 *
 * Funciones: clientes (alta, ficha y baja), progreso de cada cliente
 * (peso y perímetros con gráfico), rutinas personalizadas por cliente
 * y membresía con sus pagos.
 */
import { exercises } from "../data/exercises";
import { CLAVE_PUBLICA } from "../data/activador";
import { confirmar } from "./confirmar";
import { conSugerencias } from "./sugerencias";

/* ------------------------------------------------------------------ */
/* Textos (misma lista de claves en los dos idiomas)                   */
/* ------------------------------------------------------------------ */
const TXT_ES = {
  seccion: "Entrenador",

  actIntro:
    "La activación funciona sin conexión: copia tu ID de dispositivo y pídeselo al entrenador. Recibirás una clave que solo sirve en este dispositivo.",
  actId: "ID de dispositivo",
  actCopiar: "Copiar ID",
  actCopiado: "ID copiado. Envíaselo al entrenador.",
  actCampo: "Clave de activación",
  actPh: "Pega aquí la clave que te dio el entrenador",
  actBoton: "Activar",
  actComprobando: "Comprobando la clave…",
  actInvalido: "Esa clave no corresponde a este dispositivo.",
  actFormato: "Pega la clave completa.",
  actSinSoporte: "Este dispositivo no puede comprobar claves sin conexión.",
  actOk: "Menú de entrenador activado.",
  actNota: "La clave solo funciona en este dispositivo: compartirla no sirve. Si borras los datos de la app hará falta una clave nueva.",

  clientes: "Clientes",
  nuevo: "Nuevo cliente",
  sinClientes: "Todavía no hay clientes.",
  sinClientesSub: "Añade un cliente para llevar su progreso, sus rutinas y sus pagos.",
  alDia: "Al día",
  porVencer: "Por vencer",
  vencida: "Vencida",
  sinMembresia: "Sin membresía",
  rutinasCorto: "rutinas",
  rutinaCorto: "rutina",
  sinRutinasCorto: "sin rutinas",

  volver: "Volver",
  subDatos: "Datos",
  subProgreso: "Progreso",
  subRutinas: "Rutinas",
  subMembresia: "Membresía",
  nombre: "Nombre",
  telefono: "Teléfono",
  objetivo: "Objetivo",
  notas: "Notas",
  guardar: "Guardar",
  guardado: "Guardado.",
  eliminarCliente: "Eliminar cliente",
  seguroCliente: "¿Eliminar este cliente y todos sus datos?",
  alta: "Cliente desde",

  fecha: "Fecha",
  peso: "Peso",
  cintura: "Cintura",
  pecho: "Pecho",
  brazo: "Brazo",
  muslo: "Muslo",
  sinRegistros: "Todavía no hay registros.",
  ultimo: "Último",
  variacion: "Variación",
  minimo: "Mínimo",
  maximo: "Máximo",
  borrarRegistro: "Eliminar registro",
  seguroRegistro: "¿Eliminar este registro?",
  registroGuardado: "Registro guardado.",

  nuevaRutina: "Nueva rutina",
  nombreRutina: "Nombre de la rutina",
  phRutina: "Mi rutina",
  anadirDia: "Añadir día",
  anadirEjercicio: "Añadir ejercicio",
  ejercicio: "Ejercicio",
  series: "Series",
  reps: "Reps",
  guardarRutina: "Guardar rutina",
  sinRutinas: "Este cliente todavía no tiene rutinas.",
  sinEjercicios: "Cada día necesita al menos un ejercicio con nombre.",
  activa: "Activa",
  activar: "Activar",
  editar: "Editar",
  eliminarRutina: "Eliminar rutina",
  seguroRutina: "¿Eliminar esta rutina?",
  cancelar: "Cancelar",
  dia: "día",
  dias: "días",
  diaPh: "Día",
  rutinaGuardada: "Rutina guardada.",

  membresia: "Membresía",
  inicio: "Inicio",
  duracion: "Duración (días)",
  guardarMembresia: "Guardar membresía",
  sinMembresiaMsg: "Sin membresía registrada.",
  venceEl: "Vence el",
  vencioEl: "Venció el",
  pagos: "Pagos",
  monto: "Monto",
  concepto: "Concepto",
  conceptoPh: "Mensualidad",
  registrarPago: "Registrar pago",
  sinPagos: "Todavía no hay pagos.",
  totalCobrado: "Total cobrado",
  pagoGuardado: "Pago registrado.",
  membresiaGuardada: "Membresía guardada.",
  seguroPago: "¿Eliminar este pago?",
  sinMonto: "Escribe el monto del pago.",
};
type Textos = typeof TXT_ES;

const T: Record<"es" | "en", Textos> = {
  es: TXT_ES,
  en: {
    seccion: "Trainer",

    actIntro:
      "Activation works offline: copy your device ID and send it to the trainer. You will receive a key that only works on this device.",
    actId: "Device ID",
    actCopiar: "Copy ID",
    actCopiado: "ID copied. Send it to the trainer.",
    actCampo: "Activation key",
    actPh: "Paste the key your trainer gave you",
    actBoton: "Activate",
    actComprobando: "Checking the key…",
    actInvalido: "That key does not belong to this device.",
    actFormato: "Paste the full key.",
    actSinSoporte: "This device cannot verify keys offline.",
    actOk: "Trainer menu activated.",
    actNota: "The key only works on this device: sharing it is useless. If you clear the app data you will need a new key.",

    clientes: "Clients",
    nuevo: "New client",
    sinClientes: "No clients yet.",
    sinClientesSub: "Add a client to track their progress, routines and payments.",
    alDia: "Current",
    porVencer: "Due soon",
    vencida: "Expired",
    sinMembresia: "No membership",
    rutinasCorto: "routines",
    rutinaCorto: "routine",
    sinRutinasCorto: "no routines",

    volver: "Back",
    subDatos: "Details",
    subProgreso: "Progress",
    subRutinas: "Routines",
    subMembresia: "Membership",
    nombre: "Name",
    telefono: "Phone",
    objetivo: "Goal",
    notas: "Notes",
    guardar: "Save",
    guardado: "Saved.",
    eliminarCliente: "Delete client",
    seguroCliente: "Delete this client and all their data?",
    alta: "Client since",

    fecha: "Date",
    peso: "Weight",
    cintura: "Waist",
    pecho: "Chest",
    brazo: "Arm",
    muslo: "Thigh",
    sinRegistros: "No entries yet.",
    ultimo: "Latest",
    variacion: "Change",
    minimo: "Lowest",
    maximo: "Highest",
    borrarRegistro: "Delete entry",
    seguroRegistro: "Delete this entry?",
    registroGuardado: "Entry saved.",

    nuevaRutina: "New routine",
    nombreRutina: "Routine name",
    phRutina: "My routine",
    anadirDia: "Add day",
    anadirEjercicio: "Add exercise",
    ejercicio: "Exercise",
    series: "Series",
    reps: "Reps",
    guardarRutina: "Save routine",
    sinRutinas: "This client has no routines yet.",
    sinEjercicios: "Every day needs at least one exercise with a name.",
    activa: "Active",
    activar: "Set active",
    editar: "Edit",
    eliminarRutina: "Delete routine",
    seguroRutina: "Delete this routine?",
    cancelar: "Cancel",
    dia: "day",
    dias: "days",
    diaPh: "Day",
    rutinaGuardada: "Routine saved.",

    membresia: "Membership",
    inicio: "Start",
    duracion: "Length (days)",
    guardarMembresia: "Save membership",
    sinMembresiaMsg: "No membership registered.",
    venceEl: "Expires on",
    vencioEl: "Expired on",
    pagos: "Payments",
    monto: "Amount",
    concepto: "Concept",
    conceptoPh: "Monthly fee",
    registrarPago: "Record payment",
    sinPagos: "No payments yet.",
    totalCobrado: "Total collected",
    pagoGuardado: "Payment recorded.",
    membresiaGuardada: "Membership saved.",
    seguroPago: "Delete this payment?",
    sinMonto: "Enter the payment amount.",
  },
};

/* ------------------------------------------------------------------ */
/* Modelo y almacenamiento                                             */
/* ------------------------------------------------------------------ */
type Pago = { id: string; fecha: string; monto: number; concepto: string };
type Medida = {
  id: string;
  fecha: string;
  peso: number | null;
  cintura: number | null;
  pecho: number | null;
  brazo: number | null;
  muslo: number | null;
};
type Ejercicio = { nombre: string; series: string; reps: string };
type DiaRutina = { nombre: string; ejercicios: Ejercicio[] };
type Rutina = { id: string; nombre: string; dias: DiaRutina[]; creada: string; activa: boolean };
type Cliente = {
  id: string;
  nombre: string;
  telefono: string;
  objetivo: string;
  notas: string;
  alta: string;
  inicio: string;
  dias: number;
  pagos: Pago[];
  medidas: Medida[];
  rutinas: Rutina[];
};
type Estado = { v: number; activado: boolean; activacion: string; clientes: Cliente[] };

const CLAVE = "gymriser:entrenador";
const CLAVE_EQUIPO = "gymriser:entrenador-equipo";

const estadoVacio = (): Estado => ({ v: 1, activado: false, activacion: "", clientes: [] });

const leer = (): Estado => {
  try {
    const bruto = localStorage.getItem(CLAVE);
    if (!bruto) return estadoVacio();
    const o = JSON.parse(bruto) as Partial<Estado>;
    if (!o || typeof o !== "object") return estadoVacio();
    return {
      v: 1,
      activado: !!o.activado,
      activacion: typeof o.activacion === "string" ? o.activacion : "",
      clientes: Array.isArray(o.clientes) ? (o.clientes as Cliente[]) : [],
    };
  } catch {
    return estadoVacio();
  }
};

let estado: Estado = estadoVacio();

const guardar = (): void => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    /* sin almacenamiento disponible: se sigue en memoria */
  }
};

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */
const id = (): string =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

const hoy = (): string => new Date().toISOString().slice(0, 10);

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) =>
    c === "&"
      ? "&amp;"
      : c === "<"
        ? "&lt;"
        : c === ">"
          ? "&gt;"
          : c === '"'
            ? "&quot;"
            : "&#39;"
  );

const h = (html: string): HTMLElement => {
  const caja = document.createElement("div");
  caja.innerHTML = html.trim();
  return caja.firstElementChild as HTMLElement;
};

const $ = <T extends HTMLElement = HTMLElement>(idBuscado: string): T | null =>
  document.getElementById(idBuscado) as T | null;

const num = (v: string): number | null => {
  const n = Number.parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

const fmtFecha = (iso: string, ees: boolean): string => {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(ees ? "es" : "en", { day: "2-digit", month: "short", year: "numeric" });
};

const fmtNum = (n: number, ees: boolean, dec = 1): string =>
  n.toLocaleString(ees ? "es" : "en", { maximumFractionDigits: dec });

const sumarDias = (iso: string, dias: number): string => {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
};

const diasEntre = (a: string, b: string): number => {
  const da = new Date(`${a}T00:00:00`).getTime();
  const db = new Date(`${b}T00:00:00`).getTime();
  if (Number.isNaN(da) || Number.isNaN(db)) return 0;
  return Math.round((db - da) / 86400000);
};

/** Vigencia de la membresía: fecha de vencimiento o null si no hay. */
const finMembresia = (c: Cliente): string | null =>
  c.inicio && c.dias > 0 ? sumarDias(c.inicio, c.dias) : null;

type EstadoMembresia = "sin" | "al-dia" | "por-vencer" | "vencida";

const estadoMembresia = (c: Cliente, tx: Textos): { clave: EstadoMembresia; texto: string } => {
  const fin = finMembresia(c);
  if (!fin) return { clave: "sin", texto: tx.sinMembresia };
  const quedan = diasEntre(hoy(), fin);
  if (quedan < 0) return { clave: "vencida", texto: tx.vencida };
  if (quedan <= 7) return { clave: "por-vencer", texto: tx.porVencer };
  return { clave: "al-dia", texto: tx.alDia };
};

const cliente = (cid: string | null): Cliente | null =>
  cid ? estado.clientes.find((c) => c.id === cid) || null : null;

/* ------------------------------------------------------------------ */
/* Activación sin conexión (clave atada al dispositivo)                */
/* ------------------------------------------------------------------ */
const equipoId = (): string => {
  try {
    let v = localStorage.getItem(CLAVE_EQUIPO);
    if (!v) {
      v = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : id() + id();
      localStorage.setItem(CLAVE_EQUIPO, v);
    }
    return v;
  } catch {
    return "sin-id";
  }
};

/** Mensaje que firma el entrenador: debe coincidir con backend/crear-clave.mjs */
const mensajeClave = (equipo: string): Uint8Array<ArrayBuffer> =>
  new TextEncoder().encode(`gymriser-entrenador:v1:${equipo}`);

/** Decodifica base64url (y base64 normal) a bytes. */
const decodificar = (b64: string): Uint8Array<ArrayBuffer> => {
  const normal = b64.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(normal);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

type Verificacion = "ok" | "invalida" | "sin-soporte";

/**
 * Comprueba una clave de activación con la clave pública incrustada
 * en la app (Ed25519 por WebCrypto). Todo ocurre en el propio
 * dispositivo: no hace falta red. Una clave firmada para el ID de
 * otro dispositivo no valida, y sin la clave privada
 * (backend/crear-clave.mjs) no puede fabricarse ninguna.
 */
const verificarClave = async (clave: string, equipo: string): Promise<Verificacion> => {
  let pub: CryptoKey;
  try {
    const publica = decodificar(CLAVE_PUBLICA);
    pub = await crypto.subtle.importKey("raw", publica, { name: "Ed25519" }, false, ["verify"]);
  } catch {
    // WebCrypto sin soporte Ed25519 (navegador antiguo o contexto inseguro).
    return "sin-soporte";
  }
  try {
    const firma = decodificar(clave);
    if (firma.length !== 64) return "invalida";
    const ok = await crypto.subtle.verify({ name: "Ed25519" }, pub, firma, mensajeClave(equipo));
    return ok ? "ok" : "invalida";
  } catch {
    return "invalida";
  }
};

/* ------------------------------------------------------------------ */
/* Estado de la vista                                                  */
/* ------------------------------------------------------------------ */
type Subvista = "datos" | "progreso" | "rutinas" | "membresia";
type ClaveMetrica = "peso" | "cintura" | "pecho" | "brazo" | "muslo";

let langEs = document.documentElement.lang !== "en";
let t: Textos = T.es;
let vista: "lista" | "cliente" = "lista";
let clienteId: string | null = null;
let sub: Subvista = "datos";
let metrica: ClaveMetrica = "peso";
let borrador: Rutina | null = null;
let aviso = "";
let iniciado = false;

const METRICAS: { clave: ClaveMetrica; etiqueta: keyof Textos; unidad: string }[] = [
  { clave: "peso", etiqueta: "peso", unidad: "kg" },
  { clave: "cintura", etiqueta: "cintura", unidad: "cm" },
  { clave: "pecho", etiqueta: "pecho", unidad: "cm" },
  { clave: "brazo", etiqueta: "brazo", unidad: "cm" },
  { clave: "muslo", etiqueta: "muslo", unidad: "cm" },
];

/* ------------------------------------------------------------------ */
/* Render                                                              */
/* ------------------------------------------------------------------ */
const render = (): void => {
  const cont = $("ent-raiz");
  if (!cont) return;
  cont.innerHTML = "";
  if (!estado.activado) {
    cont.appendChild(pantallaActivacion());
    return;
  }
  const c = cliente(clienteId);
  if (vista === "cliente" && c) cont.appendChild(pantallaCliente(c));
  else {
    vista = "lista";
    clienteId = null;
    cont.appendChild(pantallaLista());
  }
};

/* ---------------------------- Activación --------------------------- */
const pantallaActivacion = (): HTMLElement => {
  const equipo = equipoId();
  const el = h(`
    <section class="pf-bloque">
      <div class="pf-seccion">${esc(t.seccion)}</div>
      <div class="pf-tarjeta">
        <p class="ent-intro">${esc(t.actIntro)}</p>
        <div class="ent-id">
          <label class="pf-campo-ancha">
            <span>${esc(t.actId)}</span>
            <input type="text" id="ent-equipo" readonly value="${esc(equipo)}" spellcheck="false" />
          </label>
          <button type="button" class="pf-btn-sec" id="ent-copiar">${esc(t.actCopiar)}</button>
        </div>
        <form id="ent-form-activar" class="ent-form">
          <label class="pf-campo-ancha">
            <span>${esc(t.actCampo)}</span>
            <input type="text" id="ent-codigo" maxlength="220" placeholder="${esc(t.actPh)}"
              autocomplete="off" spellcheck="false" />
          </label>
          <div class="pf-acciones-fila">
            <button type="submit" class="pf-btn-prim">${esc(t.actBoton)}</button>
          </div>
          <p class="pf-estado" id="ent-estado" role="status" aria-live="polite"></p>
        </form>
        <p class="ent-nota">${esc(t.actNota)}</p>
      </div>
    </section>`);

  const form = el.querySelector<HTMLFormElement>("#ent-form-activar");
  const inp = el.querySelector<HTMLInputElement>("#ent-codigo");
  const inpEquipo = el.querySelector<HTMLInputElement>("#ent-equipo");
  const est = el.querySelector<HTMLElement>("#ent-estado");
  const btn = el.querySelector<HTMLButtonElement>("button[type=submit]");

  const seleccionar = (): void => {
    inpEquipo?.select();
  };
  el.querySelector("#ent-copiar")?.addEventListener("click", () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(equipo).then(
        () => {
          if (est) est.textContent = t.actCopiado;
        },
        seleccionar
      );
    } else seleccionar();
  });

  form?.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!inp || !est || !btn) return;
    const clave = inp.value.replace(/\s+/g, "");
    if (clave.length < 60) {
      est.textContent = t.actFormato;
      return;
    }
    btn.disabled = true;
    est.textContent = t.actComprobando;
    const r = await verificarClave(clave, equipo);
    btn.disabled = false;
    if (r === "sin-soporte") {
      est.textContent = t.actSinSoporte;
      return;
    }
    if (r !== "ok") {
      est.textContent = t.actInvalido;
      return;
    }
    estado.activado = true;
    estado.activacion = hoy();
    guardar();
    vista = "lista";
    aviso = t.actOk;
    render();
  });

  return el;
};

/* -------------------------- Lista de clientes ---------------------- */
const filaCliente = (c: Cliente): HTMLLIElement => {
  const m = estadoMembresia(c, t);
  const li = document.createElement("li");
  li.className = "pf-acceso ent-fila";
  const inicial = (c.nombre.trim().slice(0, 1) || "?").toUpperCase();
  const rutinas = c.rutinas.length
    ? `${c.rutinas.length} ${c.rutinas.length === 1 ? t.rutinaCorto : t.rutinasCorto}`
    : t.sinRutinasCorto;
  li.innerHTML = `
    <span class="ent-inicial" aria-hidden="true">${esc(inicial)}</span>
    <span class="pf-acceso-texto"><strong></strong><small></small></span>
    <span class="pf-acceso-flecha"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5.5 15.5 12 9 18.5"/></svg></span>`;
  li.querySelector("strong")!.textContent = c.nombre || "—";
  li.querySelector("small")!.textContent = `${m.texto} · ${rutinas}`;
  li.addEventListener("click", () => {
    vista = "cliente";
    clienteId = c.id;
    sub = "datos";
    borrador = null;
    render();
  });
  return li;
};

const pantallaLista = (): HTMLElement => {
  const conteo = (clave: EstadoMembresia): number =>
    estado.clientes.filter((c) => estadoMembresia(c, t).clave === clave).length;

  const el = h(`
    <section class="pf-bloque">
      <div class="pf-seccion">${esc(t.seccion)}</div>
      <div class="pf-tarjeta">
        <div class="ent-resumen">
          <div class="ent-stat"><strong></strong><span>${esc(t.clientes)}</span></div>
          <div class="ent-stat"><strong></strong><span>${esc(t.alDia)}</span></div>
          <div class="ent-stat"><strong></strong><span>${esc(t.porVencer)}</span></div>
          <div class="ent-stat"><strong></strong><span>${esc(t.vencida)}</span></div>
        </div>
        <p class="pf-estado" id="ent-aviso" role="status" aria-live="polite"></p>
        <div class="pf-acciones-fila">
          <button type="button" class="pf-btn-prim" id="ent-nuevo">${esc(t.nuevo)}</button>
        </div>
        <ul class="pf-lista ent-lista" id="ent-clientes"></ul>
      </div>
    </section>`);

  const stats = el.querySelectorAll<HTMLElement>(".ent-stat strong");
  const cifras = [estado.clientes.length, conteo("al-dia"), conteo("por-vencer"), conteo("vencida")];
  stats.forEach((s, i) => {
    s.textContent = String(cifras[i] ?? 0);
  });

  const lista = el.querySelector<HTMLElement>("#ent-clientes");
  if (lista) {
    if (!estado.clientes.length) {
      const li = document.createElement("li");
      li.className = "pf-vacio ent-vacio";
      li.innerHTML = `<strong></strong><span></span>`;
      li.querySelector("strong")!.textContent = t.sinClientes;
      li.querySelector("span")!.textContent = t.sinClientesSub;
      lista.appendChild(li);
    } else {
      const orden = [...estado.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
      for (const c of orden) lista.appendChild(filaCliente(c));
    }
  }

  el.querySelector("#ent-nuevo")?.addEventListener("click", () => {
    const nuevo: Cliente = {
      id: id(),
      nombre: "",
      telefono: "",
      objetivo: "",
      notas: "",
      alta: hoy(),
      inicio: "",
      dias: 0,
      pagos: [],
      medidas: [],
      rutinas: [],
    };
    estado.clientes.push(nuevo);
    guardar();
    vista = "cliente";
    clienteId = nuevo.id;
    sub = "datos";
    render();
    const inp = document.getElementById("ent-nombre") as HTMLInputElement | null;
    inp?.focus();
  });

  const est = el.querySelector<HTMLElement>("#ent-aviso");
  if (est && aviso) {
    est.textContent = aviso;
    aviso = "";
  }
  return el;
};

/* ----------------------------- Ficha ------------------------------- */
const altaTexto = (c: Cliente): string => `${t.alta} ${fmtFecha(c.alta, langEs)}`;

const pantallaCliente = (c: Cliente): HTMLElement => {
  const m = estadoMembresia(c, t);
  const el = h(`
    <section class="pf-bloque">
      <div class="pf-seccion">${esc(t.seccion)}</div>
      <div class="pf-tarjeta">
        <div class="ent-cab">
          <button type="button" class="pf-btn-sec" id="ent-volver">${esc(t.volver)}</button>
          <div class="ent-cab-texto"><strong id="ent-nombre-fila"></strong><small id="ent-sub-fila"></small></div>
        </div>
        <div class="pf-chips" id="ent-subtabs" role="group" aria-label="${esc(t.seccion)}"></div>
        <div id="ent-sub"></div>
      </div>
    </section>`);

  el.querySelector<HTMLElement>("#ent-nombre-fila")!.textContent = c.nombre || "—";
  el.querySelector<HTMLElement>("#ent-sub-fila")!.textContent = `${m.texto} · ${altaTexto(c)}`;

  el.querySelector("#ent-volver")?.addEventListener("click", () => {
    vista = "lista";
    clienteId = null;
    borrador = null;
    render();
  });

  const subs: { clave: Subvista; texto: string }[] = [
    { clave: "datos", texto: t.subDatos },
    { clave: "progreso", texto: t.subProgreso },
    { clave: "rutinas", texto: t.subRutinas },
    { clave: "membresia", texto: t.subMembresia },
  ];
  const chips = el.querySelector<HTMLElement>("#ent-subtabs");
  for (const s of subs) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s.texto;
    const on = s.clave === sub;
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-pressed", String(on));
    b.addEventListener("click", () => {
      sub = s.clave;
      borrador = null;
      render();
    });
    chips?.appendChild(b);
  }

  const cont = el.querySelector<HTMLElement>("#ent-sub");
  if (cont) {
    if (sub === "progreso") cont.appendChild(vistaProgreso(c));
    else if (sub === "rutinas") cont.appendChild(vistaRutinas(c));
    else if (sub === "membresia") cont.appendChild(vistaMembresia(c));
    else cont.appendChild(vistaDatos(c));
  }
  return el;
};

/* ----------------------------- Datos ------------------------------- */
const vistaDatos = (c: Cliente): HTMLElement => {
  const el = h(`
    <form id="ent-form-datos" class="ent-form">
      <div class="pf-campos">
        <label class="pf-campo"><span>${esc(t.nombre)}</span>
          <input type="text" id="ent-nombre" maxlength="60" autocomplete="off" /></label>
        <label class="pf-campo"><span>${esc(t.telefono)}</span>
          <input type="tel" id="ent-telefono" maxlength="40" autocomplete="off" /></label>
        <label class="pf-campo"><span>${esc(t.objetivo)}</span>
          <input type="text" id="ent-objetivo" maxlength="80" autocomplete="off" /></label>
      </div>
      <label class="pf-campo-ancha ent-notas"><span>${esc(t.notas)}</span>
        <textarea id="ent-notas" rows="3" maxlength="600"></textarea></label>
      <div class="pf-acciones-fila">
        <button type="submit" class="pf-btn-prim">${esc(t.guardar)}</button>
        <button type="button" class="pf-btn-sec danger" id="ent-eliminar">${esc(t.eliminarCliente)}</button>
      </div>
      <p class="pf-estado" id="ent-est-datos" role="status" aria-live="polite"></p>
    </form>`);

  const nombre = el.querySelector<HTMLInputElement>("#ent-nombre");
  const telefono = el.querySelector<HTMLInputElement>("#ent-telefono");
  const objetivo = el.querySelector<HTMLInputElement>("#ent-objetivo");
  const notas = el.querySelector<HTMLTextAreaElement>("#ent-notas");
  const est = el.querySelector<HTMLElement>("#ent-est-datos");

  if (nombre) nombre.value = c.nombre;
  if (telefono) telefono.value = c.telefono;
  if (objetivo) objetivo.value = c.objetivo;
  if (notas) notas.value = c.notas;

  el.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const nuevoNombre = (nombre?.value || "").trim();
    if (!nuevoNombre) {
      if (est) est.textContent = t.actFormato;
      nombre?.focus();
      return;
    }
    c.nombre = nuevoNombre;
    c.telefono = (telefono?.value || "").trim();
    c.objetivo = (objetivo?.value || "").trim();
    c.notas = (notas?.value || "").trim();
    guardar();
    render();
    const e2 = document.getElementById("ent-est-datos");
    if (e2) e2.textContent = t.guardado;
  });

  el.querySelector("#ent-eliminar")?.addEventListener("click", async () => {
    const ok = await confirmar({
      mensaje: t.seguroCliente,
      ok: t.eliminarCliente,
      cancelar: t.cancelar,
      peligro: true,
    });
    if (!ok) return;
    estado.clientes = estado.clientes.filter((x) => x.id !== c.id);
    guardar();
    vista = "lista";
    clienteId = null;
    render();
  });

  return el;
};

/* ---------------------------- Progreso ----------------------------- */
const serieMetrica = (c: Cliente, clave: string): { fecha: string; valor: number }[] =>
  c.medidas
    .map((m) => ({ fecha: m.fecha, valor: (m as unknown as Record<string, number | null>)[clave] }))
    .filter((p): p is { fecha: string; valor: number } => typeof p.valor === "number")
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

const grafico = (puntos: { fecha: string; valor: number }[]): string => {
  const W = 640;
  const H = 210;
  const IZQ = 46;
  const DER = 14;
  const ARR = 14;
  const ABA = 28;
  const n = puntos.length;
  const valores = puntos.map((p) => p.valor);
  let min = Math.min(...valores);
  let max = Math.max(...valores);
  if (min === max) {
    const margen = Math.abs(min) * 0.05 || 1;
    min -= margen;
    max += margen;
  }
  const ancho = W - IZQ - DER;
  const alto = H - ARR - ABA;
  const x = (i: number): number => IZQ + (n === 1 ? ancho / 2 : (i * ancho) / (n - 1));
  const y = (v: number): number => ARR + (1 - (v - min) / (max - min)) * alto;
  const linea = puntos
    .map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`)
    .join(" ");
  const area = `${linea} L${x(n - 1).toFixed(1)},${(ARR + alto).toFixed(1)} L${x(0).toFixed(1)},${(ARR + alto).toFixed(1)} Z`;
  const puntosSvg = puntos
    .map(
      (p, i) =>
        `<circle cx="${x(i).toFixed(1)}" cy="${y(p.valor).toFixed(1)}" r="3.5" fill="var(--accent)"><title>${esc(
          fmtFecha(p.fecha, langEs)
        )}: ${fmtNum(p.valor, langEs)}</title></circle>`
    )
    .join("");
  const etiquetas = [min, max]
    .map(
      (v) =>
        `<text x="${IZQ - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" class="ent-eje">${fmtNum(v, langEs)}</text>`
    )
    .join("");
  const fechas = [0, n - 1]
    .filter((i, k, a) => a.indexOf(i) === k)
    .map(
      (i) =>
        `<text x="${x(i).toFixed(1)}" y="${H - 8}" text-anchor="${i === 0 ? "start" : "end"}" class="ent-eje">${esc(
          fmtFecha(puntos[i].fecha, langEs)
        )}</text>`
    )
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="ent-svg" aria-hidden="true">
    <path d="${area}" fill="rgba(242,183,5,0.14)"></path>
    <path d="${linea}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>
    ${puntosSvg}${etiquetas}${fechas}
  </svg>`;
};

const vistaProgreso = (c: Cliente): HTMLElement => {
  const met = METRICAS.find((m) => m.clave === metrica) || METRICAS[0];
  const el = h(`
    <div>
      <div class="pf-chips" id="ent-metricas" role="group" aria-label="${esc(t.subProgreso)}"></div>
      <form id="ent-form-medida" class="ent-form">
        <div class="pf-campos">
          <label class="pf-campo pf-fecha"><span>${esc(t.fecha)}</span>
            <input type="date" id="ent-mfecha" /></label>
          <label class="pf-campo"><span>${esc(String(t[met.etiqueta]))} (${met.unidad})</span>
            <input type="number" step="0.1" inputmode="decimal" id="ent-mvalor" /></label>
        </div>
        <div class="pf-acciones-fila">
          <button type="submit" class="pf-btn-prim">${esc(t.guardar)}</button>
        </div>
        <p class="pf-estado" id="ent-est-medida" role="status" aria-live="polite"></p>
      </form>
      <div class="pf-grafico ent-grafico" id="ent-grafico"></div>
      <div class="pf-estad" id="ent-estad"></div>
      <div class="pf-sub">${esc(t.subProgreso)}</div>
      <ul class="pf-lista ent-tabla" id="ent-registros"></ul>
    </div>`);

  const chips = el.querySelector<HTMLElement>("#ent-metricas");
  for (const m of METRICAS) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = String(t[m.etiqueta]);
    const on = m.clave === metrica;
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-pressed", String(on));
    b.addEventListener("click", () => {
      metrica = m.clave;
      render();
    });
    chips?.appendChild(b);
  }

  const inpFecha = el.querySelector<HTMLInputElement>("#ent-mfecha");
  const inpValor = el.querySelector<HTMLInputElement>("#ent-mvalor");
  if (inpFecha) inpFecha.value = hoy();

  el.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const est = el.querySelector<HTMLElement>("#ent-est-medida");
    const valor = num(inpValor?.value || "");
    const fecha = inpFecha?.value || hoy();
    if (valor === null) {
      if (est) est.textContent = t.sinMonto;
      inpValor?.focus();
      return;
    }
    const existente = c.medidas.find((m) => m.fecha === fecha);
    const registro: Medida = existente || {
      id: id(),
      fecha,
      peso: null,
      cintura: null,
      pecho: null,
      brazo: null,
      muslo: null,
    };
    (registro as unknown as Record<string, number | null>)[metrica] = valor;
    if (!existente) c.medidas.push(registro);
    c.medidas.sort((a, b) => a.fecha.localeCompare(b.fecha));
    guardar();
    render();
    const e2 = document.getElementById("ent-est-medida");
    if (e2) e2.textContent = t.registroGuardado;
  });

  const puntos = serieMetrica(c, metrica);
  const contGrafico = el.querySelector<HTMLElement>("#ent-grafico");
  const contEstad = el.querySelector<HTMLElement>("#ent-estad");
  if (contGrafico) {
    if (puntos.length) contGrafico.innerHTML = grafico(puntos);
    else {
      const p = document.createElement("p");
      p.className = "pf-vacio";
      p.textContent = t.sinRegistros;
      contGrafico.appendChild(p);
    }
  }
  if (contEstad && puntos.length) {
    const valores = puntos.map((p) => p.valor);
    const ultimo = valores[valores.length - 1];
    const variacion = valores.length > 1 ? ultimo - valores[0] : null;
    const filas: [string, string][] = [
      [t.ultimo, `${fmtNum(ultimo, langEs)} ${met.unidad}`],
      [
        t.variacion,
        variacion === null
          ? "—"
          : `${variacion > 0 ? "+" : ""}${fmtNum(variacion, langEs)} ${met.unidad}`,
      ],
      [t.minimo, `${fmtNum(Math.min(...valores), langEs)} ${met.unidad}`],
      [t.maximo, `${fmtNum(Math.max(...valores), langEs)} ${met.unidad}`],
    ];
    for (const [etiqueta, valor] of filas) {
      const caja = document.createElement("div");
      const span = document.createElement("span");
      span.textContent = etiqueta;
      const strong = document.createElement("strong");
      strong.textContent = valor;
      caja.append(span, strong);
      contEstad.appendChild(caja);
    }
  }

  const lista = el.querySelector<HTMLElement>("#ent-registros");
  if (lista) {
    const recientes = [...c.medidas].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12);
    if (!recientes.length) {
      const li = document.createElement("li");
      li.className = "pf-vacio";
      li.textContent = t.sinRegistros;
      lista.appendChild(li);
    }
    for (const r of recientes) {
      const li = document.createElement("li");
      li.className = "pf-acceso ent-registro";
      const valores = r as unknown as Record<string, number | null>;
      const detalle = METRICAS.filter((m) => typeof valores[m.clave] === "number")
        .map((m) => `${String(t[m.etiqueta])} ${fmtNum(valores[m.clave] as number, langEs)}`)
        .join(" · ");
      li.innerHTML = `
        <span class="pf-acceso-texto"><strong></strong><small></small></span>
        <button type="button" class="pf-borrar" aria-label="${esc(t.borrarRegistro)}">&times;</button>`;
      li.querySelector("strong")!.textContent = fmtFecha(r.fecha, langEs);
      li.querySelector("small")!.textContent = detalle;
      li.querySelector("button")?.addEventListener("click", async () => {
        const ok = await confirmar({
          mensaje: t.seguroRegistro,
          ok: t.borrarRegistro,
          cancelar: t.cancelar,
          peligro: true,
        });
        if (!ok) return;
        c.medidas = c.medidas.filter((x) => x.id !== r.id);
        guardar();
        render();
      });
      lista.appendChild(li);
    }
  }
  return el;
};

/* ----------------------------- Rutinas ----------------------------- */
const borradorVacio = (): Rutina => ({
  id: id(),
  nombre: "",
  dias: [{ nombre: `${t.diaPh} 1`, ejercicios: [{ nombre: "", series: "", reps: "" }] }],
  creada: hoy(),
  activa: false,
});

const vistaRutinas = (c: Cliente): HTMLElement => {
  const nombresCat = exercises.map((e) => (langEs ? e.nameEs : e.nameEn));
  const el = h(`
    <div>
      <div class="pf-acciones-fila">
        <button type="button" class="pf-btn-prim" id="ent-nueva-rutina">${esc(t.nuevaRutina)}</button>
      </div>
      <ul class="pf-lista ent-lista" id="ent-rutinas"></ul>
      <form id="ent-form-rutina" class="ent-form" hidden>
        <label class="pf-campo-ancha"><span>${esc(t.nombreRutina)}</span>
          <input type="text" id="ent-rn" maxlength="60" placeholder="${esc(t.phRutina)}" autocomplete="off" required /></label>
        <div class="ent-dias" id="ent-rdias"></div>
        <div class="pf-acciones-fila">
          <button type="button" class="pf-btn-sec" id="ent-rdia">${esc(t.anadirDia)}</button>
          <button type="submit" class="pf-btn-prim">${esc(t.guardarRutina)}</button>
          <button type="button" class="pf-btn-sec" id="ent-rcancel">${esc(t.cancelar)}</button>
        </div>
        <p class="pf-estado" id="ent-est-rutina" role="status" aria-live="polite"></p>
      </form>
    </div>`);

  const lista = el.querySelector<HTMLElement>("#ent-rutinas");
  const form = el.querySelector<HTMLFormElement>("#ent-form-rutina");
  const contDias = el.querySelector<HTMLElement>("#ent-rdias");
  const inpNombre = el.querySelector<HTMLInputElement>("#ent-rn");
  const est = el.querySelector<HTMLElement>("#ent-est-rutina");
  const btnNueva = el.querySelector<HTMLElement>("#ent-nueva-rutina");

  const pintarLista = (): void => {
    if (!lista) return;
    lista.innerHTML = "";
    if (!c.rutinas.length) {
      const li = document.createElement("li");
      li.className = "pf-vacio";
      li.textContent = t.sinRutinas;
      lista.appendChild(li);
      return;
    }
    for (const r of c.rutinas) {
      const li = document.createElement("li");
      li.className = "pf-acceso ent-fila";
      const dias = `${r.dias.length} ${r.dias.length === 1 ? t.dia : t.dias}`;
      li.innerHTML = `
        <span class="pf-acceso-texto"><strong></strong><small></small></span>
        <button type="button" class="pf-btn-txt ent-accion" data-accion="editar">${esc(t.editar)}</button>
        ${
          r.activa
            ? `<span class="ent-activa">${esc(t.activa)}</span>`
            : `<button type="button" class="pf-btn-txt ent-accion" data-accion="activar">${esc(t.activar)}</button>`
        }
        <button type="button" class="pf-borrar" data-accion="borrar" aria-label="${esc(
          t.eliminarRutina
        )}">&times;</button>`;
      li.querySelector("strong")!.textContent = r.nombre || "—";
      li.querySelector("small")!.textContent = r.activa ? `${dias} · ${t.activa}` : dias;
      li.querySelector<HTMLElement>("[data-accion=editar]")?.addEventListener("click", () => {
        borrador = JSON.parse(JSON.stringify(r)) as Rutina;
        mostrarEditor();
      });
      li.querySelector<HTMLElement>("[data-accion=activar]")?.addEventListener("click", () => {
        for (const x of c.rutinas) x.activa = x.id === r.id;
        guardar();
        render();
      });
      li.querySelector<HTMLElement>("[data-accion=borrar]")?.addEventListener("click", async () => {
        const ok = await confirmar({
          mensaje: t.seguroRutina,
          ok: t.eliminarRutina,
          cancelar: t.cancelar,
          peligro: true,
        });
        if (!ok) return;
        c.rutinas = c.rutinas.filter((x) => x.id !== r.id);
        guardar();
        render();
      });
      lista.appendChild(li);
    }
  };

  const pintarDias = (): void => {
    if (!contDias || !borrador) return;
    contDias.innerHTML = "";
    borrador.dias.forEach((dia, i) => {
      const caja = document.createElement("div");
      caja.className = "pf-dia";
      const cab = document.createElement("div");
      cab.className = "pf-dia-top";
      const inpDia = document.createElement("input");
      inpDia.type = "text";
      inpDia.className = "pf-dia-titulo";
      inpDia.maxLength = 40;
      inpDia.value = dia.nombre;
      inpDia.dataset.dia = String(i);
      inpDia.dataset.campo = "dia";
      const quitarDia = document.createElement("button");
      quitarDia.type = "button";
      quitarDia.className = "pf-dia-quit";
      quitarDia.textContent = "×";
      quitarDia.setAttribute("aria-label", t.eliminarRutina);
      quitarDia.dataset.accion = "quitar-dia";
      quitarDia.dataset.dia = String(i);
      cab.append(inpDia, quitarDia);
      caja.appendChild(cab);

      const ejs = document.createElement("div");
      ejs.className = "pf-ejs";
      dia.ejercicios.forEach((ej, j) => {
        const fila = document.createElement("div");
        fila.className = "pf-ej";
        const inN = document.createElement("input");
        inN.type = "text";
        inN.className = "pf-ej-nombre";
        inN.maxLength = 60;
        inN.placeholder = t.ejercicio;
        inN.autocomplete = "off";
        inN.value = ej.nombre;
        inN.dataset.dia = String(i);
        inN.dataset.ej = String(j);
        inN.dataset.campo = "nombre";
        conSugerencias(inN, nombresCat);
        const inS = document.createElement("input");
        inS.type = "text";
        inS.className = "pf-ej-detalle";
        inS.maxLength = 12;
        inS.placeholder = t.series;
        inS.autocomplete = "off";
        inS.value = ej.series;
        inS.dataset.dia = String(i);
        inS.dataset.ej = String(j);
        inS.dataset.campo = "series";
        const inR = document.createElement("input");
        inR.type = "text";
        inR.className = "pf-ej-detalle";
        inR.maxLength = 12;
        inR.placeholder = t.reps;
        inR.autocomplete = "off";
        inR.value = ej.reps;
        inR.dataset.dia = String(i);
        inR.dataset.ej = String(j);
        inR.dataset.campo = "reps";
        const quitar = document.createElement("button");
        quitar.type = "button";
        quitar.className = "pf-ej-quit";
        quitar.textContent = "×";
        quitar.setAttribute("aria-label", t.ejercicio);
        quitar.dataset.accion = "quitar-ej";
        quitar.dataset.dia = String(i);
        quitar.dataset.ej = String(j);
        fila.append(inN, inS, inR, quitar);
        ejs.appendChild(fila);
      });
      caja.appendChild(ejs);

      const anadir = document.createElement("button");
      anadir.type = "button";
      anadir.className = "pf-ej-add";
      anadir.textContent = t.anadirEjercicio;
      anadir.dataset.accion = "anadir-ej";
      anadir.dataset.dia = String(i);
      caja.appendChild(anadir);
      contDias.appendChild(caja);
    });
  };

  const mostrarEditor = (): void => {
    if (!form || !borrador) return;
    if (inpNombre) inpNombre.value = borrador.nombre;
    if (est) est.textContent = "";
    form.hidden = false;
    pintarDias();
    if (lista) lista.hidden = true;
    btnNueva?.setAttribute("hidden", "");
    inpNombre?.focus();
  };

  const ocultarEditor = (): void => {
    borrador = null;
    if (form) form.hidden = true;
    if (lista) lista.hidden = false;
    btnNueva?.removeAttribute("hidden");
    if (est) est.textContent = "";
  };

  contDias?.addEventListener("input", (ev) => {
    const tgt = ev.target as HTMLElement;
    if (!(tgt instanceof HTMLInputElement) || !borrador) return;
    const i = Number(tgt.dataset.dia);
    const j = Number(tgt.dataset.ej);
    if (!Number.isInteger(i) || !borrador.dias[i]) return;
    const campo = tgt.dataset.campo;
    if (campo === "dia") {
      borrador.dias[i].nombre = tgt.value;
      return;
    }
    if (!Number.isInteger(j) || !borrador.dias[i].ejercicios[j]) return;
    const ej = borrador.dias[i].ejercicios[j];
    if (campo === "nombre") ej.nombre = tgt.value;
    else if (campo === "series") ej.series = tgt.value;
    else if (campo === "reps") ej.reps = tgt.value;
  });

  contDias?.addEventListener("click", (ev) => {
    const tgt = ev.target as HTMLElement;
    if (!(tgt instanceof HTMLButtonElement) || !borrador) return;
    const accion = tgt.dataset.accion;
    if (!accion) return;
    const i = Number(tgt.dataset.dia);
    const j = Number(tgt.dataset.ej);
    if (!Number.isInteger(i) || !borrador.dias[i]) return;
    if (accion === "quitar-dia") {
      if (borrador.dias.length === 1) borrador.dias[0].ejercicios = [];
      else borrador.dias.splice(i, 1);
    } else if (accion === "quitar-ej" && Number.isInteger(j)) {
      borrador.dias[i].ejercicios.splice(j, 1);
      if (!borrador.dias[i].ejercicios.length) {
        borrador.dias[i].ejercicios.push({ nombre: "", series: "", reps: "" });
      }
    } else if (accion === "anadir-ej") {
      borrador.dias[i].ejercicios.push({ nombre: "", series: "", reps: "" });
    }
    pintarDias();
  });

  btnNueva?.addEventListener("click", () => {
    borrador = borradorVacio();
    mostrarEditor();
  });
  el.querySelector("#ent-rdia")?.addEventListener("click", () => {
    if (!borrador) return;
    borrador.dias.push({
      nombre: `${t.diaPh} ${borrador.dias.length + 1}`,
      ejercicios: [{ nombre: "", series: "", reps: "" }],
    });
    pintarDias();
  });
  el.querySelector("#ent-rcancel")?.addEventListener("click", ocultarEditor);

  form?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const b = borrador;
    if (!b) return;
    b.nombre = (inpNombre?.value || "").trim();
    const completo = b.dias.every((d) => d.ejercicios.some((e) => e.nombre.trim()));
    if (!b.nombre || !b.dias.length || !completo) {
      if (est) est.textContent = t.sinEjercicios;
      return;
    }
    b.dias = b.dias.map((d, i) => ({
      nombre: d.nombre.trim() || `${t.diaPh} ${i + 1}`,
      ejercicios: d.ejercicios
        .filter((e) => e.nombre.trim())
        .map((e) => ({ nombre: e.nombre.trim(), series: e.series.trim(), reps: e.reps.trim() })),
    }));
    const i = c.rutinas.findIndex((x) => x.id === b.id);
    if (i >= 0) c.rutinas[i] = b;
    else {
      if (!c.rutinas.length) b.activa = true;
      c.rutinas.push(b);
    }
    guardar();
    ocultarEditor();
    render();
    const e2 = document.getElementById("ent-est-rutina");
    if (e2) e2.textContent = t.rutinaGuardada;
  });

  pintarLista();
  return el;
};

/* ---------------------------- Membresía ---------------------------- */
const vistaMembresia = (c: Cliente): HTMLElement => {
  const fin = finMembresia(c);
  const m = estadoMembresia(c, t);
  const linea = fin
    ? `${m.clave === "vencida" ? t.vencioEl : t.venceEl} ${fmtFecha(fin, langEs)} · ${m.texto}`
    : t.sinMembresiaMsg;
  const total = c.pagos.reduce((s, p) => s + p.monto, 0);

  const el = h(`
    <div>
      <form id="ent-form-membresia" class="ent-form">
        <div class="pf-campos">
          <label class="pf-campo pf-fecha"><span>${esc(t.inicio)}</span>
            <input type="date" id="ent-minicio" /></label>
          <label class="pf-campo"><span>${esc(t.duracion)}</span>
            <input type="number" id="ent-mdias" min="1" max="1825" inputmode="numeric" /></label>
        </div>
        <p class="ent-vence">${esc(linea)}</p>
        <div class="pf-acciones-fila">
          <button type="submit" class="pf-btn-prim">${esc(t.guardarMembresia)}</button>
        </div>
        <p class="pf-estado" id="ent-est-membresia" role="status" aria-live="polite"></p>
      </form>
      <div class="pf-sub">${esc(t.pagos)}</div>
      <form id="ent-form-pago" class="ent-form">
        <div class="pf-campos">
          <label class="pf-campo pf-fecha"><span>${esc(t.fecha)}</span>
            <input type="date" id="ent-pfecha" /></label>
          <label class="pf-campo"><span>${esc(t.monto)}</span>
            <input type="number" step="0.01" inputmode="decimal" id="ent-pmonto" /></label>
          <label class="pf-campo"><span>${esc(t.concepto)}</span>
            <input type="text" id="ent-pconcepto" maxlength="60" placeholder="${esc(
              t.conceptoPh
            )}" autocomplete="off" /></label>
        </div>
        <div class="pf-acciones-fila">
          <button type="submit" class="pf-btn-prim">${esc(t.registrarPago)}</button>
        </div>
        <p class="pf-estado" id="ent-est-pago" role="status" aria-live="polite"></p>
      </form>
      <ul class="pf-lista ent-lista" id="ent-pagos"></ul>
    </div>`);

  const inpInicio = el.querySelector<HTMLInputElement>("#ent-minicio");
  const inpDias = el.querySelector<HTMLInputElement>("#ent-mdias");
  const inpFechaPago = el.querySelector<HTMLInputElement>("#ent-pfecha");
  const inpMonto = el.querySelector<HTMLInputElement>("#ent-pmonto");
  const inpConcepto = el.querySelector<HTMLInputElement>("#ent-pconcepto");
  if (inpInicio) inpInicio.value = c.inicio;
  if (inpDias) inpDias.value = c.dias ? String(c.dias) : "";
  if (inpFechaPago) inpFechaPago.value = hoy();

  const formM = el.querySelector<HTMLFormElement>("#ent-form-membresia");
  const formP = el.querySelector<HTMLFormElement>("#ent-form-pago");

  formM?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const est = el.querySelector<HTMLElement>("#ent-est-membresia");
    c.inicio = inpInicio?.value || "";
    c.dias = Number.parseInt(inpDias?.value || "0", 10) || 0;
    if (c.inicio && !c.dias) c.dias = 30;
    guardar();
    render();
    const e2 = document.getElementById("ent-est-membresia");
    if (e2) e2.textContent = t.membresiaGuardada;
    else if (est) est.textContent = t.membresiaGuardada;
  });

  formP?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const est = el.querySelector<HTMLElement>("#ent-est-pago");
    const monto = num(inpMonto?.value || "");
    if (monto === null || monto <= 0) {
      if (est) est.textContent = t.sinMonto;
      inpMonto?.focus();
      return;
    }
    c.pagos.push({
      id: id(),
      fecha: inpFechaPago?.value || hoy(),
      monto,
      concepto: (inpConcepto?.value || "").trim(),
    });
    c.pagos.sort((a, b) => b.fecha.localeCompare(a.fecha));
    guardar();
    render();
    const e2 = document.getElementById("ent-est-pago");
    if (e2) e2.textContent = t.pagoGuardado;
    else if (est) est.textContent = t.pagoGuardado;
  });

  const lista = el.querySelector<HTMLElement>("#ent-pagos");
  if (lista) {
    if (!c.pagos.length) {
      const li = document.createElement("li");
      li.className = "pf-vacio";
      li.textContent = t.sinPagos;
      lista.appendChild(li);
    } else {
      for (const p of c.pagos) {
        const li = document.createElement("li");
        li.className = "pf-acceso ent-fila";
        li.innerHTML = `
          <span class="pf-acceso-texto"><strong></strong><small></small></span>
          <button type="button" class="pf-borrar" aria-label="${esc(t.seguroPago)}">&times;</button>`;
        li.querySelector("strong")!.textContent = `${fmtNum(p.monto, langEs, 2)}${
          p.concepto ? ` · ${p.concepto}` : ""
        }`;
        li.querySelector("small")!.textContent = fmtFecha(p.fecha, langEs);
        li.querySelector("button")?.addEventListener("click", async () => {
          const ok = await confirmar({
            mensaje: t.seguroPago,
            ok: t.borrarRegistro,
            cancelar: t.cancelar,
            peligro: true,
          });
          if (!ok) return;
          c.pagos = c.pagos.filter((x) => x.id !== p.id);
          guardar();
          render();
        });
        lista.appendChild(li);
      }
      const liTotal = document.createElement("li");
      liTotal.className = "pf-acceso ent-total";
      liTotal.innerHTML = `<span class="pf-acceso-texto"><strong></strong></span>`;
      liTotal.querySelector("strong")!.textContent = `${t.totalCobrado}: ${fmtNum(total, langEs, 2)}`;
      lista.appendChild(liTotal);
    }
  }
  return el;
};

/* ------------------------------------------------------------------ */
/* Arranque                                                            */
/* ------------------------------------------------------------------ */
export const iniciarEntrenador = (): void => {
  if (iniciado) return;
  if (!document.getElementById("ent-raiz")) return;
  iniciado = true;
  langEs = document.documentElement.lang !== "en";
  t = T[langEs ? "es" : "en"];
  estado = leer();
  render();
};
