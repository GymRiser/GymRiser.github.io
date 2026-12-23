/**
 * Asistente de bienvenida (solo app): recorre los pasos del diálogo
 * #bienvenida y, al terminar, guarda el perfil (nombre, foto y
 * teléfono) en gymriser:perfil —el mismo almacén que Personalizar—
 * y marca la visita como hecha para no volver a mostrarlo.
 *
 * Solo corre cuando el <head> ha marcado data-bienvenida="1": la
 * primera visita de una instalación nueva. La web pública ni monta el
 * componente.
 */

type Perfil = { nombre: string; avatar: string; telefono: string };

const CLAVE_BIENVENIDA = "gymriser:bienvenida";
const CLAVE_PERFIL = "gymriser:perfil";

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

const guardarPerfil = (p: Perfil): void => {
  try {
    localStorage.setItem(CLAVE_PERFIL, JSON.stringify(p));
  } catch {
    /* sin almacenamiento los cambios no se conservan */
  }
};

/** Marca la primera visita como atendida: ya no se vuelve a abrir. */
const cerrarDefinitivo = (): void => {
  try {
    localStorage.setItem(CLAVE_BIENVENIDA, "hecha");
  } catch {
    /* sin almacenamiento se volverá a preguntar en la próxima apertura */
  }
  document.documentElement.removeAttribute("data-bienvenida");
};

export function iniciarBienvenida(): void {
  if (document.documentElement.dataset.bienvenida !== "1") return;

  const raiz = document.getElementById("bienvenida");
  if (!raiz) return;

  const pasos = Array.from(raiz.querySelectorAll<HTMLElement>(".bv-paso"));
  const puntos = Array.from(raiz.querySelectorAll<HTMLElement>(".bv-punto"));
  const btnSiguiente = raiz.querySelector<HTMLButtonElement>("#bv-siguiente");
  const btnAtras = raiz.querySelector<HTMLButtonElement>("#bv-atras");
  const btnOmitir = raiz.querySelector<HTMLButtonElement>("#bv-omitir");
  if (!pasos.length || !btnSiguiente || !btnAtras || !btnOmitir) return;

  const textoSiguiente = raiz.dataset.siguiente || "Siguiente";
  const textoEmpezar = raiz.dataset.empezar || "Empezar";
  const textoFotoOk = raiz.dataset.fotoOk || "";

  let actual = 0;

  /** Muestra un paso, actualiza puntos y los dos botones de pie. */
  const mostrar = (i: number): void => {
    actual = Math.max(0, Math.min(i, pasos.length - 1));
    pasos.forEach((p, j) => {
      p.hidden = j !== actual;
    });
    puntos.forEach((p, j) => {
      p.classList.toggle("on", j === actual);
    });
    btnAtras.hidden = actual === 0;
    const ult = actual === pasos.length - 1;
    btnSiguiente.textContent = ult ? textoEmpezar : textoSiguiente;
    // Al entrar en el último paso se precarga lo ya guardado.
    if (ult) precargarPerfil();
  };

  /* ---- Último paso: nombre, foto y teléfono ---- */

  const inpNombre = raiz.querySelector<HTMLInputElement>("#bv-nombre");
  const inpTelefono = raiz.querySelector<HTMLInputElement>("#bv-telefono");
  const inpFoto = raiz.querySelector<HTMLInputElement>("#bv-foto");
  const cajaAvatar = raiz.querySelector<HTMLElement>("#bv-avatar");
  const cajaFoto = raiz.querySelector<HTMLElement>("#bv-foto-valor");
  const sinFoto = cajaFoto ? cajaFoto.textContent || "Sin foto" : "";
  let fotoNueva: string | null = null;
  let precargado = false;

  const pintarAvatar = (datos: string): void => {
    if (!cajaAvatar) return;
    cajaAvatar.style.backgroundImage = datos ? `url("${datos}")` : "";
    if (cajaFoto) cajaFoto.textContent = datos ? textoFotoOk : sinFoto;
  };

  /** Rellena los campos con lo que ya hubiera en el dispositivo. */
  const precargarPerfil = (): void => {
    if (precargado) return;
    precargado = true;
    const p = leerPerfil();
    if (inpNombre) inpNombre.value = p.nombre;
    if (inpTelefono) inpTelefono.value = p.telefono;
    if (p.avatar) {
      fotoNueva = null;
      pintarAvatar(p.avatar);
    }
  };

  inpFoto?.addEventListener("change", () => {
    const archivo = inpFoto.files && inpFoto.files[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Mismo recorte centrado a 128x128 que en Personalizar.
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
        fotoNueva = lienzo.toDataURL("image/jpeg", 0.85);
        pintarAvatar(fotoNueva);
      };
      img.src = String(lector.result);
    };
    lector.readAsDataURL(archivo);
    inpFoto.value = "";
  });

  /** Guarda el perfil y cierra el asistente para siempre. */
  const terminar = (): void => {
    const p = leerPerfil();
    const nombre = (inpNombre?.value || "").trim().slice(0, 60);
    const telefono = (inpTelefono?.value || "").trim().slice(0, 25);
    if (nombre) p.nombre = nombre;
    if (telefono) p.telefono = telefono;
    if (fotoNueva) p.avatar = fotoNueva;
    guardarPerfil(p);
    cerrarDefinitivo();
    raiz.hidden = true;
    // Refresca el icono de perfil de la barra superior si hay foto.
    const btn = document.querySelector<HTMLElement>(".nav-perfil");
    if (btn && p.avatar) {
      btn.classList.add("nav-perfil-foto");
      btn.style.backgroundImage = `url("${p.avatar}")`;
      const svg = btn.querySelector("svg");
      if (svg) svg.style.display = "none";
    }
  };

  /* ---- Navegación ---- */

  btnSiguiente.addEventListener("click", () => {
    if (actual === pasos.length - 1) terminar();
    else mostrar(actual + 1);
  });
  btnAtras.addEventListener("click", () => mostrar(actual - 1));
  btnOmitir.addEventListener("click", () => {
    cerrarDefinitivo();
    raiz.hidden = true;
  });

  // Escape solo oculta el asistente en esta sesión y no lo marca como
  // hecho: un golpe de tecla accidental no hace perder el recorrido, que
  // volverá a salir en la próxima apertura. «Omitir» sí lo cierra para
  // siempre, igual que terminarlo.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !raiz.hidden) {
      document.documentElement.removeAttribute("data-bienvenida");
      raiz.hidden = true;
    }
  });

  // Se pinta el primer paso y se quita el hidden del diálogo.
  mostrar(0);
  raiz.hidden = false;
  btnSiguiente.focus();
}
