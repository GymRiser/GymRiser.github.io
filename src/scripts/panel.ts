/**
 * Panel de usuario: nombre y foto, tarjeta personal de medidas con
 * gráfico mensual de progreso, rutinas personalizadas y copia de
 * seguridad. Todo se guarda en el dispositivo y funciona sin red; el
 * panel es además la puerta de entrada a Ajustes, Hoy y Registro, que
 * en la web están ocultas.
 */
import { exercises } from "../data/exercises";
import { diasPorDefecto, guardarConfig } from "./hoy";
import {
  compartirTexto,
  compartirImagen,
  codificarRutina,
  mensajeCompartir,
  enlacePublico,
} from "./compartir";
import {
  leerRutinasCustom,
  guardarRutinasCustom,
  aRoutine,
  PREFIJO_CUSTOM,
  type RutinaCustom,
  type RutinaDia,
  type RutinaEjercicio,
} from "./rutinas-custom";
import { confirmar } from "./confirmar";

type Perfil = { nombre: string; avatar: string };
type Medida = { id: string; fecha: string; valores: Record<string, number> };

const CLAVE_PERFIL = "gymriser:perfil";
const CLAVE_MEDIDAS = "gymriser:medidas";
const MAX_MEDIDAS = 200;

/** Medidas de la tarjeta personal: peso y perímetros en centímetros. */
const METRICAS = [
  { clave: "peso", es: "Peso", en: "Weight", unidad: "kg" },
  { clave: "altura", es: "Altura", en: "Height", unidad: "cm" },
  { clave: "cuello", es: "Cuello", en: "Neck", unidad: "cm" },
  { clave: "hombros", es: "Hombros", en: "Shoulders", unidad: "cm" },
  { clave: "pecho", es: "Pecho", en: "Chest", unidad: "cm" },
  { clave: "cintura", es: "Cintura", en: "Waist", unidad: "cm" },
  { clave: "cadera", es: "Cadera", en: "Hips", unidad: "cm" },
  { clave: "brazo", es: "Brazo", en: "Arm", unidad: "cm" },
  { clave: "antebrazo", es: "Antebrazo", en: "Forearm", unidad: "cm" },
  { clave: "muslo", es: "Muslo", en: "Thigh", unidad: "cm" },
  { clave: "gemelo", es: "Gemelo", en: "Calf", unidad: "cm" },
];

const MESES_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const T = {
  es: {
    nombreGuardado: "Nombre guardado.",
    fotoGuardada: "Foto guardada.",
    fotoQuitada: "Foto eliminada.",
    guardadas: "Medidas guardadas.",
    sinValores: "Introduce al menos un valor.",
    sinRegistros: "Todavía no hay registros.",
    resumen: "{registros} · {rutinas}",
    registro: "registro",
    registros: "registros",
    rutina: "rutina",
    rutinas: "rutinas",
    borrarRegistro: "¿Eliminar este registro?",
    vacio: "Todavía no hay datos para esta medida.",
    ultimo: "Último",
    variacion: "Variación",
    minimo: "Mínimo",
    maximo: "Máximo",
    sinRutinas: "Todavía no has creado rutinas.",
    dia: "Día",
    anadirEj: "Añadir ejercicio",
    anadirDia: "Añadir día",
    quitarDia: "Quitar día",
    quitarEj: "Quitar ejercicio",
    guardarRutina: "Guardar rutina",
    rutinaGuardada: "Rutina guardada.",
    rutinaActualizada: "Rutina actualizada.",
    errorNombre: "Escribe el nombre de la rutina.",
    errorEjercicios: "Añade al menos un ejercicio con nombre en un día.",
    usar: "Usar",
    editar: "Editar",
    eliminar: "Eliminar",
    ver: "Ver",
    ocultar: "Ocultar",
    cancelar: "Cancelar",
    usada: "Rutina «{nombre}» seleccionada para hoy.",
    dia1: "día",
    diasN: "días",
    ej1: "ejercicio",
    ejN: "ejercicios",
    borrarRutina: "¿Eliminar la rutina «{nombre}»?",
    errorExportar: "No se pudieron exportar los datos.",
    importados: "Datos importados. Se recarga la página.",
    errorImportar: "El archivo no contiene datos de GymRiser.",
    sinDatos: "No hay datos que exportar.",
    sinFoto: "Sin foto",
    fotoOk: "Foto guardada en este dispositivo",
    compartir: "Compartir",
    compartirTarjeta: "Compartir tarjeta",
    rutinaLarga: "La rutina es demasiado larga para compartirla.",
    cardRegistros: "Registros",
    cardRutinas: "Rutinas",
    cardPeso: "Peso",
    cardProgreso: "Progreso mensual",
    cardSinDatos: "Todavía no hay datos suficientes.",
  },
  en: {
    nombreGuardado: "Name saved.",
    fotoGuardada: "Photo saved.",
    fotoQuitada: "Photo removed.",
    guardadas: "Measurements saved.",
    sinValores: "Enter at least one value.",
    sinRegistros: "No entries yet.",
    resumen: "{registros} · {rutinas}",
    registro: "entry",
    registros: "entries",
    rutina: "routine",
    rutinas: "routines",
    borrarRegistro: "Delete this entry?",
    vacio: "No data for this measure yet.",
    ultimo: "Latest",
    variacion: "Change",
    minimo: "Minimum",
    maximo: "Maximum",
    sinRutinas: "You have not created routines yet.",
    dia: "Day",
    anadirEj: "Add exercise",
    anadirDia: "Add day",
    quitarDia: "Remove day",
    quitarEj: "Remove exercise",
    guardarRutina: "Save routine",
    rutinaGuardada: "Routine saved.",
    rutinaActualizada: "Routine updated.",
    errorNombre: "Enter the routine name.",
    errorEjercicios: "Add at least one named exercise on a day.",
    usar: "Use",
    editar: "Edit",
    eliminar: "Delete",
    ver: "View",
    ocultar: "Hide",
    cancelar: "Cancel",
    usada: "Routine \"{nombre}\" selected for today.",
    dia1: "day",
    diasN: "days",
    ej1: "exercise",
    ejN: "exercises",
    borrarRutina: "Delete the routine \"{nombre}\"?",
    errorExportar: "The data could not be exported.",
    importados: "Data imported. The page will reload.",
    errorImportar: "The file does not contain GymRiser data.",
    sinDatos: "There is no data to export.",
    sinFoto: "No photo yet",
    fotoOk: "Photo stored on this device",
    compartir: "Share",
    compartirTarjeta: "Share card",
    rutinaLarga: "The routine is too long to share.",
    cardRegistros: "Entries",
    cardRutinas: "Routines",
    cardPeso: "Weight",
    cardProgreso: "Monthly progress",
    cardSinDatos: "Not enough data yet.",
  },
};

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;

const leerPerfil = (): Perfil => {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_PERFIL) || "null");
    if (v && typeof v === "object") {
      return { nombre: String(v.nombre || ""), avatar: String(v.avatar || "") };
    }
  } catch {
    /* dato ilegible: se usa el valor vacío */
  }
  return { nombre: "", avatar: "" };
};

const guardarPerfil = (p: Perfil): void => {
  try {
    localStorage.setItem(CLAVE_PERFIL, JSON.stringify(p));
  } catch {
    /* sin almacenamiento los cambios no se conservan */
  }
};

const leerMedidas = (): Medida[] => {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_MEDIDAS) || "[]");
    if (!Array.isArray(v)) return [];
    return v.filter(
      (m: any) => m && typeof m.fecha === "string" && m.valores && typeof m.valores === "object",
    );
  } catch {
    return [];
  }
};

const guardarMedidas = (m: Medida[]): void => {
  try {
    localStorage.setItem(CLAVE_MEDIDAS, JSON.stringify(m));
  } catch {
    /* sin almacenamiento los cambios no se conservan */
  }
};

const hoyISO = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const parseNum = (s: string): number | null => {
  const t = s.trim().replace(",", ".");
  if (!t) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
};

const fmt = (v: number, es: boolean): string =>
  v.toLocaleString(es ? "es" : "en", { maximumFractionDigits: 1 });

/** «1 día · 3 ejercicios», con el singular correcto. */
const cuenta = (n: number, uno: string, muchos: string): string =>
  `${n} ${n === 1 ? uno : muchos}`;

const decir = (el: HTMLElement | null, msg: string): void => {
  if (el) el.textContent = msg;
};

/** Entradas ordenadas de la más reciente a la más antigua. */
const medidasOrdenadas = (): Medida[] =>
  [...leerMedidas()].sort((a, b) => b.fecha.localeCompare(a.fecha));

/** Último valor de cada mes (los registros del mismo día se fusionan). */
const serieMensual = (clave: string): { mes: string; valor: number }[] => {
  const porMes = new Map<string, number>();
  for (const m of [...leerMedidas()].sort((a, b) => a.fecha.localeCompare(b.fecha))) {
    const v = m.valores[clave];
    if (typeof v === "number" && Number.isFinite(v)) porMes.set(m.fecha.slice(0, 7), v);
  }
  return [...porMes.entries()].map(([mes, valor]) => ({ mes, valor }));
};

export function iniciarPanel(): void {
  const raiz = $("panel-raiz");
  if (!raiz) return;
  const es = document.documentElement.lang !== "en";
  const t = T[es ? "es" : "en"];
  const metricas = METRICAS.map((m) => ({ ...m, etiqueta: es ? m.es : m.en }));
  let metricaActual = "peso";

  /* ------------------------------------------------------------------ */
  /* Perfil: nombre y foto                                              */
  /* ------------------------------------------------------------------ */
  const avatar = $("pf-avatar");
  const inpNombre = $<HTMLInputElement>("pf-nombre");
  const btnNombre = $<HTMLButtonElement>("pf-guardar-nombre");
  const inpFoto = $<HTMLInputElement>("pf-foto");
  const btnQuitarFoto = $<HTMLButtonElement>("pf-quitar-foto");
  const estPerfil = $("pf-est-perfil");
  const resumen = $("pf-resumen");

  /** Línea de la cabecera: número de registros y de rutinas guardadas. */
  const pintarResumen = (): void => {
    if (!resumen) return;
    const registros = medidasOrdenadas().length;
    const rutinas = leerRutinasCustom().length;
    if (!registros && !rutinas) {
      resumen.textContent = "";
      return;
    }
    const a = `${registros} ${registros === 1 ? t.registro : t.registros}`;
    const b = `${rutinas} ${rutinas === 1 ? t.rutina : t.rutinas}`;
    resumen.textContent = t.resumen.replace("{registros}", a).replace("{rutinas}", b);
  };

  const pintarAvatar = (): void => {
    if (!avatar) return;
    avatar.innerHTML = "";
    const p = leerPerfil();
    if (p.avatar) {
      const img = document.createElement("img");
      img.src = p.avatar;
      img.alt = "";
      avatar.appendChild(img);
    } else if (p.nombre.trim()) {
      const iniciales = p.nombre
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w.charAt(0))
        .join("")
        .toUpperCase();
      const s = document.createElement("span");
      s.textContent = iniciales;
      avatar.appendChild(s);
    } else {
      avatar.innerHTML =
        '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';
    }
    if (btnQuitarFoto) btnQuitarFoto.hidden = !p.avatar;
    const fotoValor = $("pf-foto-valor");
    if (fotoValor) fotoValor.textContent = p.avatar ? t.fotoOk : t.sinFoto;
    pintarNav();
  };

  /** Icono de perfil de la barra superior: muestra la foto si existe. */
  const pintarNav = (): void => {
    const btn = document.querySelector<HTMLElement>(".nav-perfil");
    if (!btn) return;
    const foto = leerPerfil().avatar;
    btn.classList.toggle("nav-perfil-foto", !!foto);
    btn.style.backgroundImage = foto ? `url("${foto}")` : "";
    const svg = btn.querySelector("svg");
    if (svg) svg.style.display = foto ? "none" : "";
  };

  btnNombre?.addEventListener("click", () => {
    const p = leerPerfil();
    p.nombre = (inpNombre?.value || "").trim().slice(0, 60);
    guardarPerfil(p);
    pintarAvatar();
    decir(estPerfil, t.nombreGuardado);
  });

  inpFoto?.addEventListener("change", () => {
    const archivo = inpFoto.files && inpFoto.files[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Recorte centrado a 128x128 para que la foto no ocupe espacio.
        const lienzo = document.createElement("canvas");
        lienzo.width = 128;
        lienzo.height = 128;
        const ctx = lienzo.getContext("2d");
        if (!ctx) return;
        const lado = Math.min(img.width, img.height);
        ctx.drawImage(
          img,
          (img.width - lado) / 2,
          (img.height - lado) / 2,
          lado,
          lado,
          0,
          0,
          128,
          128,
        );
        const p = leerPerfil();
        p.avatar = lienzo.toDataURL("image/jpeg", 0.85);
        guardarPerfil(p);
        pintarAvatar();
        decir(estPerfil, t.fotoGuardada);
      };
      img.src = String(lector.result);
    };
    lector.readAsDataURL(archivo);
    inpFoto.value = "";
  });

  btnQuitarFoto?.addEventListener("click", () => {
    const p = leerPerfil();
    p.avatar = "";
    guardarPerfil(p);
    pintarAvatar();
    decir(estPerfil, t.fotoQuitada);
  });

  /* ------------------------------------------------------------------ */
  /* Tarjeta personal: registros de medidas                             */
  /* ------------------------------------------------------------------ */
  const formMedidas = $<HTMLFormElement>("pf-form-medidas");
  const inpFecha = $<HTMLInputElement>("pf-fecha");
  const contCampos = $("pf-campos");
  const estMedidas = $("pf-est-medidas");
  const listaRegistros = $("pf-lista");

  if (inpFecha) inpFecha.value = hoyISO();

  if (contCampos) {
    for (const m of metricas) {
      const label = document.createElement("label");
      label.className = "pf-campo";
      const span = document.createElement("span");
      span.textContent = `${m.etiqueta} (${m.unidad})`;
      const inp = document.createElement("input");
      inp.type = "text";
      inp.inputMode = "decimal";
      inp.dataset.m = m.clave;
      inp.autocomplete = "off";
      label.append(span, inp);
      contCampos.appendChild(label);
    }
  }

  const pintarLista = (): void => {
    if (!listaRegistros) return;
    listaRegistros.innerHTML = "";
    const medidas = medidasOrdenadas();
    if (!medidas.length) {
      const li = document.createElement("li");
      li.className = "pf-vacio";
      li.textContent = t.sinRegistros;
      listaRegistros.appendChild(li);
      return;
    }
    const iconoCal =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 10.5h18"/></svg>';
    for (const m of medidas) {
      const li = document.createElement("li");
      li.className = "pf-acceso";
      const icono = document.createElement("span");
      icono.className = "pf-acceso-icono";
      icono.innerHTML = iconoCal;
      const texto = document.createElement("span");
      texto.className = "pf-acceso-texto";
      const fecha = document.createElement("strong");
      fecha.textContent = m.fecha.split("-").reverse().join("/");
      const valores = document.createElement("small");
      const partes: string[] = [];
      for (const met of metricas) {
        const v = m.valores[met.clave];
        if (typeof v === "number") partes.push(`${met.etiqueta} ${fmt(v, es)} ${met.unidad}`);
      }
      valores.textContent = partes.join(" · ");
      texto.append(fecha, valores);
      const borrar = document.createElement("button");
      borrar.type = "button";
      borrar.className = "pf-borrar";
      borrar.textContent = "×";
      borrar.setAttribute("aria-label", t.eliminar);
      borrar.addEventListener("click", async () => {
        const ok = await confirmar({
          mensaje: t.borrarRegistro,
          ok: t.eliminar,
          cancelar: t.cancelar,
          peligro: true,
        });
        if (!ok) return;
        guardarMedidas(leerMedidas().filter((x) => x.id !== m.id));
        pintarLista();
        pintarGrafico();
      });
      li.append(icono, texto, borrar);
      listaRegistros.appendChild(li);
    }
    pintarResumen();
  };

  formMedidas?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const fecha = inpFecha?.value || hoyISO();
    const valores: Record<string, number> = {};
    if (contCampos) {
      for (const inp of contCampos.querySelectorAll<HTMLInputElement>("input[data-m]")) {
        const v = parseNum(inp.value);
        if (v !== null) valores[inp.dataset.m || ""] = v;
      }
    }
    if (!Object.keys(valores).length) {
      decir(estMedidas, t.sinValores);
      return;
    }
    const medidas = leerMedidas();
    const existente = medidas.find((m) => m.fecha === fecha);
    if (existente) {
      existente.valores = { ...existente.valores, ...valores };
    } else {
      medidas.push({ id: `m-${Date.now().toString(36)}`, fecha, valores });
    }
    medidas.sort((a, b) => a.fecha.localeCompare(b.fecha));
    guardarMedidas(medidas.slice(-MAX_MEDIDAS));
    if (contCampos) {
      for (const inp of contCampos.querySelectorAll<HTMLInputElement>("input[data-m]")) inp.value = "";
    }
    decir(estMedidas, t.guardadas);
    pintarLista();
    pintarGrafico();
  });

  /* ------------------------------------------------------------------ */
  /* Progreso mensual: gráfico y estadísticas                            */
  /* ------------------------------------------------------------------ */
  const contChips = $("pf-chips");
  const contGrafico = $("pf-grafico");
  const contEstad = $("pf-estad");

  const pintarChips = (): void => {
    if (!contChips) return;
    contChips.innerHTML = "";
    for (const m of metricas) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = m.etiqueta;
      const on = m.clave === metricaActual;
      b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("is-on", on);
      b.addEventListener("click", () => {
        metricaActual = m.clave;
        pintarChips();
        pintarGrafico();
      });
      contChips.appendChild(b);
    }
  };

  const pintarEstadisticas = (puntos: { mes: string; valor: number }[] | null): void => {
    if (!contEstad) return;
    contEstad.innerHTML = "";
    if (!puntos || !puntos.length) return;
    const met = metricas.find((m) => m.clave === metricaActual) || metricas[0];
    const valores = puntos.map((p) => p.valor);
    const ultimo = valores[valores.length - 1];
    const variacion = valores.length > 1 ? ultimo - valores[0] : null;
    const filas: [string, string][] = [
      [t.ultimo, `${fmt(ultimo, es)} ${met.unidad}`],
      [
        t.variacion,
        variacion === null ? "—" : `${variacion > 0 ? "+" : ""}${fmt(variacion, es)} ${met.unidad}`,
      ],
      [t.minimo, `${fmt(Math.min(...valores), es)} ${met.unidad}`],
      [t.maximo, `${fmt(Math.max(...valores), es)} ${met.unidad}`],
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
  };

  const pintarGrafico = (): void => {
    if (!contGrafico) return;
    const puntos = serieMensual(metricaActual);
    pintarEstadisticas(puntos.length ? puntos : null);
    if (!puntos.length) {
      const p = document.createElement("p");
      p.className = "pf-vacio";
      p.textContent = t.vacio;
      contGrafico.innerHTML = "";
      contGrafico.appendChild(p);
      return;
    }

    const met = metricas.find((m) => m.clave === metricaActual) || metricas[0];
    // Lienzo proporcional al ancho disponible: en pantallas estrechas se
    // reduce el viewBox para que las etiquetas del eje se lean a escala.
    const anchoDisp = Math.max(260, (contGrafico.clientWidth || 656) - 16);
    const angosto = anchoDisp < 460;
    const W = angosto ? Math.round(anchoDisp * 0.95) : 640;
    const H = angosto ? 240 : 250;
    const IZQ = angosto ? 46 : 52;
    const DER = 16;
    const ARR = 20;
    const ABA = 32;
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
    const x = (i: number) => (n === 1 ? IZQ + ancho / 2 : IZQ + (i * ancho) / (n - 1));
    const y = (v: number) => ARR + (1 - (v - min) / (max - min)) * alto;

    const partes: string[] = [];
    partes.push(
      `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${met.etiqueta}" style="width:100%;height:auto">`,
    );

    // Rejilla horizontal con las etiquetas del eje de valores.
    for (let k = 0; k <= 3; k++) {
      const v = min + ((max - min) * k) / 3;
      const yy = y(v);
      partes.push(
        `<line x1="${IZQ}" y1="${yy.toFixed(1)}" x2="${W - DER}" y2="${yy.toFixed(1)}" stroke="#2a3245" stroke-width="1"/>`,
      );
      partes.push(
        `<text x="${IZQ - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" fill="#a9b3c9" font-size="11">${fmt(v, es)}</text>`,
      );
    }

    // Etiquetas del eje de meses (se espacian si hay muchas).
    const paso = Math.ceil(n / 10);
    const meses = es ? MESES_ES : MESES_EN;
    puntos.forEach((p, i) => {
      if (i % paso !== 0 && i !== n - 1) return;
      const [anio, mes] = p.mes.split("-");
      const etiqueta =
        (meses[Number(mes) - 1] || "") + (i === 0 || mes === "01" ? " " + anio.slice(2) : "");
      partes.push(
        `<text x="${x(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#a9b3c9" font-size="11">${etiqueta}</text>`,
      );
    });

    // Línea de progreso y puntos.
    const linea = puntos.map((p, i) => `${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`).join(" ");
    partes.push(
      `<polyline points="${linea}" fill="none" stroke="#f2b705" stroke-width="2.5" stroke-linejoin="round"/>`,
    );
    puntos.forEach((p, i) => {
      partes.push(
        `<circle cx="${x(i).toFixed(1)}" cy="${y(p.valor).toFixed(1)}" r="4" fill="#f2b705"/>`,
      );
      if (n <= 12) {
        partes.push(
          `<text x="${x(i).toFixed(1)}" y="${(y(p.valor) - 10).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11">${fmt(p.valor, es)}</text>`,
        );
      }
    });

    partes.push("</svg>");
    contGrafico.innerHTML = partes.join("");
  };

  /* ------------------------------------------------------------------ */
  /* Mis rutinas: editor y listado                                      */
  /* ------------------------------------------------------------------ */
  const formRutina = $<HTMLFormElement>("pf-form-rutina");
  const inpRutNombre = $<HTMLInputElement>("pf-rf-nombre");
  const contDias = $("pf-rf-dias");
  const estRutina = $("pf-est-rutina");
  const listaRutinas = $("pf-rutinas");
  const btnAnadirDia = $<HTMLButtonElement>("pf-rf-anadir-dia");
  const nombresCat = exercises.map((e) => (es ? e.nameEs : e.nameEn));
  let editandoId: string | null = null;

  // Sugerencias del catálogo con lista propia: el <datalist> nativo del
  // WebView se quedaba pintado en transparente al tocar fuera del campo.
  let cajaSug: HTMLDivElement | null = null;
  let inpSug: HTMLInputElement | null = null;
  const cerrarSug = (): void => {
    cajaSug?.remove();
    cajaSug = null;
    inpSug = null;
  };
  const conSugerencias = (inp: HTMLInputElement): void => {
    const mostrar = (): void => {
      const q = inp.value.trim().toLowerCase();
      const lista = (q ? nombresCat.filter((n) => n.toLowerCase().includes(q)) : nombresCat).slice(0, 8);
      cerrarSug();
      if (!lista.length) return;
      const caja = document.createElement("div");
      caja.className = "pf-sug";
      for (const nombre of lista) {
        const op = document.createElement("button");
        op.type = "button";
        op.className = "pf-sug-op";
        op.textContent = nombre;
        // En táctil el «click» puede llegar tarde (o no llegar si el
        // toque se interpreta como scroll): se elige también en
        // «pointerup», que cae siempre dentro del mismo gesto. El blur
        // del campo cierra con retaso, dando tiempo a ambos eventos.
        const elegir = () => {
          inp.value = nombre;
          cerrarSug();
        };
        op.addEventListener("pointerup", (ev) => {
          if (op.contains(ev.target as Node)) elegir();
        });
        op.addEventListener("click", elegir);
        caja.appendChild(op);
      }
      const r = inp.getBoundingClientRect();
      const alto = Math.min(lista.length * 33 + 10, 212);
      const arriba = r.bottom + 4 + alto > window.innerHeight && r.top - alto - 4 > 0;
      if (arriba) caja.classList.add("arriba");
      caja.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - r.width - 8))}px`;
      caja.style.top = arriba ? `${r.top - 4}px` : `${r.bottom + 4}px`;
      caja.style.width = `${r.width}px`;
      document.body.appendChild(caja);
      cajaSug = caja;
      inpSug = inp;
    };
    inp.addEventListener("focus", mostrar);
    inp.addEventListener("input", mostrar);
    inp.addEventListener("blur", () => window.setTimeout(cerrarSug, 250));
  };

  // Toque fuera de cualquier lista abierta: se cierra al momento.
  document.addEventListener("pointerdown", (ev) => {
    if (!cajaSug) return;
    const destino = ev.target as Node;
    const enCampo = destino instanceof HTMLInputElement && destino.classList.contains("pf-ej-nombre");
    if (!cajaSug.contains(destino) && !enCampo) cerrarSug();
  });
  // Al cambiar el tamaño de la ventana (teclado del móvil) la lista se
  // vuelve a colocar; solo se cierra si el desplazamiento viene de
  // fuera de la propia lista, que es scrollable en táctil.
  window.addEventListener("resize", () => {
    if (inpSug && document.activeElement === inpSug) inpSug.dispatchEvent(new Event("input"));
  });
  window.addEventListener(
    "scroll",
    (ev) => {
      if (!cajaSug) return;
      const tgt = ev.target;
      if (!(tgt instanceof Node) || !cajaSug.contains(tgt)) cerrarSug();
    },
    true
  );

  const nuevoEjercicio = (nombre = "", detalle = ""): HTMLDivElement => {
    const fila = document.createElement("div");
    fila.className = "pf-ej";
    const inpNombre = document.createElement("input");
    inpNombre.className = "pf-ej-nombre";
    inpNombre.placeholder = es ? "Ejercicio" : "Exercise";
    inpNombre.value = nombre;
    inpNombre.autocomplete = "off";
    conSugerencias(inpNombre);
    const inpDet = document.createElement("input");
    inpDet.className = "pf-ej-detalle";
    inpDet.placeholder = "3x10";
    inpDet.value = detalle;
    inpDet.autocomplete = "off";
    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.className = "pf-ej-quit";
    quitar.textContent = "×";
    quitar.setAttribute("aria-label", t.quitarEj);
    fila.append(inpNombre, inpDet, quitar);
    return fila;
  };

  const nuevaDia = (titulo: string, ejerciciosVacios = 1): HTMLDivElement => {
    const card = document.createElement("div");
    card.className = "pf-dia";
    const top = document.createElement("div");
    top.className = "pf-dia-top";
    const inpTitulo = document.createElement("input");
    inpTitulo.className = "pf-dia-titulo";
    inpTitulo.value = titulo;
    inpTitulo.autocomplete = "off";
    const quitarDia = document.createElement("button");
    quitarDia.type = "button";
    quitarDia.className = "pf-dia-quit";
    quitarDia.textContent = t.quitarDia;
    top.append(inpTitulo, quitarDia);
    const ejs = document.createElement("div");
    ejs.className = "pf-ejs";
    for (let i = 0; i < ejerciciosVacios; i++) ejs.appendChild(nuevoEjercicio());
    const anadir = document.createElement("button");
    anadir.type = "button";
    anadir.className = "pf-ej-add";
    anadir.textContent = t.anadirEj;
    card.append(top, ejs, anadir);
    return card;
  };

  const renderDias = (dias: RutinaDia[]): void => {
    if (!contDias) return;
    contDias.innerHTML = "";
    if (!dias.length) dias = [{ titulo: `${t.dia} 1`, ejercicios: [] }];
    for (const d of dias) {
      // Solo se deja una fila vacía si el día no trae ejercicios.
      const card = nuevaDia(d.titulo, d.ejercicios.length ? 0 : 1);
      const ejs = card.querySelector(".pf-ejs");
      for (const e of d.ejercicios) {
        ejs?.appendChild(nuevoEjercicio(e.nombre, e.detalle));
      }
      contDias.appendChild(card);
    }
  };

  contDias?.addEventListener("click", (ev) => {
    const objetivo = ev.target as HTMLElement;
    if (objetivo.classList.contains("pf-ej-add")) {
      const ejs = objetivo.parentElement?.querySelector(".pf-ejs");
      ejs?.appendChild(nuevoEjercicio());
    } else if (objetivo.classList.contains("pf-ej-quit")) {
      objetivo.parentElement?.remove();
    } else if (objetivo.classList.contains("pf-dia-quit")) {
      objetivo.closest(".pf-dia")?.remove();
    }
  });

  btnAnadirDia?.addEventListener("click", () => {
    if (!contDias) return;
    const n = contDias.querySelectorAll(".pf-dia").length + 1;
    contDias.appendChild(nuevaDia(`${t.dia} ${n}`));
  });

  const pintarRutinas = (): void => {
    if (!listaRutinas) return;
    listaRutinas.innerHTML = "";
    const rutinas = leerRutinasCustom();
    if (!rutinas.length) {
      const li = document.createElement("li");
      li.className = "pf-vacio";
      li.textContent = t.sinRutinas;
      listaRutinas.appendChild(li);
      return;
    }
    const iconoRut =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M3.5 9.5v5M17.5 6.5v11M20.5 9.5v5M6.5 12h11"/></svg>';
    for (const r of rutinas) {
      const li = document.createElement("li");
      li.className = "pf-acceso";
      const icono = document.createElement("span");
      icono.className = "pf-acceso-icono";
      icono.innerHTML = iconoRut;
      const info = document.createElement("span");
      info.className = "pf-acceso-texto";
      const nombre = document.createElement("strong");
      nombre.textContent = r.nombre;
      const conteo = document.createElement("small");
      const totalEj = r.dias.reduce((n, d) => n + d.ejercicios.length, 0);
      const textoConteo = `${cuenta(r.dias.length, t.dia1, t.diasN)} · ${cuenta(totalEj, t.ej1, t.ejN)}`;
      conteo.textContent = textoConteo;
      info.append(nombre, conteo);

      const acciones = document.createElement("div");
      acciones.className = "pf-item-acc";
      // Vista de solo lectura: los días y ejercicios de la rutina sin
      // tener que cargarla en el editor.
      const vista = document.createElement("div");
      vista.className = "pf-ver";
      vista.hidden = true;
      for (const d of r.dias) {
        const tit = document.createElement("p");
        tit.className = "pf-ver-dia";
        tit.textContent = d.titulo;
        const ul = document.createElement("ul");
        for (const e of d.ejercicios) {
          const item = document.createElement("li");
          if (e.detalle) {
            const det = document.createElement("small");
            det.textContent = ` — ${e.detalle}`;
            item.append(e.nombre, det);
          } else {
            item.textContent = e.nombre;
          }
          ul.appendChild(item);
        }
        vista.append(tit, ul);
      }
      const btnVer = document.createElement("button");
      btnVer.type = "button";
      btnVer.className = "pf-btn-sec";
      btnVer.textContent = t.ver;
      btnVer.setAttribute("aria-expanded", "false");
      btnVer.addEventListener("click", () => {
        vista.hidden = !vista.hidden;
        btnVer.textContent = vista.hidden ? t.ver : t.ocultar;
        btnVer.setAttribute("aria-expanded", String(!vista.hidden));
      });
      const btnUsar = document.createElement("button");
      btnUsar.type = "button";
      btnUsar.className = "pf-btn-sec acento";
      btnUsar.textContent = t.usar;
      btnUsar.addEventListener("click", () => {
        guardarConfig({ rutina: r.id, dias: diasPorDefecto(aRoutine(r).daysPerWeek) });
        decir(estRutina, t.usada.replace("{nombre}", r.nombre));
      });
      const btnEditar = document.createElement("button");
      btnEditar.type = "button";
      btnEditar.className = "pf-btn-sec";
      btnEditar.textContent = t.editar;
      btnEditar.addEventListener("click", () => {
        editandoId = r.id;
        if (inpRutNombre) inpRutNombre.value = r.nombre;
        renderDias(r.dias);
        formRutina?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      const btnEliminar = document.createElement("button");
      btnEliminar.type = "button";
      btnEliminar.className = "pf-btn-sec danger";
      btnEliminar.textContent = t.eliminar;
      btnEliminar.addEventListener("click", async () => {
        const ok = await confirmar({
          mensaje: t.borrarRutina.replace("{nombre}", r.nombre),
          ok: t.eliminar,
          cancelar: t.cancelar,
          peligro: true,
        });
        if (!ok) return;
        guardarRutinasCustom(leerRutinasCustom().filter((x) => x.id !== r.id));
        if (editandoId === r.id) {
          editandoId = null;
          if (inpRutNombre) inpRutNombre.value = "";
          renderDias([]);
        }
        pintarRutinas();
      });
      const btnCompartir = document.createElement("button");
      btnCompartir.type = "button";
      btnCompartir.className = "pf-btn-sec";
      btnCompartir.textContent = t.compartir;
      btnCompartir.addEventListener("click", async () => {
        // La rutina viaja codificada en el enlace: quien la reciba puede
        // añadirla con un toque desde la pantalla de rutina compartida.
        const codigo = codificarRutina(r);
        if (!codigo) {
          decir(estRutina, t.rutinaLarga);
          return;
        }
        const res = await compartirTexto({
          titulo: r.nombre,
          texto: `${r.nombre} · ${textoConteo}`,
          url: `${enlacePublico(`/${es ? "es" : "en"}/rutina-compartida/`)}?r=${codigo}`,
        });
        decir(estRutina, mensajeCompartir(res, es, "texto"));
      });
      acciones.append(btnVer, btnUsar, btnEditar, btnCompartir, btnEliminar);
      li.append(icono, info, acciones, vista);
      listaRutinas.appendChild(li);
    }
    pintarResumen();
  };

  formRutina?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const nombre = (inpRutNombre?.value || "").trim().slice(0, 60);
    if (!nombre) {
      decir(estRutina, t.errorNombre);
      return;
    }
    const dias: RutinaDia[] = [];
    if (contDias) {
      for (const card of contDias.querySelectorAll<HTMLElement>(".pf-dia")) {
        const titulo =
          (card.querySelector(".pf-dia-titulo") as HTMLInputElement | null)?.value.trim() ||
          `${t.dia} ${dias.length + 1}`;
        const ejercicios: RutinaEjercicio[] = [];
        for (const fila of card.querySelectorAll<HTMLElement>(".pf-ej")) {
          const nom = (fila.querySelector(".pf-ej-nombre") as HTMLInputElement | null)?.value.trim() || "";
          const det = (fila.querySelector(".pf-ej-detalle") as HTMLInputElement | null)?.value.trim() || "";
          if (nom) ejercicios.push({ nombre: nom, detalle: det });
        }
        if (ejercicios.length) dias.push({ titulo, ejercicios });
      }
    }
    if (!dias.length) {
      decir(estRutina, t.errorEjercicios);
      return;
    }

    const rutinas = leerRutinasCustom();
    if (editandoId) {
      const i = rutinas.findIndex((x) => x.id === editandoId);
      if (i >= 0) rutinas[i] = { ...rutinas[i], nombre, dias };
      decir(estRutina, t.rutinaActualizada);
    } else {
      const nueva: RutinaCustom = { id: `${PREFIJO_CUSTOM}${Date.now().toString(36)}`, nombre, dias };
      rutinas.push(nueva);
      decir(estRutina, t.rutinaGuardada);
    }
    guardarRutinasCustom(rutinas);
    editandoId = null;
    if (inpRutNombre) inpRutNombre.value = "";
    renderDias([]);
    pintarRutinas();
  });

  /* ------------------------------------------------------------------ */
  /* Tarjeta personal como imagen: se dibuja en un canvas y se comparte */
  /* ------------------------------------------------------------------ */
  const btnTarjeta = $<HTMLButtonElement>("pf-compartir-tarjeta");
  const estTarjeta = $("pf-est-tarjeta");

  const cargarImagen = (src: string): Promise<HTMLImageElement | null> =>
    new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    });

  /** Tarjeta 1080x1350 con el nombre de la persona y su progreso. */
  const dibujarTarjeta = async (): Promise<string | null> => {
    const W = 1080;
    const H = 1350;
    const lienzo = document.createElement("canvas");
    lienzo.width = W;
    lienzo.height = H;
    const ctx = lienzo.getContext("2d");
    if (!ctx) return null;

    try {
      await document.fonts.ready;
      await document.fonts.load('400 88px "Bebas Neue"');
      await document.fonts.load('700 58px "DM Sans"');
      await document.fonts.load('400 32px "DM Sans"');
    } catch {
      /* sin fuentes propias se dibuja con las del sistema */
    }

    const ACENTO = "#f2b705";
    const TEXTO = "#f5f7fa";
    const TENUE = "#a9b3c9";
    const BORDE = "#2a3245";
    const FONDO = "#0b0d10";
    const SUPERFICIE = "#141821";
    const bebas = (px: number): string => `${px}px "Bebas Neue", Impact, sans-serif`;
    const sans = (px: number, peso = 400): string => `${peso} ${px}px "DM Sans", system-ui, sans-serif`;

    const redondeado = (x: number, y: number, w: number, h: number, r: number): void => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const cortar = (txt: string, max: number): string => {
      if (ctx.measureText(txt).width <= max) return txt;
      let t = txt;
      while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
      return `${t}…`;
    };

    const perfil = leerPerfil();
    const medidas = medidasOrdenadas();
    const rutinas = leerRutinasCustom();
    const peso = serieMensual("peso");

    redondeado(0, 0, W, H, 56);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = FONDO;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = ACENTO;
    ctx.fillRect(0, 0, W, 18);

    // Cabecera: marca y fecha de hoy.
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = ACENTO;
    ctx.font = bebas(88);
    ctx.fillText("GymRiser", 72, 178);
    ctx.fillStyle = TENUE;
    ctx.font = sans(30);
    ctx.textAlign = "right";
    ctx.fillText(
      new Date().toLocaleDateString(es ? "es-ES" : "en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
      W - 72,
      170,
    );
    ctx.textAlign = "left";

    // Foto o iniciales.
    const cx = 168;
    const cy = 380;
    const rAv = 96;
    const avatarImg = perfil.avatar ? await cargarImagen(perfil.avatar) : null;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rAv, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    if (avatarImg) {
      const lado = Math.min(avatarImg.width, avatarImg.height);
      ctx.drawImage(
        avatarImg,
        (avatarImg.width - lado) / 2,
        (avatarImg.height - lado) / 2,
        lado,
        lado,
        cx - rAv,
        cy - rAv,
        rAv * 2,
        rAv * 2,
      );
    } else {
      ctx.fillStyle = SUPERFICIE;
      ctx.fillRect(cx - rAv, cy - rAv, rAv * 2, rAv * 2);
    }
    ctx.restore();
    ctx.lineWidth = 4;
    ctx.strokeStyle = ACENTO;
    ctx.beginPath();
    ctx.arc(cx, cy, rAv, 0, Math.PI * 2);
    ctx.stroke();
    const nombre = (perfil.nombre || "GymRiser").trim();
    if (!avatarImg) {
      const iniciales = nombre
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w.charAt(0))
        .join("")
        .toUpperCase();
      ctx.fillStyle = ACENTO;
      ctx.font = bebas(76);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(iniciales, cx, cy + 8);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
    }

    // Nombre y subtítulo.
    const nombreX = cx + rAv + 40;
    ctx.font = sans(58, 700);
    ctx.fillStyle = TEXTO;
    ctx.fillText(cortar(nombre, W - 72 - nombreX), nombreX, cy - 6);
    ctx.font = sans(32);
    ctx.fillStyle = TENUE;
    ctx.fillText(es ? "Mi progreso" : "My progress", nombreX, cy + 48);

    ctx.strokeStyle = BORDE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(72, 530);
    ctx.lineTo(W - 72, 530);
    ctx.stroke();

    // Tres cifras: registros, rutinas y último peso.
    const ultimoPeso = peso.length ? peso[peso.length - 1].valor : null;
    const cajas = [
      { valor: String(medidas.length), etiqueta: t.cardRegistros },
      { valor: String(rutinas.length), etiqueta: t.cardRutinas },
      { valor: ultimoPeso == null ? "—" : `${fmt(ultimoPeso, es)} kg`, etiqueta: t.cardPeso },
    ];
    const anchoCaja = (W - 144 - 48) / 3;
    cajas.forEach((c, i) => {
      const x = 72 + i * (anchoCaja + 24);
      redondeado(x, 580, anchoCaja, 190, 24);
      ctx.fillStyle = SUPERFICIE;
      ctx.fill();
      ctx.strokeStyle = BORDE;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = TEXTO;
      ctx.font = bebas(78);
      ctx.fillText(c.valor, x + anchoCaja / 2, 686);
      ctx.fillStyle = TENUE;
      ctx.font = sans(28);
      ctx.fillText(c.etiqueta, x + anchoCaja / 2, 735);
      ctx.textAlign = "left";
    });

    // Serie mensual (peso; si no hay suficientes datos, otra medida).
    let claveSerie = "peso";
    let serie = peso;
    if (serie.length < 2) {
      for (const m of METRICAS) {
        const s = serieMensual(m.clave);
        if (s.length >= 2) {
          serie = s;
          claveSerie = m.clave;
          break;
        }
      }
    }
    const metrica = METRICAS.find((m) => m.clave === claveSerie) || METRICAS[0];
    ctx.fillStyle = TEXTO;
    ctx.font = sans(34, 700);
    ctx.fillText(`${t.cardProgreso} · ${es ? metrica.es : metrica.en}`, 72, 858);

    const areaX = 72;
    const areaW = W - 144;
    const areaY = 900;
    const areaH = 250;
    serie = serie.slice(-12);
    if (serie.length < 2) {
      ctx.fillStyle = TENUE;
      ctx.font = sans(32);
      ctx.textAlign = "center";
      ctx.fillText(t.cardSinDatos, W / 2, areaY + areaH / 2);
      ctx.textAlign = "left";
    } else {
      const valores = serie.map((p) => p.valor);
      let min = Math.min(...valores);
      let max = Math.max(...valores);
      if (min === max) {
        min -= 1;
        max += 1;
      }
      const margen = (max - min) * 0.15;
      min -= margen;
      max += margen;
      const px = (i: number): number => areaX + (i * areaW) / (serie.length - 1);
      const py = (v: number): number => areaY + areaH - ((v - min) / (max - min)) * areaH;

      ctx.strokeStyle = BORDE;
      ctx.lineWidth = 2;
      for (let g = 0; g <= 3; g++) {
        const y = areaY + (areaH * g) / 3;
        ctx.beginPath();
        ctx.moveTo(areaX, y);
        ctx.lineTo(areaX + areaW, y);
        ctx.stroke();
      }

      ctx.strokeStyle = ACENTO;
      ctx.lineWidth = 6;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      serie.forEach((p, i) => {
        if (i) ctx.lineTo(px(i), py(p.valor));
        else ctx.moveTo(px(i), py(p.valor));
      });
      ctx.stroke();
      serie.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(px(i), py(p.valor), 8, 0, Math.PI * 2);
        ctx.fillStyle = ACENTO;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = FONDO;
        ctx.stroke();
      });

      const mes = (cod: string): string => {
        const partes = cod.split("-");
        const idx = Number(partes[1]) - 1;
        return `${(es ? MESES_ES : MESES_EN)[idx] || ""} ${partes[0].slice(2)}`;
      };
      ctx.fillStyle = TENUE;
      ctx.font = sans(26);
      ctx.textAlign = "left";
      ctx.fillText(mes(serie[0].mes), areaX, areaY + areaH + 44);
      ctx.textAlign = "right";
      ctx.fillText(mes(serie[serie.length - 1].mes), areaX + areaW, areaY + areaH + 44);
      ctx.fillStyle = ACENTO;
      ctx.font = sans(30, 700);
      ctx.fillText(
        `${fmt(serie[serie.length - 1].valor, es)} ${metrica.unidad}`,
        areaX + areaW,
        areaY - 20,
      );
      ctx.textAlign = "left";
    }

    // Pie: dominio y marca.
    ctx.fillStyle = TENUE;
    ctx.font = sans(30);
    ctx.fillText("gymriser.github.io", 72, H - 78);
    ctx.fillStyle = ACENTO;
    ctx.font = bebas(44);
    ctx.textAlign = "right";
    ctx.fillText("GymRiser", W - 72, H - 74);
    ctx.textAlign = "left";
    ctx.restore();

    ctx.strokeStyle = BORDE;
    ctx.lineWidth = 4;
    redondeado(2, 2, W - 4, H - 4, 54);
    ctx.stroke();

    return lienzo.toDataURL("image/png");
  };

  btnTarjeta?.addEventListener("click", async () => {
    if (btnTarjeta) btnTarjeta.disabled = true;
    try {
      const dataUrl = await dibujarTarjeta();
      if (!dataUrl) {
        decir(estTarjeta, mensajeCompartir("error", es, "imagen"));
        return;
      }
      const res = await compartirImagen({
        dataUrl,
        nombre: "gymriser-tarjeta.png",
        titulo: "GymRiser",
      });
      decir(estTarjeta, mensajeCompartir(res, es, "imagen"));
    } finally {
      if (btnTarjeta) btnTarjeta.disabled = false;
    }
  });

  /* ------------------------------------------------------------------ */
  /* Copia de seguridad: exportar e importar los datos del dispositivo   */
  /* ------------------------------------------------------------------ */
  const btnExportar = $<HTMLButtonElement>("pf-exportar");
  const inpImportar = $<HTMLInputElement>("pf-importar");
  const estCopia = $("pf-est-copia");

  const recogerDatos = (): Record<string, string> => {
    const datos: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("gymriser:")) {
        const v = localStorage.getItem(k);
        if (v !== null) datos[k] = v;
      }
    }
    return datos;
  };

  btnExportar?.addEventListener("click", async () => {
    const datos = recogerDatos();
    if (!Object.keys(datos).length) {
      decir(estCopia, t.sinDatos);
      return;
    }
    const json = JSON.stringify({ app: "gymriser", datos });
    try {
      const cap = (window as any).Capacitor;
      const nativo = cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform();
      if (nativo && navigator.share) {
        // En la app Android la hoja de compartir lleva el archivo a
        // donde la persona quiera guardarlo.
        await navigator.share({ title: "GymRiser", text: json });
      } else {
        const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "gymriser-datos.json";
        a.click();
        URL.revokeObjectURL(url);
      }
      decir(estCopia, "");
    } catch {
      decir(estCopia, t.errorExportar);
    }
  });

  inpImportar?.addEventListener("change", async () => {
    const archivo = inpImportar.files && inpImportar.files[0];
    if (!archivo) return;
    try {
      const obj = JSON.parse(await archivo.text());
      const datos = obj && typeof obj.datos === "object" ? obj.datos : null;
      if (!datos) throw new Error("formato");
      let n = 0;
      for (const k of Object.keys(datos)) {
        if (k.startsWith("gymriser:") && typeof datos[k] === "string") {
          localStorage.setItem(k, datos[k]);
          n++;
        }
      }
      if (!n) throw new Error("formato");
      decir(estCopia, t.importados);
      window.setTimeout(() => location.reload(), 900);
    } catch {
      decir(estCopia, t.errorImportar);
    }
    inpImportar.value = "";
  });

  /* ------------------------------------------------------------------ */
  /* Pestañas del panel                                                  */
  /* ------------------------------------------------------------------ */
  const tabs = Array.from(raiz.querySelectorAll<HTMLButtonElement>("[data-tab]"));
  const paneles = Array.from(raiz.querySelectorAll<HTMLElement>("[data-pane]"));

  const activarPestana = (id: string): void => {
    if (!paneles.some((p) => p.dataset.pane === id)) id = paneles[0]?.dataset.pane || "";
    for (const p of paneles) p.hidden = p.dataset.pane !== id;
    for (const b of tabs) {
      const on = b.dataset.tab === id;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    }
    // El título de página sigue a la pestaña activa.
    const titulo = $("pf-titulo");
    const btnActivo = tabs.find((b) => b.dataset.tab === id);
    if (titulo && btnActivo) titulo.textContent = btnActivo.textContent || "";
    // El gráfico se dibuja con el ancho de su vista: al mostrarla se recalcula.
    if (id === "progreso") pintarGrafico();
  };

  for (const b of tabs) {
    b.addEventListener("click", () => activarPestana(b.dataset.tab || ""));
    b.addEventListener("keydown", (ev) => {
      const i = tabs.indexOf(b);
      let j = -1;
      if (ev.key === "ArrowRight") j = (i + 1) % tabs.length;
      else if (ev.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      else if (ev.key === "Home") j = 0;
      else if (ev.key === "End") j = tabs.length - 1;
      if (j < 0) return;
      ev.preventDefault();
      tabs[j].focus();
      activarPestana(tabs[j].dataset.tab || "");
    });
  }

  /* ------------------------------------------------------------------ */
  /* Estado inicial                                                     */
  /* ------------------------------------------------------------------ */
  if (inpNombre) inpNombre.value = leerPerfil().nombre;
  pintarAvatar();
  pintarLista();
  pintarChips();
  pintarGrafico();
  renderDias([]);
  pintarRutinas();
  activarPestana("perfil");
}
