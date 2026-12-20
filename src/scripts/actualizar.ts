/**
 * Versión de la app y actualización de la aplicación.
 *
 * Lo comparten las dos pantallas que lo muestran: Perfil › Acerca de y
 * Perfil › Actualizar. Los dos bloques usan los mismos identificadores, así
 * que basta llamar a esta función desde la página que los muestre.
 *
 * - Versión: dentro de la app Android la trae el sistema (plugin App) y en
 *   la web y en la PWA sale del propio build (PUBLIC_APP_VERSION), con la
 *   misma regla que la APK, así que las dos muestran el mismo número; solo
 *   cambia el entorno en el que se abre.
 * - Actualizar: dentro de la app Android consulta el último release con el
 *   plugin Updater, descarga el APK con progreso y abre el instalador; en la
 *   PWA instalada (sin plugin) hace la misma consulta con fetch y el botón
 *   descarga el APK en el navegador. En la web normal el bloque no se muestra,
 *   porque /es/perfil/actualizar redirige al inicio.
 *
 * El import de @capacitor/* solo se hace con puente nativo: en la web
 * definiría window.Capacitor y el service worker dejaría de registrarse.
 */
export function iniciarActualizacion(): void {
  /** Versión de esta compilación: la misma regla que la APK (ver version.mjs). */
  const VERSION = import.meta.env.PUBLIC_APP_VERSION || "";

  const marcar = (id: string, valor: string): void => {
    const el = document.getElementById(id);
    if (el) el.textContent = valor;
  };

  /* ---------------------------------------------------------------- */
  /* Versión instalada                                                 */
  /* ---------------------------------------------------------------- */
  (async () => {
    const cap = (window as any).Capacitor;
    const nativa = !!(cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform());
    if (!nativa) {
      // Web y PWA: la versión sale del build, la misma que la APK del
      // mismo commit; solo cambia el entorno en el que se abre.
      marcar("v-version", VERSION || "—");
      marcar("v-build", "—");
      const runtime = document.getElementById("v-runtime");
      // PWA instalada: se abre en ventana propia, igual que la app Android.
      const pwa = document.documentElement.dataset.ui === "app";
      marcar("v-runtime", (pwa ? runtime?.dataset.pwa : runtime?.dataset.web) || "Web");
      return;
    }
    try {
      const { App } = await import("@capacitor/app");
      const info = await App.getInfo();
      marcar("v-version", info.version);
      marcar("v-build", String(info.build));
      marcar("v-runtime", "Android");
    } catch {
      marcar("v-version", "—");
      marcar("v-build", "—");
      marcar("v-runtime", "Android");
    }
  })();

  /* ---------------------------------------------------------------- */
  /* Actualizar aplicación                                             */
  /* ---------------------------------------------------------------- */
  (async () => {
    const cap = (window as any).Capacitor;
    const nativa = !!(
      cap && typeof cap.isNativePlatform === "function" && cap.isNativePlatform()
    );
    const pwa = !nativa && document.documentElement.dataset.ui === "app";
    const bloque = document.getElementById("upd-block");
    if ((!nativa && !pwa) || !bloque) return;
    bloque.hidden = false;

    const ds = (bloque as HTMLElement).dataset;
    if (pwa) {
      const desc = document.getElementById("upd-desc");
      if (desc && ds.descPwa) desc.textContent = ds.descPwa;
    }
    const el = (id: string) => document.getElementById(id);
    const estado = el("upd-status");
    const btnCheck = el("upd-check") as HTMLButtonElement | null;
    const btnDl = el("upd-download") as HTMLButtonElement | null;
    const barra = el("upd-bar");
    const relleno = el("upd-bar-fill");
    const cActual = el("upd-current");
    const cUltima = el("upd-latest");

    const decir = (txt: string, clase = "") => {
      if (estado) {
        estado.textContent = txt;
        estado.className = clase;
      }
    };
    const mb = (bytes: number) => {
      const sep = ds.mbSep || ".";
      return (bytes / 1048576).toFixed(1).replace(".", sep) + " MB";
    };
    const numeros = (v: string) =>
      (v || "")
        .replace(/^v/, "")
        .split(".")
        .map((n) => parseInt(n, 10) || 0);
    // ¿`a` es una versión más nueva que `b`? (1.0.21 > 1.0.9)
    const masNueva = (a: string, b: string) => {
      const A = numeros(a);
      const B = numeros(b);
      for (let i = 0; i < Math.max(A.length, B.length); i++) {
        const x = A[i] || 0;
        const y = B[i] || 0;
        if (x > y) return true;
        if (x < y) return false;
      }
      return false;
    };

    let url = "";
    let actual = "";

    let Updater: any = null;
    if (nativa) {
      const { registerPlugin } = await import("@capacitor/core");
      Updater = registerPlugin<any>("Updater");

      // Progreso de la descarga (evento nativo «progress»).
      try {
        await Updater.addListener("progress", (p: any) => {
          if (!p || typeof p.percent !== "number" || p.percent < 0) return;
          if (relleno) relleno.style.width = p.percent + "%";
          decir((ds.downloading || "Descargando…") + " " + p.percent + "%");
        });
      } catch {
        /* sin eventos de progreso: el aviso final sigue funcionando */
      }
    }

    // Última versión publicada: el plugin nativo en la app Android y la
    // propia API de GitHub en la PWA (sin puente, no hay plugin).
    const consultar = async () => {
      if (Updater) {
        const res = await Updater.checkLatest();
        return {
          ultima: (res && res.tag) || "",
          url: (res && res.apkUrl) || "",
          tam: (res && res.apkSize) || 0,
        };
      }
      const r = await fetch(
        "https://api.github.com/repos/GymRiser/GymRiser.github.io/releases/latest",
        { headers: { Accept: "application/vnd.github+json" } }
      );
      if (!r.ok) throw new Error("HTTP " + r.status);
      const rel = await r.json();
      const assets: any[] = Array.isArray(rel.assets) ? rel.assets : [];
      const apk =
        assets.find((a) => /^gymriser-.+\.apk$/.test(a.name || "")) ||
        assets.find((a) => String(a.name || "").endsWith(".apk"));
      if (!apk) throw new Error("sin apk");
      return {
        ultima: rel.tag_name || "",
        url: apk.browser_download_url || "",
        tam: apk.size || 0,
      };
    };

    async function comprobar() {
      if (btnCheck) btnCheck.disabled = true;
      decir(ds.checking || "");
      try {
        // Versión local: la del build (web y PWA) y, dentro de la APK, la
        // que informa el sistema, que es la misma número.
        actual = VERSION;
        try {
          const { App } = await import("@capacitor/app");
          const info = await App.getInfo();
          actual = info.version || actual;
        } catch {
          /* sin puente nativo se queda la versión del build */
        }
        if (cActual) cActual.textContent = actual ? "v" + actual : "—";

        const res = await consultar();
        const ultima = res.ultima;
        url = res.url;
        if (cUltima) cUltima.textContent = ultima || "—";

        if (url && masNueva(ultima, actual)) {
          if (btnDl) {
            btnDl.hidden = false;
            const tam = res.tam ? " (" + mb(res.tam) + ")" : "";
            btnDl.textContent = (ds.dlLabel || "Descargar e instalar") + tam;
          }
          decir((ds.available || "").replace("{v}", ultima), "ok");
        } else {
          if (btnDl) btnDl.hidden = true;
          decir((ds.uptodate || "").replace("{v}", ultima || actual || "—"), "ok");
        }
      } catch (e: any) {
        if (cUltima) cUltima.textContent = "—";
        if (btnDl) btnDl.hidden = true;
        decir((e && e.message) || ds.error || "", "err");
      } finally {
        if (btnCheck) btnCheck.disabled = false;
      }
    }

    btnCheck?.addEventListener("click", comprobar);

    btnDl?.addEventListener("click", async () => {
      if (!url) return;
      if (btnDl) btnDl.disabled = true;
      if (barra) barra.hidden = false;
      if (relleno) relleno.style.width = "0%";
      decir(ds.downloading || "");
      try {
        if (Updater) {
          await Updater.downloadAndInstall({ url });
          if (relleno) relleno.style.width = "100%";
          decir(ds.installer || "", "ok");
        } else {
          // PWA: el navegador descarga el APK y ofrece instalarlo.
          if (relleno) relleno.style.width = "100%";
          decir(ds.dlWeb || "", "ok");
          location.href = url;
        }
      } catch (e: any) {
        if (barra) barra.hidden = true;
        if (relleno) relleno.style.width = "0%";
        if (e && e.code === "needs_permission") decir(ds.permission || "", "err");
        else decir((e && e.message) || ds.error || "", "err");
      } finally {
        if (btnDl) btnDl.disabled = false;
      }
    });

    // Se comprueba al abrir la pantalla; si no hay red, el aviso lo indica y
    // el botón permite reintentarlo.
    comprobar();
  })();
}
