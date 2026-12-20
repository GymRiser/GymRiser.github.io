/// <reference types="astro/client" />

/**
 * Versión de la compilación en curso (scripts/build.mjs la exporta como
 * PUBLIC_APP_VERSION con la misma regla que la APK: 1.0.<nº de commits>).
 * La leen «Acerca de» y «Actualizar» para mostrar en la web y en la PWA el
 * mismo número que la app Android.
 */
interface ImportMetaEnv {
  readonly PUBLIC_APP_VERSION?: string;
}
