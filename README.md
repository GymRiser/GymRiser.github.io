# GymRiser

Sitio de rutinas, ejercicios y nutrición: una web pública en español e
inglés, una PWA instalable y una app Android nativa (Capacitor) con el
sitio completo dentro del APK.

- Web: <https://gymriser.github.io>
- APK: pestaña **Actions** → *Android APK* → última Release

## Separación entre la web y la app

La web y la app son **dos builds distintos del mismo código** (ver
`astro.config.mjs`). Así, un cambio de contenido o de diseño de la web no
se refleja en la app, ni al revés.

| Build | Comando | Sale en | Quién lo publica |
| :---- | :------ | :------ | :--------------- |
| Web pública | `npm run build` | `dist/` | `deploy.yml`, en cada push |
| App (APK) | `npm run build:app` | `dist-app/` | `android.yml`, dentro del APK |
| App (pública) | `npm run build:app-web` | `dist-app-web/` | `android.yml`, como `app-site.zip` |

La página pública sirve la app en **`/app/`**: ahí es donde se instala la
PWA de la app (con Ajustes, Registro, Hoy y el perfil). Esa copia viene de
la última Release (`app-site.zip`), así que **solo cambia cuando se
publica una Release nueva**. Las pantallas de herramientas que la web
pública no sirve (`/es/ajustes`, `/en/settings`…) redirigen a `/app/`.

### ¿Cuándo se recompila la APK?

`android.yml` solo se lanza cuando cambian ficheros de la app:

- `android/**`
- `capacitor.config.json`
- `astro.config.mjs`
- `scripts/**`
- `package.json` / `package-lock.json`

Un cambio de `src/**` o de `public/**` (contenido, textos, estilos)
**no** recompila la APK. Para llevarlo a la app, se lanza el flujo a mano:
pestaña **Actions** → *Android APK* → **Run workflow**.

## Comandos

| Command                   | Action                                            |
| :------------------------ | :------------------------------------------------ |
| `npm install`             | Instala dependencias                              |
| `npm run dev`             | Servidor de desarrollo en `localhost:4321`        |
| `npm run build`           | Compila la web pública en `./dist/`               |
| `npm run build:app`       | Compila la app del APK en `./dist-app/`           |
| `npm run build:app-web`   | Compila la app publicada en `./dist-app-web/`     |
| `npm run build:todo`      | Los tres builds seguidos                          |
| `npm run preview`         | Previsualiza `./dist/` en local                   |
| `npm run pwa:icons`       | Regenera los iconos de la PWA                     |
| `npm run pwa:fonts`       | Vuelve a autoalojar las tipografías               |
| `npm run astro ...`       | CLI de Astro (`astro add`, `astro check`…)        |

Los tres builds usan `scripts/build.mjs`, que es quien fija el modo, el
`base` y la carpeta de salida; funciona igual en Windows y en Linux.

`npm run dev` trabaja **como la app**: en localhost se sirve en la raíz
con `data-ui="app"`, que es donde viven Ajustes, Registro, Hoy y el
perfil. Las páginas públicas se miran con `npm run build` y
`npm run preview`.

## Notas de la app

- **Aviso a los usuarios**: `public/anuncios.json`. Cada anuncio lleva
  `id`, `fecha`, `titulo`, `texto` (resumen de tres líneas para la
  campanita) y `contenido` (párrafos separados por línea en blanco, con
  enlaces `[texto](https://…)` e imágenes `![descripción](/ruta)`). Un
  `id` repetido no vuelve a avisar. La lista se guarda en el
  dispositivo (se ve también sin conexión) y solo se muestran los
  avisos publicados desde el día de instalación; en una instalación
  nueva aparece además un aviso de bienvenida.
- **Service worker**: cada build genera el suyo (`dist/sw.js`,
  `dist-app/sw.js`, `dist-app-web/sw.js`) con su propio scope y su propio
  nombre de caché, así que la web y la app conviven en el mismo origen sin
  borrarse la caché la una a la otra.
- **Activación del menú de Entrenador**: `backend/crear-clave.mjs <id>`
  firma la clave con `backend/privada.pem`, que está fuera del
  repositorio y **hay que respaldar**.

## Estructura

```text
/
├── public/          contenido y assets estáticos
├── src/
│   ├── pages/       páginas de la web y de la app
│   ├── layouts/     BaseLayout (cabecera, campanita, pie)
│   ├── components/  paneles y bloques reutilizables
│   ├── data/        ejercicios, fichas y rutinas
│   └── styles/      global.css
├── scripts/         build, service worker, comprobaciones
├── android/         proyecto Android de Capacitor
├── backend/         claves de activación y utilidades
└── .github/workflows/  deploy.yml (web) y android.yml (app)
```
