/**
 * Sugerencias de una lista (el catálogo de ejercicios) bajo un campo
 * de texto. Compartido por el panel de usuario y el menú de
 * entrenador.
 *
 * El `<datalist>` nativo se quedaba pintado en transparente al tocar
 * fuera del campo dentro del WebView de la app, así que se usa una
 * lista propia colocada con posición fija:
 *
 *   - se abre al enfocar o al escribir (máximo 8 opciones);
 *   - se elige en «pointerup» y en «click»: en táctil el «click» puede
 *     llegar tarde o no llegar si el toque se interpreta como scroll;
 *   - se cierra al tocar fuera, al perder el foco (con retaso, para
 *     dar tiempo a elegir) y al hacer scroll fuera de la propia lista,
 *     que en táctil es desplazable;
 *   - se vuelve a colocar al cambiar el tamaño de la ventana, que es
 *     cuando el teclado del móvil aparece o desaparece.
 */

let caja: HTMLDivElement | null = null;
let campo: HTMLInputElement | null = null;
let escuchasPuestas = false;
/** Mientras se elige una opción no debe reabrirse la lista. */
let elegiendo = false;

const cerrar = (): void => {
  caja?.remove();
  caja = null;
  campo = null;
};

const ponerEscuchas = (): void => {
  if (escuchasPuestas) return;
  escuchasPuestas = true;

  // Toque fuera de la lista: se cierra al momento. Tocar el propio
  // campo no la cierra, porque el «blur» y el «focus» vuelven a abrir.
  document.addEventListener("pointerdown", (ev) => {
    if (!caja) return;
    const destino = ev.target as Node;
    const enCampo = destino instanceof HTMLInputElement && destino.classList.contains("pf-sug-campo");
    if (!caja.contains(destino) && !enCampo) cerrar();
  });
  // Al cambiar el tamaño de la ventana (teclado del móvil) la lista se
  // vuelve a colocar; solo se cierra si el desplazamiento viene de
  // fuera de la propia lista, que es scrollable en táctil.
  window.addEventListener("resize", () => {
    if (campo && document.activeElement === campo) campo.dispatchEvent(new Event("input"));
  });
  window.addEventListener(
    "scroll",
    (ev) => {
      if (!caja) return;
      const tgt = ev.target;
      if (!(tgt instanceof Node) || !caja.contains(tgt)) cerrar();
    },
    true
  );
};

/**
 * Añade la lista de sugerencias a un campo. `nombres` es la lista
 * completa (se filtra con lo que se escribe). Segura de llamar más de
 * una vez por campo.
 */
export const conSugerencias = (inp: HTMLInputElement, nombres: string[]): void => {
  ponerEscuchas();
  inp.classList.add("pf-sug-campo");
  if (inp.dataset.sug === "1") return;
  inp.dataset.sug = "1";

  const mostrar = (): void => {
    if (elegiendo) return;
    const q = inp.value.trim().toLowerCase();
    const lista = (q ? nombres.filter((n) => n.toLowerCase().includes(q)) : nombres).slice(0, 8);
    cerrar();
    if (!lista.length) return;
    const cajaNueva = document.createElement("div");
    cajaNueva.className = "pf-sug";
    for (const nombre of lista) {
      const op = document.createElement("button");
      op.type = "button";
      op.className = "pf-sug-op";
      op.textContent = nombre;
      // En táctil el «click» puede llegar tarde (o no llegar si el
      // toque se interpreta como scroll): se elige también en
      // «pointerup», que cae siempre dentro del mismo gesto. El blur
      // del campo cierra con retaso, dando tiempo a ambos eventos.
      // Al fijar el valor se avisa con un «input»: el editor de rutinas
      // del entrenador guarda lo que se escribe en ese evento.
      const elegir = () => {
        elegiendo = true;
        inp.value = nombre;
        cerrar();
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        elegiendo = false;
      };
      op.addEventListener("pointerup", (ev) => {
        if (op.contains(ev.target as Node)) elegir();
      });
      op.addEventListener("click", elegir);
      cajaNueva.appendChild(op);
    }
    const r = inp.getBoundingClientRect();
    const alto = Math.min(lista.length * 33 + 10, 212);
    const arriba = r.bottom + 4 + alto > window.innerHeight && r.top - alto - 4 > 0;
    if (arriba) cajaNueva.classList.add("arriba");
    cajaNueva.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - r.width - 8))}px`;
    cajaNueva.style.top = arriba ? `${r.top - 4}px` : `${r.bottom + 4}px`;
    cajaNueva.style.width = `${r.width}px`;
    document.body.appendChild(cajaNueva);
    caja = cajaNueva;
    campo = inp;
  };

  inp.addEventListener("focus", mostrar);
  inp.addEventListener("input", mostrar);
  inp.addEventListener("blur", () => window.setTimeout(cerrar, 250));
};
