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
// probado Ajustes, Registro, Hoy y el perfil (lo decide BaseLayout con
// import.meta.env.DEV).
//
// OJO: esto tiene que ser un OBJETO. Astro NO acepta defineConfig(función):
// una función se descarta en silencio y quedan los valores por defecto (sin
// site, sin i18n, sin outDir), lo que rompe el build al prerenderizar.
//
// base y outDir los fija scripts/build.mjs con GYMRISER_BASE y GYMRISER_OUT;
// sin esos valores se usa la raíz y ./dist, que es lo que quiere la web.
// ---------------------------------------------------------------------------
export default defineConfig({
  site: 'https://gymriser.github.io',
  base: process.env.GYMRISER_BASE || '/',
  outDir: process.env.GYMRISER_OUT || 'dist',
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: {
      prefixDefaultLocale: true,
    },
  },
});
