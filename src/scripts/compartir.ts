/**
 * Compartir contenido desde la web y desde la app.
 *
 * La cascada es siempre la misma: dentro de la app Android se usa el
 * plugin nativo Share (que lleva archivos con el FileProvider), en el
 * navegador el panel de compartir de Android, iOS o escritorio (Web
 * Share API) y, sin ninguna de las dos, el texto se copia al portapapeles
 * y la imagen se descarga al dispositivo.
 */
import type { ShareOptions } from "@capacitor/share";
import type { RutinaCustom } from "./rutinas-custom";

export type RutinaDecodificada = {
  nombre: string;
  dias: { titulo: string; ejercicios: { nombre: string; detalle: string }[] }[];
};

export type ResultadoCompartir =
  | "compartido"
  | "copiado"
  | "descargado"
  | "cancelado"
  | "error";

const T = {
  es: {
    listo: "Listo para compartir.",
    copiado: "Enlace copiado al portapapeles.",
    error: "No se pudo compartir.",
    tarjetaLista: "Tarjeta lista para compartir.",
    tarjetaDescargada: "Tarjeta descargada.",
    tarjetaError: "No se pudo preparar la tarjeta.",
  },
  en: {
    listo: "Ready to share.",
    copiado: "Link copied to the clipboard.",
    error: "Could not be shared.",
    tarjetaLista: "Card ready to share.",
    tarjetaDescargada: "Card downloaded.",
    tarjetaError: "The card could not be prepared.",
  },
};

/** Mensaje de estado para cada resultado (vacío si la persona canceló). */
export const mensajeCompartir = (
  r: ResultadoCompartir,
  es: boolean,
  tipo: "texto" | "imagen",
): string => {
  const t = es ? T.es : T.en;
  if (r === "cancelado") return "";
  if (tipo === "imagen") {
    if (r === "compartido") return t.tarjetaLista;
    if (r === "descargado") return t.tarjetaDescargada;
    return t.tarjetaError;
  }
  if (r === "compartido") return t.listo;
  if (r === "copiado") return t.copiado;
  return t.error;
};

/** ¿Estamos en la app Android (plugin nativo) y no en la PWA? */
const enNativo = (): boolean => {
  try {
    const cap = (window as any).Capacitor;
    return !!(cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform());
  } catch {
    return false;
  }
};

/**
 * Enlace público de una página: dentro de la app el origen es el
 * servidor local del WebView, así que se apunta siempre al dominio real.
 */
export const enlacePublico = (pathname?: string): string => {
  const ruta = (pathname ?? location.pathname).replace(/\/index\.html$/, "/");
  const local = location.hostname === "localhost" || location.protocol === "capacitor:";
  return `${local ? "https://gymriser.github.io" : location.origin}${ruta}`;
};

const cancelado = (e: unknown): boolean => {
  const err = e as { name?: string; message?: string } | null;
  return err?.name === "AbortError" || /cancel/i.test(String(err?.message || ""));
};

/** Plugin nativo (solo app). `null` si no está disponible o falla. */
const compartirNativo = async (
  opciones: ShareOptions,
): Promise<ResultadoCompartir | null> => {
  try {
    const { Share } = await import("@capacitor/share");
    await Share.share(opciones);
    return "compartido";
  } catch (e) {
    return cancelado(e) ? "cancelado" : null;
  }
};

/** Copia al portapapeles; `false` si el navegador no lo permite. */
export const alPortapapeles = async (texto: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch {
    /* sin permiso: se prueba el método antiguo */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = texto;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    // En la APK el CSS desactiva la selección (html.app-nativo): el
    // portapapeles antiguo selecciona este campo a mano, así que se le
    // permite por estilo en línea para que la copia siga funcionando.
    ta.style.userSelect = "text";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
};

const dataUrlABlob = (dataUrl: string): Blob => {
  const partes = dataUrl.split(",");
  const mime = (partes[0].match(/:(.*?);/) || [])[1] || "image/png";
  const binario = atob(partes[1] || "");
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new Blob([bytes], { type: mime });
};

/** Texto con enlace: app, panel nativo del navegador o portapapeles. */
export const compartirTexto = async (o: {
  titulo?: string;
  texto: string;
  url?: string;
}): Promise<ResultadoCompartir> => {
  const cuerpo = [o.texto, o.url].filter(Boolean).join("\n");
  if (enNativo()) {
    const r = await compartirNativo({
      title: o.titulo || "GymRiser",
      text: o.texto,
      url: o.url,
    });
    if (r) return r;
  }
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title: o.titulo, text: o.texto, url: o.url });
      return "compartido";
    } catch (e) {
      if (cancelado(e)) return "cancelado";
    }
  }
  return (await alPortapapeles(cuerpo)) ? "copiado" : "error";
};

/** Imagen en PNG: app (archivo en caché + plugin Share), navegador o descarga. */
export const compartirImagen = async (o: {
  dataUrl: string;
  nombre: string;
  titulo?: string;
}): Promise<ResultadoCompartir> => {
  if (enNativo()) {
    try {
      const { Directory, Filesystem } = await import("@capacitor/filesystem");
      await Filesystem.mkdir({
        path: "compartir",
        directory: Directory.Cache,
        recursive: true,
      }).catch(() => {});
      const { uri } = await Filesystem.writeFile({
        path: `compartir/${o.nombre}`,
        data: o.dataUrl.slice(o.dataUrl.indexOf(",") + 1),
        directory: Directory.Cache,
      });
      const r = await compartirNativo({
        files: [uri],
        dialogTitle: o.titulo || "GymRiser",
      });
      if (r) return r;
    } catch {
      /* sin plugin o sin espacio: se intenta desde el navegador */
    }
  }
  try {
    if (typeof navigator !== "undefined" && navigator.share && navigator.canShare) {
      const blob = dataUrlABlob(o.dataUrl);
      const archivo = new File([blob], o.nombre, { type: blob.type || "image/png" });
      if (navigator.canShare({ files: [archivo] })) {
        await navigator.share({ files: [archivo], title: o.titulo });
        return "compartido";
      }
    }
  } catch (e) {
    if (cancelado(e)) return "cancelado";
  }
  try {
    const a = document.createElement("a");
    a.href = o.dataUrl;
    a.download = o.nombre;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return "descargado";
  } catch {
    return "error";
  }
};

/* ---------------------------------------------------------------- */
/* Rutinas personalizadas: se codifican en el enlace para que el     */
/* receptor pueda añadirlas con un toque.                            */
/* ---------------------------------------------------------------- */

const LIMITE_ENLACE = 6000;

/** Claves cortas: el enlace debe caber en un mensaje de texto. */
const compacta = (r: RutinaCustom): string =>
  JSON.stringify({
    n: r.nombre,
    d: r.dias.map((dia) => ({
      t: dia.titulo,
      e: dia.ejercicios
        .filter((ej) => ej.nombre)
        .map((ej) => (ej.detalle ? { n: ej.nombre, d: ej.detalle } : { n: ej.nombre })),
    })),
  });

/** Codifica una rutina en texto plano para el enlace (URL-safe). */
export const codificarRutina = (r: RutinaCustom): string | null => {
  try {
    const json = compacta(r);
    const b64 = btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    return b64.length <= LIMITE_ENLACE ? b64 : null;
  } catch {
    return null;
  }
};

/** Recupera la rutina de un enlace. Devuelve `null` si no es válido. */
export const decodificarRutina = (codigo: string): RutinaDecodificada | null => {
  try {
    const json = decodeURIComponent(escape(atob(codigo.replace(/-/g, "+").replace(/_/g, "/"))));
    const v = JSON.parse(json);
    if (!v || typeof v.n !== "string" || !Array.isArray(v.d)) return null;
    const nombre = v.n.trim().slice(0, 60);
    if (!nombre) return null;
    const dias = v.d
      .slice(0, 30)
      .map((d: any) => {
        if (!d || typeof d.t !== "string" || !Array.isArray(d.e)) return null;
        const ejercicios = d.e
          .slice(0, 30)
          .map((e: any) =>
            e && typeof e.n === "string" && e.n.trim()
              ? { nombre: e.n.trim().slice(0, 80), detalle: typeof e.d === "string" ? e.d.trim().slice(0, 200) : "" }
              : null,
          )
          .filter(Boolean) as { nombre: string; detalle: string }[];
        if (!ejercicios.length) return null;
        return { titulo: d.t.trim().slice(0, 60) || "", ejercicios };
      })
      .filter(Boolean) as { titulo: string; ejercicios: { nombre: string; detalle: string }[] }[];
    return dias.length ? { nombre, dias } : null;
  } catch {
    return null;
  }
};
