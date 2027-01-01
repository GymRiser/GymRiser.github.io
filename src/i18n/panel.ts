/**
 * Textos del panel de usuario (/es/perfil y /en/profile) y de la página
 * de cada una de sus opciones (…/perfil/<opción>).
 *
 * Antes vivían en las dos páginas del panel; ahora las comparten el menú,
 * las páginas de cada opción y los componentes de cada vista, así el
 * español y el inglés no se pueden desincronizar.
 *
 * `vistas` es la lista de opciones con página propia: la clave es el
 * slug de la ruta, `titulo` es el h1, `lead` la meta descripción y
 * `script` el arranque que necesita esa página.
 */

/** Metadatos de una opción del panel con página propia. */
export interface VistaMeta {
  /** Título (h1) de la página. */
  titulo: string;
  /** Meta descripción de la página. */
  lead: string;
  /** Script que arranca: datos del panel, entrenador, versión o ninguno. */
  script: "panel" | "entrenador" | "version" | "ninguno";
}

/** Todos los textos del panel, con la misma forma en los dos idiomas. */
export interface TextosPanel {
  title: string;
  lead: string;
  personalizar: string;
  sinNombre: string;
  nombre: string;
  nombrePh: string;
  guardar: string;
  foto: string;
  sinFoto: string;
  fotoOk: string;
  subir: string;
  quitar: string;
  telefono: string;
  telefonoPh: string;
  telefonoGuardado: string;
  idEtiqueta: string;
  copiar: string;
  idCopiado: string;
  idSeleccionar: string;
  tarjeta: string;
  fecha: string;
  guardarMedidas: string;
  compartirTarjeta: string;
  registros: string;
  progreso: string;
  rutinas: string;
  nombreRutina: string;
  nombreRutinaPh: string;
  guardarRutina: string;
  anadirDia: string;
  copia: string;
  exportar: string;
  subExportar: string;
  importar: string;
  subImportar: string;
  volver: string;
  mPerfil: string;
  mProgreso: string;
  mRutinas: string;
  mHoy: string;
  mComunidad: string;
  mRegistro: string;
  mAjustes: string;
  mEntrenador: string;
  mcopia: string;
  mAcerca: string;
  mNotas: string;
  mActualizar: string;
  notasTitulo: string;
  notasLead: string;
  vistas: Record<string, VistaMeta>;
}

export const TEXTOS: Record<"es" | "en", TextosPanel> = {
  es: {
    title: "Perfil",
    lead: "Tu nombre, tus medidas y tus rutinas personalizadas. Todo se guarda en este dispositivo y se usa sin conexión.",
    personalizar: "Personalizar",
    sinNombre: "Sin nombre",
    nombre: "Nombre",
    nombrePh: "Tu nombre",
    guardar: "Guardar",
    foto: "Foto de perfil",
    sinFoto: "Sin foto",
    fotoOk: "Foto guardada en este dispositivo",
    subir: "Subir",
    quitar: "Quitar",
    telefono: "Teléfono",
    telefonoPh: "Tu número de teléfono",
    telefonoGuardado: "Teléfono guardado.",
    idEtiqueta: "ID de usuario",
    copiar: "Copiar",
    idCopiado: "ID copiado al portapapeles.",
    idSeleccionar: "ID seleccionado: cópialo con el menú del teléfono.",
    tarjeta: "Tarjeta personal",
    fecha: "Fecha",
    guardarMedidas: "Guardar medidas",
    compartirTarjeta: "Compartir tarjeta",
    registros: "Registros",
    progreso: "Progreso mensual",
    rutinas: "Mis rutinas",
    nombreRutina: "Nombre de la rutina",
    nombreRutinaPh: "Mi rutina",
    guardarRutina: "Guardar rutina",
    anadirDia: "Añadir día",
    copia: "Copia de seguridad",
    exportar: "Exportar datos",
    subExportar: "Descarga tus datos a un archivo",
    importar: "Importar datos",
    subImportar: "Restaura una copia guardada",
    volver: "Menú",
    mPerfil: "Tarjeta personal",
    mProgreso: "Progreso",
    mRutinas: "Mis rutinas",
    mHoy: "Hoy",
    mComunidad: "Comunidad",
    mRegistro: "Registro",
    mAjustes: "Ajustes",
    mEntrenador: "Entrenador",
    mcopia: "Copia de seguridad",
    mAcerca: "Acerca de",
    mNotas: "Notas de versión",
    mActualizar: "Actualizar",
    notasTitulo: "Cambios de cada versión",
    notasLead: "Lo que ha ido añadiendo GymRiser, de la versión más nueva a la más antigua.",
    vistas: {
      personalizar: {
        titulo: "Personalizar",
        lead: "Nombre, foto, teléfono e ID de usuario guardados en este dispositivo.",
        script: "panel",
      },
      "tarjeta-personal": {
        titulo: "Tarjeta personal",
        lead: "Registra tus medidas y consulta los registros guardados.",
        script: "panel",
      },
      progreso: {
        titulo: "Progreso",
        lead: "Evolución mensual de cada medida guardada.",
        script: "panel",
      },
      rutinas: {
        titulo: "Mis rutinas",
        lead: "Crea y guarda tus propias rutinas de entrenamiento.",
        script: "panel",
      },
      entrenador: {
        titulo: "Entrenador",
        lead: "Menú de entrenador con activación en línea.",
        script: "entrenador",
      },
      "copia-de-seguridad": {
        titulo: "Copia de seguridad",
        lead: "Exporta tus datos a un archivo o importa una copia guardada.",
        script: "panel",
      },
      "acerca-de": {
        titulo: "Acerca de",
        lead: "Versión, autor y contacto de GymRiser.",
        script: "version",
      },
      "notas-de-version": {
        titulo: "Notas de versión",
        lead: "Lo que ha ido añadiendo GymRiser, de la versión más nueva a la más antigua.",
        script: "ninguno",
      },
      actualizar: {
        titulo: "Actualizar",
        lead: "Comprueba si hay una versión nueva y descárgala.",
        script: "version",
      },
    },
  },
  en: {
    title: "Profile",
    lead: "Your name, your measurements and your custom routines. Everything is stored on this device and works offline.",
    personalizar: "Customize",
    sinNombre: "No name yet",
    nombre: "Name",
    nombrePh: "Your name",
    guardar: "Save",
    foto: "Profile photo",
    sinFoto: "No photo yet",
    fotoOk: "Photo stored on this device",
    subir: "Upload",
    quitar: "Remove",
    telefono: "Phone",
    telefonoPh: "Your phone number",
    telefonoGuardado: "Phone saved.",
    idEtiqueta: "User ID",
    copiar: "Copy",
    idCopiado: "ID copied to the clipboard.",
    idSeleccionar: "ID selected: copy it with your phone's menu.",
    tarjeta: "Personal card",
    fecha: "Date",
    guardarMedidas: "Save measurements",
    compartirTarjeta: "Share card",
    registros: "Entries",
    progreso: "Monthly progress",
    rutinas: "My routines",
    nombreRutina: "Routine name",
    nombreRutinaPh: "My routine",
    guardarRutina: "Save routine",
    anadirDia: "Add day",
    copia: "Backup",
    exportar: "Export data",
    subExportar: "Download your data to a file",
    importar: "Import data",
    subImportar: "Restore a saved copy",
    volver: "Menu",
    mPerfil: "Personal card",
    mProgreso: "Progress",
    mRutinas: "My routines",
    mHoy: "Today",
    mComunidad: "Community",
    mRegistro: "Log",
    mAjustes: "Settings",
    mEntrenador: "Trainer",
    mcopia: "Backup",
    mAcerca: "About",
    mNotas: "Release notes",
    mActualizar: "Update",
    notasTitulo: "Changes in each version",
    notasLead: "What GymRiser has added over time, from the newest version to the oldest.",
    vistas: {
      customize: {
        titulo: "Customize",
        lead: "Name, photo, phone and user ID stored on this device.",
        script: "panel",
      },
      "personal-card": {
        titulo: "Personal card",
        lead: "Log your measurements and review the saved entries.",
        script: "panel",
      },
      progress: {
        titulo: "Progress",
        lead: "Monthly evolution of each saved measurement.",
        script: "panel",
      },
      routines: {
        titulo: "My routines",
        lead: "Create and save your own training routines.",
        script: "panel",
      },
      trainer: {
        titulo: "Trainer",
        lead: "Trainer menu with online activation.",
        script: "entrenador",
      },
      backup: {
        titulo: "Backup",
        lead: "Export your data to a file or import a saved copy.",
        script: "panel",
      },
      about: {
        titulo: "About",
        lead: "Version, author and contact of GymRiser.",
        script: "version",
      },
      "release-notes": {
        titulo: "Release notes",
        lead: "What GymRiser has added over time, from the newest version to the oldest.",
        script: "ninguno",
      },
      update: {
        titulo: "Update",
        lead: "Check for a new version and download it.",
        script: "version",
      },
    },
  },
};
