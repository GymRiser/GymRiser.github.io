/**
 * Notas de versión de la app: se muestran en el panel de usuario
 * (Perfil › Notas de versión). Es contenido estático del propio build,
 * sin red y sin enlaces: cada entrada lleva la versión, la fecha y los
 * cambios en los dos idiomas, siempre el mismo número de puntos.
 *
 * El orden va de la versión más nueva a la más antigua.
 */
export interface NotaVersion {
  version: string;
  fecha: { es: string; en: string };
  es: string[];
  en: string[];
}

export const NOTAS: NotaVersion[] = [
  {
    version: "1.0.74",
    fecha: { es: "2 de enero de 2027", en: "2 January 2027" },
    es: [
      "Las tarjetas del catálogo muestran ahora la misma animación 3D que la ficha de cada ejercicio.",
      "Hoy: si la próxima sesión no es mañana, ya no se dice «Mañana: lunes» un sábado, sino «Próximo entreno» con el día que toca.",
      "Limpieza: fuera 486 fotos fijas que ya no se usaban; la web y la PWA pesan menos y cargan más rápido.",
      "Comunidad: ya no se ve un texto técnico suelto debajo de la lista.",
    ],
    en: [
      "Catalog cards now show the same 3D animation as each exercise sheet.",
      "Today: if the next session is not literally tomorrow, it no longer says “Tomorrow: Monday” on a Saturday; it now says “Next workout” with the right day.",
      "Cleanup: 486 unused photos removed from the site; web and PWA are lighter and faster.",
      "Community: a stray technical text no longer shows under the list.",
    ],
  },
  {
    version: "1.0.73",
    fecha: { es: "2 de enero de 2027", en: "2 January 2027" },
    es: [
      "Las animaciones 3D de los ejercicios viajan dentro de la app: ya se muestran sin necesidad de internet.",
      "La PWA sigue descargándolas la primera vez que abres cada ficha con conexión y luego las guarda en caché.",
    ],
    en: [
      "The 3D exercise animations now ship inside the app: they play with no internet connection.",
      "The PWA still downloads them the first time you open each sheet online and then keeps them cached.",
    ],
  },
  {
    version: "1.0.72",
    fecha: { es: "2 de enero de 2027", en: "2 January 2027" },
    es: [
      "En Comunidad cada persona se muestra con su avatar pequeño y redondo junto a su nombre: sin ID ni bandera de país.",
      "Arreglado el tamaño de los avatares, que antes salían enormes y sin recortar.",
    ],
    en: [
      "In Community each person now shows a small round avatar next to their name: no ID or country flag.",
      "Fixed avatar sizing, which previously appeared huge and uncropped.",
    ],
  },
  {
    version: "1.0.71",
    fecha: { es: "2 de enero de 2027", en: "2 January 2027" },
    es: [
      "Catálogo de ejercicios ampliado de 256 a 624, con datos y técnica en español e inglés de open-exercises-3d.",
      "514 de los 624 ejercicios muestran ahora una animación 3D en loop en su ficha (se descarga al abrir la ficha y queda en caché).",
      "Las rutinas, favoritos y registros guardados siguen igual: los ejercicios que ya conocías conservan su ficha y sus datos.",
    ],
    en: [
      "Exercise catalog expanded from 256 to 624, with data and technique in Spanish and English from open-exercises-3d.",
      "514 of the 624 exercises now show a looping 3D animation on their sheet (downloaded when you open it and then cached).",
      "Your routines, favorites and logs stay the same: exercises you already knew keep their sheet and data.",
    ],
  },
  {
    version: "1.0.70",
    fecha: { es: "1 de enero de 2027", en: "1 January 2027" },
    es: [
      "Nueva sección Comunidad en el menú de Perfil: la lista de las personas que usan GymRiser en todo el mundo, con foto, país y buscador.",
      "La lista se actualiza sola cada 10 minutos y también al volver a tener conexión; sin red se muestra la última guardada.",
      "Al conectar la app te das de alta automáticamente: solo se publican tu nombre, tu país y tu foto, nunca tu teléfono.",
    ],
    en: [
      "New Community section in the Profile menu: the list of people using GymRiser around the world, with photo, country and search.",
      "The list refreshes every 10 minutes and also when the connection comes back; offline it shows the last saved one.",
      "When the app comes online you are added automatically: only your name, country and photo are published, never your phone.",
    ],
  },
  {
    version: "1.0.69",
    fecha: { es: "23 de diciembre de 2026", en: "23 December 2026" },
    es: [
      "Al instalar la app por primera vez aparece un asistente de bienvenida: pantallas de «Siguiente» que presentan GymRiser paso a paso.",
      "Al terminar el asistente se configura el perfil (nombre, foto y teléfono) sin salir de la pantalla; se puede omitir en cualquier momento.",
    ],
    en: [
      "On first install the app shows a welcome tour: “Next” screens introducing GymRiser step by step.",
      "At the end of the tour you set up your profile (name, photo and phone) without leaving the screen; it can be skipped at any time.",
    ],
  },
  {
    version: "1.0.68",
    fecha: { es: "22 de diciembre de 2026", en: "22 December 2026" },
    es: [
      "La selección de texto vuelve a la APK: al seleccionar aparece una barra propia con Copiar, Cortar y Pegar.",
      "El menú flotante de Android sigue bloqueado: era el que enseñaba la imagen de arranque en vez de las opciones.",
    ],
    en: [
      "Text selection is back in the APK: selecting text shows its own bar with Copy, Cut and Paste.",
      "Android's floating menu stays blocked: it was the one showing the launch image instead of the options.",
    ],
  },
  {
    version: "1.0.67",
    fecha: { es: "22 de diciembre de 2026", en: "22 December 2026" },
    es: [
      "La selección queda bloqueada también dentro de los campos de texto: en la APK ya no se abre el menú flotante que hacía fallar la app.",
    ],
    en: [
      "Selection is now also blocked inside text fields: in the APK the floating menu that broke the app no longer opens.",
    ],
  },
  {
    version: "1.0.66",
    fecha: { es: "21 de diciembre de 2026", en: "21 December 2026" },
    es: [
      "Se desactiva la selección de texto en la APK: al seleccionar, el menú de copiar/pegar fallaba y mostraba la imagen de arranque.",
    ],
    en: [
      "Text selection is disabled in the APK: when selecting, the copy/paste menu failed and showed the launch image.",
    ],
  },
  {
    version: "1.0.65",
    fecha: { es: "21 de diciembre de 2026", en: "21 December 2026" },
    es: [
      "En Android, el fondo de la ventana se fija al color de la app: un parpadeo al seleccionar texto ya no deja ver la pantalla de arranque.",
    ],
    en: [
      "On Android, the window background is pinned to the app colour: a flicker when selecting text no longer reveals the launch screen.",
    ],
  },
  {
    version: "1.0.64",
    fecha: { es: "21 de diciembre de 2026", en: "21 December 2026" },
    es: [
      "Los avisos se guardan en el dispositivo: se siguen viendo sin conexión y lo ya leído no vuelve a salir como pendiente.",
      "Botón «Marcar todas como leídas» en la campanita, y cada aviso se marca al abrirlo.",
      "En una instalación nueva aparece el aviso de bienvenida y solo se muestran los anuncios publicados desde el día de instalación.",
      "Si hay una versión nueva de la app, también se anuncia en la campanita.",
    ],
    en: [
      "Notices are stored on the device: they still show offline and read ones no longer reappear as pending.",
      "\"Mark all as read\" button in the bell, and each notice is marked when opened.",
      "A fresh install shows the welcome notice, and only announcements published from the install day onwards are shown.",
      "When a new app version is available, it is also announced in the bell.",
    ],
  },
  {
    version: "1.0.63",
    fecha: { es: "19 de diciembre de 2026", en: "19 December 2026" },
    es: [
      "Cada opción del panel de usuario es ahora una página propia, con botón de vuelta al menú.",
      "Personalizar añade el teléfono y el ID del usuario, con botón para copiar el ID.",
      "La PWA instalada desde la web abre la app en vez de la web pública.",
      "En Android, al seleccionar un texto ya no se queda la pantalla de arranque (negra con el logo).",
    ],
    en: [
      "Each profile option is now its own page, with a back button to the menu.",
      "Customize adds the phone and the user ID, with a button to copy the ID.",
      "The PWA installed from the site opens the app instead of the public website.",
      "On Android, selecting text no longer leaves the launch screen (black with the logo) stuck.",
    ],
  },
  {
    version: "1.0.56",
    fecha: { es: "18 de diciembre de 2026", en: "18 December 2026" },
    es: [
      "Vista de detalle de cada aviso con imágenes y enlaces.",
      "Aviso de sistema de Android cuando se publica un aviso nuevo.",
    ],
    en: [
      "Full view of each notice with images and links.",
      "Android system notification when a new notice is published.",
    ],
  },
  {
    version: "1.0.55",
    fecha: { es: "18 de diciembre de 2026", en: "18 December 2026" },
    es: [
      "Campana de avisos en la cabecera con las novedades publicadas.",
      "Resumen de tres líneas de cada aviso en la lista.",
    ],
    en: [
      "Notice bell in the header with the news published on the site.",
      "Three-line summary of each notice in the list.",
    ],
  },
  {
    version: "1.0.54",
    fecha: { es: "18 de diciembre de 2026", en: "18 December 2026" },
    es: [
      "Menú de Entrenador activado con una clave de activación.",
      "La clave queda ligada a este dispositivo y el menú funciona sin conexión.",
    ],
    en: [
      "Trainer menu unlocked with an activation key.",
      "The key is tied to this device and the menu works offline.",
    ],
  },
  {
    version: "1.0.48",
    fecha: { es: "17 de diciembre de 2026", en: "17 December 2026" },
    es: ["Correcciones de interfaz reportadas desde la app."],
    en: ["Interface fixes reported from the app."],
  },
  {
    version: "1.0.47",
    fecha: { es: "17 de diciembre de 2026", en: "17 December 2026" },
    es: [
      "Se comparten ejercicios, rutinas y la tarjeta personal.",
      "Las rutinas compartidas se abren dentro de la app.",
    ],
    en: [
      "Exercises, routines and the personal card can be shared.",
      "Shared routines open inside the app.",
    ],
  },
  {
    version: "1.0.46",
    fecha: { es: "17 de diciembre de 2026", en: "17 December 2026" },
    es: [
      "Navegación con barra de pestañas en la parte inferior.",
      "Corregido el enlace de idioma dentro de la app.",
    ],
    en: [
      "Navigation with a tab bar at the bottom.",
      "Fixed the language link inside the app.",
    ],
  },
  {
    version: "1.0.41",
    fecha: { es: "16 de diciembre de 2026", en: "16 December 2026" },
    es: [
      "Panel de usuario con perfil, progreso mensual y rutinas propias.",
      "Medidas y peso guardados en este dispositivo.",
    ],
    en: [
      "User panel with profile, monthly progress and custom routines.",
      "Measurements and weight stored on this device.",
    ],
  },
  {
    version: "1.0.37",
    fecha: { es: "16 de diciembre de 2026", en: "16 December 2026" },
    es: ["Pantalla Hoy con el entrenamiento del día."],
    en: ["Today screen with the training for the day."],
  },
  {
    version: "1.0.36",
    fecha: { es: "16 de diciembre de 2026", en: "16 December 2026" },
    es: ["Pantalla Registro con el historial de sesiones."],
    en: ["Log screen with the session history."],
  },
  {
    version: "1.0.35",
    fecha: { es: "16 de diciembre de 2026", en: "16 December 2026" },
    es: ["Temporizador de descanso entre series."],
    en: ["Rest timer between sets."],
  },
];
