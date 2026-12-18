/**
 * Diálogo de confirmación propio.
 *
 * El `window.confirm` del WebView se dibuja en muchos móviles como un
 * cartel negro a casi toda la pantalla con el icono de la aplicación,
 * así que se sustituye por una tarjeta del sitio: mismo aspecto oscuro
 * de siempre, tamaño contenido y botones explícitos.
 */

export type OpcionesConfirmar = {
  mensaje: string;
  /** Texto del botón de aceptar (p. ej. "Eliminar"). */
  ok?: string;
  /** Texto del botón de cancelar. */
  cancelar?: string;
  /** Estilo rojo para acciones destructivas. */
  peligro?: boolean;
};

let abierto = false;

export const confirmar = (o: OpcionesConfirmar): Promise<boolean> => {
  if (abierto) return Promise.resolve(false);
  abierto = true;

  return new Promise<boolean>((resolver) => {
    const overlay = document.createElement("div");
    overlay.className = "dlg-overlay";
    overlay.setAttribute("role", "presentation");

    const tarjeta = document.createElement("div");
    tarjeta.className = "dlg-tarjeta";
    tarjeta.setAttribute("role", "alertdialog");
    tarjeta.setAttribute("aria-modal", "true");

    const mensaje = document.createElement("p");
    mensaje.className = "dlg-msg";
    mensaje.textContent = o.mensaje;

    const acciones = document.createElement("div");
    acciones.className = "dlg-acciones";

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "dlg-btn sec";
    cancel.textContent = o.cancelar || "Cancelar";

    const ok = document.createElement("button");
    ok.type = "button";
    ok.className = o.peligro ? "dlg-btn ok pel" : "dlg-btn ok";
    ok.textContent = o.ok || "Aceptar";

    acciones.append(cancel, ok);
    tarjeta.append(mensaje, acciones);
    overlay.appendChild(tarjeta);

    let cerrado = false;
    const cerrar = (resultado: boolean): void => {
      if (cerrado) return;
      cerrado = true;
      abierto = false;
      document.removeEventListener("keydown", tecla, true);
      overlay.remove();
      resolver(resultado);
    };

    const tecla = (ev: KeyboardEvent): void => {
      if (ev.key === "Escape") {
        ev.stopPropagation();
        cerrar(false);
      }
    };

    cancel.addEventListener("click", () => cerrar(false));
    ok.addEventListener("click", () => cerrar(true));
    // Toque fuera de la tarjeta: se cancela (como en los diálogos).
    overlay.addEventListener("pointerdown", (ev) => {
      if (!tarjeta.contains(ev.target as Node)) cerrar(false);
    });

    document.addEventListener("keydown", tecla, true);
    document.body.appendChild(overlay);
    cancel.focus();
  });
};
