// @ts-check
import { defineConfig } from 'astro/config';

// ---------------------------------------------------------------------------
// La web pública y la app son DOS builds distintos del mismo proyecto.
//
//   web  (por defecto)          -> dist/         se publica en GitHub Pages
//   app  (GYMRISER_MODO=app)    -> dist-app/     lo empaqueta el APK
//                                    dist-app-web/ se publica en /app/ de la
//                                    propia web, para instalar la PWA de la
//                                    app desde la página de descarga.
//
// De este modo un cambio de contenido o de diseño de la web NO se refleja en
// la app (que se compila solo cuando cambian sus propios ficheros), ni al
// revés: la web pública sirve la app desde una copia congelada que solo se
// actualiza cuando se publica una Release nueva.
//
// En desarrollo (npm run dev) todo se comporta como la app: en localhost se
// sirve en la raíz y con la interfaz de la app, que es como siempre se han
// probado Ajustes, Registro, Hoy y el perfil.
// ---------------------------------------------------------------------------
export default defineConfig(({ command }) => {
  const esDev = command === 'dev';
  if (esDev) process.env.GYMRISER_MODO = 'app';

  const modo = esDev || process.env.GYMRISER_MODO === 'app' ? 'app' : 'web';
  // base y outDir solo los fija scripts/build.mjs; en dev se usa la raíz.
  const base = process.env.GYMRISER_BASE || '/';
  const outDir = process.env.GYMRISER_OUT || 'dist';

  return {
    site: 'https://gymriser.github.io',
    base,
    outDir,
    i18n: {
      defaultLocale: "es",
      locales: ["es", "en"],
      routing: {
        prefixDefaultLocale: true,
      },
    },
  };
});
