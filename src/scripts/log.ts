/**
 * Registro de entrenamiento de GymRiser.
 *
 * Serie a serie (peso y repeticiones) guardado en el dispositivo, sin
 * cuenta ni nube. Cada ejercicio tiene como mucho una entrada por día,
 * y el conjunto vive en un único array ordenado por fecha.
 */
export type Serie = { peso: number | null; reps: number | null };

export type Entrada = {
  /** Día en formato 2026-12-16 */
  fecha: string;
  /** id del ejercicio */
  ej: string;
  series: Serie[];
};

const CLAVE = "gymriser:log";
const EVENTO = "gymriser:log";
/** Tope para que el almacenamiento no crezca sin límite. */
const MAX_ENTRADAS = 800;

const rellena = (n: number) => String(n).padStart(2, "0");

export function hoy(): string {
  const d = new Date();
  return `${d.getFullYear()}-${rellena(d.getMonth() + 1)}-${rellena(d.getDate())}`;
}

export function leerRegistro(): Entrada[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    if (!Array.isArray(v)) return [];
    return v.filter(
      (e): e is Entrada =>
        !!e && typeof e.fecha === "string" && typeof e.ej === "string" && Array.isArray(e.series)
    );
  } catch {
    return [];
  }
}

function guardar(lista: Entrada[]): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista.slice(-MAX_ENTRADAS)));
  } catch {
    /* sin almacenamiento los cambios no se conservan */
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { lista } }));
}

/** Entrada del ejercicio en el día indicado (o en el de hoy). */
export function entradaDe(ej: string, fecha = hoy()): Entrada | undefined {
  return leerRegistro().find((e) => e.ej === ej && e.fecha === fecha);
}

/** Añade una serie a la entrada del ejercicio de hoy. */
export function agregarSerie(ej: string, peso: number | null, reps: number | null): Entrada {
  const lista = leerRegistro();
  const dia = hoy();
  let entrada = lista.find((e) => e.ej === ej && e.fecha === dia);
  if (!entrada) {
    entrada = { fecha: dia, ej, series: [] };
    lista.push(entrada);
  }
  entrada.series.push({ peso, reps });
  guardar(lista);
  return entrada;
}

/** Quita una serie (por índice) de la entrada de hoy. */
export function quitarSerie(ej: string, indice: number): void {
  const lista = leerRegistro();
  const dia = hoy();
  const entrada = lista.find((e) => e.ej === ej && e.fecha === dia);
  if (!entrada) return;
  entrada.series.splice(indice, 1);
  guardar(entrada.series.length ? lista : lista.filter((e) => e !== entrada));
}

/** Borra una entrada completa (día + ejercicio). */
export function borrarEntrada(fecha: string, ej: string): void {
  guardar(leerRegistro().filter((e) => !(e.fecha === fecha && e.ej === ej)));
}

/** Borra todo el registro. */
export function limpiarRegistro(): void {
  guardar([]);
}

/** Se suscribe a los cambios del registro. */
export function alCambiarRegistro(cb: (lista: Entrada[]) => void): void {
  window.addEventListener(EVENTO, (e) => cb((e as CustomEvent).detail.lista as Entrada[]));
}

/** 60 kg × 8 · 55 kg × 8 */
export function textoSeries(series: Serie[], reps = "×"): string {
  return series
    .map((s) => {
      const p = s.peso == null ? "" : `${s.peso} kg `;
      const r = s.reps == null ? "" : `${reps} ${s.reps}`;
      return `${p}${r}`.trim() || "—";
    })
    .join(" · ");
}
