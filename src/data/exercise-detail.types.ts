/**
 * Ficha ampliada de un ejercicio.
 *
 * Los bloques nuevos conviven en ficheros JSON propios
 * (src/data/exercise-details/dNN.json), separados de los datos básicos,
 * para poder ampliarlos por partes sin tocar los ficheros grandes.
 *
 * Reglas de contenido:
 *   - Sin enlaces externos, sin promesas médicas ni diagnósticos.
 *   - Cada bloque habla de ESTE ejercicio (nada de texto genérico).
 *   - Espejo ES/EN: los dos idiomas dicen lo mismo, no son traducciones
 *     literales palabra por palabra.
 */
export type ExerciseDetail = {
  /** id del ejercicio al que pertenece (debe existir en exercises). */
  id: string;

  /** Material necesario: "Barra, banco plano, discos". */
  equipmentEs: string;
  equipmentEn: string;

  /** Nivel: Inicial | Intermedio | Avanzado  /  Beginner | Intermediate | Advanced */
  levelEs: string;
  levelEn: string;

  /** Técnica en detalle: setup, ejecución, respiración, ritmo y rango. */
  techniqueEs: string[];
  techniqueEn: string[];

  /** Errores comunes: qué NO hacer. */
  mistakesEs: string[];
  mistakesEn: string[];

  /** Qué puede ocurrir si se hace mal. */
  risksEs: string[];
  risksEn: string[];

  /** Lo que suele fallar en los principiantes. */
  beginnerEs: string[];
  beginnerEn: string[];

  /** Claves del entrenador. */
  tipsEs: string[];
  tipsEn: string[];

  /** Variaciones, progresiones y regresiones. */
  variationsEs: string[];
  variationsEn: string[];
};
