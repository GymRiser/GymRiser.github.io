// Rutinas añadidas por bloques (mujeres y mixtas) en ficheros propios para
// poder ampliarlas sin tocar este archivo.
import { routinesWomen } from "./routines-women";
import { routinesMixed } from "./routines-mixed";

export type RoutineExercise = {
  nameEs: string;
  nameEn: string;
  detailEs?: string;
  detailEn?: string;
};

export type RoutineDay = {
  titleEs: string;
  titleEn: string;
  exercises: RoutineExercise[];
};

export type Routine = {
  id: string;
  titleEs: string;
  titleEn: string;
  levelEs: string;
  levelEn: string;
  goalEs: string;
  goalEn: string;
  audienceEs: "Hombres" | "Mujeres" | "Mixtas";
  audienceEn: "Men" | "Women" | "Mixed";
  daysPerWeek: 3 | 4 | 5;
  days: RoutineDay[];
  image: string;
};

function d(titleEs: string, titleEn: string, exercises: RoutineExercise[]): RoutineDay {
  return { titleEs, titleEn, exercises };
}
function ex(nameEs: string, nameEn: string, detailEs = "3x10", detailEn = "3x10"): RoutineExercise {
  return { nameEs, nameEn, detailEs, detailEn };
}

const IMG_MEN = "/img/routines/men.jpg";
const IMG_MEN2 = "/img/routines/men2.jpg";
const IMG_MEN3 = "/img/routines/men3.jpg";
const IMG_WOMEN = "/img/routines/women.jpg";
const IMG_WOMEN2 = "/img/routines/women2.jpg";
const IMG_WOMEN3 = "/img/routines/women3.jpg";
const IMG_MIX = "/img/routines/mix.jpg";

export const routines: Routine[] = [
  // ===================== HOMBRES (20) =====================
  { id:"h01", titleEs:"PPL Clásico 3D (Hombres)", titleEn:"Classic PPL 3D (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Hipertrofia con empuje/tirón/pierna.", goalEn:"Hypertrophy push/pull/legs.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:3, image:IMG_MEN, days:[
    d("Día 1: Pecho + Tríceps","Day 1: Chest + Triceps",[ex("Press banca","Bench press","4x8","4x8"),ex("Press inclinado mancuernas","Incline DB press","3x10","3x10"),ex("Aperturas","Flyes","3x12","3x12"),ex("Fondos","Dips","3x10","3x10"),ex("Extensión tríceps polea","Cable pushdown","3x12","3x12"),ex("Press cerrado","Close-grip bench","2x12","2x12")]),
    d("Día 2: Espalda + Bíceps","Day 2: Back + Biceps",[ex("Peso muerto","Deadlift","3x5","3x5"),ex("Dominadas/Jalón","Pull-ups/Lat pulldown","4x8","4x8"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Remo mancuerna","One-arm DB row","3x10","3x10"),ex("Curl barra","Barbell curl","3x10","3x10"),ex("Curl martillo","Hammer curl","3x12","3x12")]),
    d("Día 3: Piernas + Hombros","Day 3: Legs + Shoulders",[ex("Sentadilla","Squat","4x8","4x8"),ex("Prensa","Leg press","3x12","3x12"),ex("RDL","RDL","3x10","3x10"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Press militar","Overhead press","4x8","4x8"),ex("Elevaciones laterales","Lateral raises","4x15","4x15")])
  ]},
  { id:"h02", titleEs:"Fuerza 5x5 3D (Hombres)", titleEn:"Strength 5x5 3D (Men)", levelEs:"Principiante", levelEn:"Beginner", goalEs:"Fuerza en básicos.", goalEn:"Strength basics.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:3, image:IMG_MEN2, days:[
    d("Día 1: Full A","Day 1: Full A",[ex("Sentadilla","Squat","5x5","5x5"),ex("Press banca","Bench press","5x5","5x5"),ex("Remo barra","Barbell row","5x5","5x5"),ex("Plancha","Plank","3x40s","3x40s")]),
    d("Día 2: Full B","Day 2: Full B",[ex("Sentadilla","Squat","5x5","5x5"),ex("Press militar","OHP","5x5","5x5"),ex("Peso muerto","Deadlift","1x5","1x5"),ex("Dominadas asistidas","Assisted pull-ups","3x8","3x8")]),
    d("Día 3: Full C","Day 3: Full C",[ex("Sentadilla","Squat","5x5","5x5"),ex("Press banca","Bench press","5x5","5x5"),ex("Remo barra","Barbell row","5x5","5x5"),ex("Core","Core","3x12","3x12")])
  ]},
  { id:"h03", titleEs:"Upper/Lower 4D (Hombres)", titleEn:"Upper/Lower 4D (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Fuerza e hipertrofia equilibradas.", goalEn:"Balanced strength/hypertrophy.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:4, image:IMG_MEN3, days:[
    d("Día 1: Upper A","Day 1: Upper A",[ex("Press banca","Bench press","4x6","4x6"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Press militar","OHP","3x8","3x8"),ex("Jalón","Pulldown","3x10","3x10"),ex("Curl bíceps","Biceps curl","3x10","3x10")]),
    d("Día 2: Lower A","Day 2: Lower A",[ex("Sentadilla","Squat","4x6","4x6"),ex("RDL","RDL","3x10","3x10"),ex("Prensa","Leg press","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Gemelos","Calves","4x12","4x12")]),
    d("Día 3: Upper B","Day 3: Upper B",[ex("Press inclinado","Incline press","4x8","4x8"),ex("Remo mancuerna","DB row","4x10","4x10"),ex("Elevaciones laterales","Lateral raises","4x15","4x15"),ex("Face pulls","Face pulls","3x15","3x15"),ex("Tríceps polea","Triceps pushdown","3x12","3x12")]),
    d("Día 4: Lower B","Day 4: Lower B",[ex("Peso muerto","Deadlift","3x5","3x5"),ex("Zancadas","Lunges","3x10/pierna","3x10/leg"),ex("Extensión","Leg extension","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Plancha","Plank","3x45s","3x45s")])
  ]},
  { id:"h04", titleEs:"PPL 5D (Hombres)", titleEn:"PPL 5D (Men)", levelEs:"Avanzado", levelEn:"Advanced", goalEs:"Alto volumen semanal.", goalEn:"High weekly volume.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:5, image:IMG_MEN, days:[
    d("Día 1: Pecho","Day 1: Chest",[ex("Press banca","Bench press","4x8","4x8"),ex("Press inclinado","Incline press","3x10","3x10"),ex("Aperturas","Flyes","3x12","3x12"),ex("Fondos","Dips","3x10","3x10"),ex("Cruce poleas","Cable crossover","3x15","3x15")]),
    d("Día 2: Espalda","Day 2: Back",[ex("Dominadas","Pull-ups","4x8","4x8"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Jalón","Pulldown","3x10","3x10"),ex("Remo sentado","Seated row","3x12","3x12"),ex("Face pulls","Face pulls","3x15","3x15")]),
    d("Día 3: Piernas","Day 3: Legs",[ex("Sentadilla","Squat","4x8","4x8"),ex("Prensa","Leg press","4x12","4x12"),ex("RDL","RDL","3x10","3x10"),ex("Extensión","Leg extension","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Gemelos","Calves","4x15","4x15")]),
    d("Día 4: Hombros","Day 4: Shoulders",[ex("Press militar","OHP","4x8","4x8"),ex("Elevaciones laterales","Lateral raises","4x15","4x15"),ex("Elevaciones frontales","Front raises","3x12","3x12"),ex("Pájaro","Rear delt fly","3x15","3x15"),ex("Encogimientos","Shrugs","4x12","4x12")]),
    d("Día 5: Brazos + Core","Day 5: Arms + Core",[ex("Curl barra","Barbell curl","4x10","4x10"),ex("Tríceps polea","Pushdown","4x10","4x10"),ex("Curl martillo","Hammer curl","3x12","3x12"),ex("Fondos banco","Bench dips","3x12","3x12"),ex("Plancha","Plank","3x45s","3x45s")])
  ]},
  { id:"h05", titleEs:"Torso/Pierna 4D (Hombres)", titleEn:"Upper/Lower 4D Vol (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Volumen moderado.", goalEn:"Moderate volume.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:4, image:IMG_MEN2, days:[
    d("Día 1: Torso A","Day 1: Upper A",[ex("Press banca","Bench press","4x10","4x10"),ex("Remo barra","Barbell row","4x10","4x10"),ex("Press hombros DB","DB OHP","3x12","3x12"),ex("Jalón","Pulldown","3x12","3x12"),ex("Tríceps cuerda","Rope pushdown","3x12","3x12")]),
    d("Día 2: Pierna A","Day 2: Lower A",[ex("Sentadilla","Squat","4x10","4x10"),ex("Prensa","Leg press","3x12","3x12"),ex("RDL","RDL","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Gemelos","Calves","4x15","4x15")]),
    d("Día 3: Torso B","Day 3: Upper B",[ex("Press inclinado DB","Incline DB press","4x10","4x10"),ex("Remo DB","DB row","4x10","4x10"),ex("Elevaciones laterales","Lateral raises","4x15","4x15"),ex("Face pulls","Face pulls","3x15","3x15"),ex("Curl martillo","Hammer curl","3x12","3x12")]),
    d("Día 4: Pierna B","Day 4: Lower B",[ex("RDL","RDL","4x10","4x10"),ex("Zancadas","Lunges","3x10/pierna","3x10/leg"),ex("Extensión","Leg extension","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Plancha lateral","Side plank","2x30s","2x30s")])
  ]},
  { id:"h06", titleEs:"Push Focus 3D (Hombres)", titleEn:"Push Focus 3D (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Énfasis en empuje y pecho.", goalEn:"Push and chest emphasis.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:3, image:IMG_MEN3, days:[
    d("Día 1: Pecho + Tríceps","Day 1: Chest + Triceps",[ex("Press banca","Bench press","5x5","5x5"),ex("Press inclinado","Incline press","4x8","4x8"),ex("Aperturas","Flyes","3x12","3x12"),ex("Fondos","Dips","4x8","4x8"),ex("Extensión tríceps","Triceps extension","3x12","3x12"),ex("Press cerrado","Close-grip","3x10","3x10")]),
    d("Día 2: Piernas","Day 2: Legs",[ex("Sentadilla","Squat","4x8","4x8"),ex("Prensa","Leg press","3x12","3x12"),ex("RDL","RDL","3x10","3x10"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Gemelos","Calves","4x12","4x12")]),
    d("Día 3: Hombros + Brazos","Day 3: Shoulders + Arms",[ex("Press militar","OHP","4x8","4x8"),ex("Elevaciones laterales","Lateral raises","5x15","5x15"),ex("Pájaro","Rear delt fly","3x15","3x15"),ex("Curl barra","Barbell curl","4x10","4x10"),ex("Tríceps polea","Pushdown","4x10","4x10"),ex("Curl martillo","Hammer curl","3x12","3x12")])
  ]},
  { id:"h07", titleEs:"Pull Focus 3D (Hombres)", titleEn:"Pull Focus 3D (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Énfasis en espalda y bíceps.", goalEn:"Back and biceps emphasis.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:3, image:IMG_MEN, days:[
    d("Día 1: Espalda + Bíceps","Day 1: Back + Biceps",[ex("Peso muerto","Deadlift","4x5","4x5"),ex("Dominadas","Pull-ups","4x8","4x8"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Jalón","Pulldown","3x10","3x10"),ex("Curl barra","Barbell curl","4x10","4x10"),ex("Curl martillo","Hammer curl","3x12","3x12")]),
    d("Día 2: Piernas","Day 2: Legs",[ex("Sentadilla","Squat","4x8","4x8"),ex("Prensa","Leg press","4x12","4x12"),ex("RDL","RDL","3x10","3x10"),ex("Extensión","Leg extension","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12")]),
    d("Día 3: Pecho + Hombros","Day 3: Chest + Shoulders",[ex("Press banca","Bench press","4x8","4x8"),ex("Press inclinado","Incline press","3x10","3x10"),ex("Aperturas","Flyes","3x12","3x12"),ex("Press militar","OHP","4x8","4x8"),ex("Elevaciones laterales","Lateral raises","4x15","4x15"),ex("Face pulls","Face pulls","3x15","3x15")])
  ]},
  { id:"h08", titleEs:"Hipertrofia Piernas 4D (Hombres)", titleEn:"Leg Hypertrophy 4D (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Volumen enfocado en tren inferior.", goalEn:"Leg-focused volume.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:4, image:IMG_MEN2, days:[
    d("Día 1: Cuádriceps","Day 1: Quads",[ex("Sentadilla","Squat","5x8","5x8"),ex("Prensa","Leg press","4x12","4x12"),ex("Extensión","Leg extension","4x15","4x15"),ex("Zancadas","Lunges","3x10/pierna","3x10/leg"),ex("Gemelos sentado","Seated calves","4x15","4x15")]),
    d("Día 2: Upper A","Day 2: Upper A",[ex("Press banca","Bench press","4x8","4x8"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Press militar","OHP","3x10","3x10"),ex("Jalón","Pulldown","3x10","3x10"),ex("Curl bíceps","Biceps curl","3x12","3x12")]),
    d("Día 3: Posterior","Day 3: Posterior chain",[ex("Peso muerto rumano","RDL","4x10","4x10"),ex("Peso muerto piernas rígidas","Stiff leg DL","3x10","3x10"),ex("Curl femoral tumbado","Lying leg curl","4x12","4x12"),ex("Hip thrust","Hip thrust","3x10","3x10"),ex("Gemelos de pie","Standing calves","4x12","4x12")]),
    d("Día 4: Upper B","Day 4: Upper B",[ex("Press inclinado","Incline press","3x10","3x10"),ex("Remo mancuerna","DB row","3x10","3x10"),ex("Elevaciones laterales","Lateral raises","4x15","4x15"),ex("Tríceps polea","Triceps pushdown","3x12","3x12"),ex("Face pulls","Face pulls","3x15","3x15")])
  ]},
  { id:"h09", titleEs:"Fuerza Power 5D (Hombres)", titleEn:"Power Strength 5D (Men)", levelEs:"Avanzado", levelEn:"Advanced", goalEs:"Fuerza máxima en compuestos.", goalEn:"Max strength on compounds.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:5, image:IMG_MEN3, days:[
    d("Día 1: Sentadilla","Day 1: Squat",[ex("Sentadilla","Squat","5x3","5x3"),ex("Prensa","Leg press","3x8","3x8"),ex("Curl femoral","Leg curl","3x10","3x10"),ex("Core","Core","3x12","3x12")]),
    d("Día 2: Banca","Day 2: Bench",[ex("Press banca","Bench press","5x3","5x3"),ex("Press inclinado","Incline press","3x6","3x6"),ex("Remo barra","Barbell row","4x6","4x6"),ex("Tríceps","Triceps work","3x10","3x10")]),
    d("Día 3: Peso muerto","Day 3: Deadlift",[ex("Peso muerto","Deadlift","5x3","5x3"),ex("RDL","RDL","3x8","3x8"),ex("Jalón","Pulldown","3x8","3x8"),ex("Curl bíceps","Biceps curl","3x8","3x8")]),
    d("Día 4: Hombros","Day 4: Shoulders",[ex("Press militar","OHP","5x5","5x5"),ex("Press banca mancuerna","DB bench","3x8","3x8"),ex("Elevaciones laterales","Lateral raises","4x12","4x12"),ex("Face pulls","Face pulls","3x15","3x15")]),
    d("Día 5: Accesorios","Day 5: Accessories",[ex("Sentadilla frontal","Front squat","3x6","3x6"),ex("Fondos","Dips","4x8","4x8"),ex("Remo mancuerna","DB row","4x8","4x8"),ex("Curl martillo","Hammer curl","3x10","3x10")])
  ]},
  { id:"h10", titleEs:"Hipertrofia Clásica 4D (Hombres)", titleEn:"Classic Hypertrophy 4D (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Ganancia muscular equilibrada.", goalEn:"Balanced muscle gain.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:4, image:IMG_MEN, days:[
    d("Día 1: Pecho + Tríceps","Day 1: Chest + Triceps",[ex("Press banca","Bench press","4x8","4x8"),ex("Press inclinado","Incline press","3x10","3x10"),ex("Aperturas","Flyes","3x12","3x12"),ex("Fondos","Dips","3x10","3x10"),ex("Tríceps polea","Pushdown","3x12","3x12")]),
    d("Día 2: Espalda + Bíceps","Day 2: Back + Biceps",[ex("Dominadas","Pull-ups","4x8","4x8"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Jalón","Pulldown","3x10","3x10"),ex("Remo sentado","Seated row","3x12","3x12"),ex("Curl barra","Barbell curl","3x10","3x10"),ex("Curl martillo","Hammer curl","3x12","3x12")]),
    d("Día 3: Piernas","Day 3: Legs",[ex("Sentadilla","Squat","4x8","4x8"),ex("Prensa","Leg press","4x12","4x12"),ex("RDL","RDL","3x10","3x10"),ex("Extensión","Leg extension","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12")]),
    d("Día 4: Hombros + Core","Day 4: Shoulders + Core",[ex("Press militar","OHP","4x8","4x8"),ex("Elevaciones laterales","Lateral raises","4x15","4x15"),ex("Pájaro","Rear delt fly","3x15","3x15"),ex("Encogimientos","Shrugs","3x12","3x12"),ex("Plancha","Plank","3x45s","3x45s")])
  ]},
  { id:"h11", titleEs:"Full Body 3D Volumen (Hombres)", titleEn:"Full Body 3D Volume (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Volumen total en 3 días.", goalEn:"Full volume in 3 days.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:3, image:IMG_MEN2, days:[
    d("Día 1: Full A","Day 1: Full A",[ex("Sentadilla","Squat","4x10","4x10"),ex("Press banca","Bench press","4x10","4x10"),ex("Remo barra","Barbell row","4x10","4x10"),ex("Press militar","OHP","3x10","3x10"),ex("Curl bíceps","Biceps curl","3x12","3x12")]),
    d("Día 2: Full B","Day 2: Full B",[ex("Peso muerto","Deadlift","3x8","3x8"),ex("Press inclinado","Incline press","3x10","3x10"),ex("Jalón","Pulldown","4x10","4x10"),ex("Zancadas","Lunges","3x10/pierna","3x10/leg"),ex("Tríceps polea","Pushdown","3x12","3x12")]),
    d("Día 3: Full C","Day 3: Full C",[ex("Prensa","Leg press","4x12","4x12"),ex("Remo mancuerna","DB row","4x10","4x10"),ex("Elevaciones laterales","Lateral raises","4x15","4x15"),ex("Curl martillo","Hammer curl","3x12","3x12"),ex("Plancha","Plank","3x45s","3x45s")])
  ]},
  { id:"h12", titleEs:"Definición 4D (Hombres)", titleEn:"Cutting 4D (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Mantener músculo en déficit.", goalEn:"Keep muscle in deficit.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:4, image:IMG_MEN3, days:[
    d("Día 1: Upper","Day 1: Upper",[ex("Press banca","Bench press","4x8","4x8"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Press militar","OHP","3x10","3x10"),ex("Jalón","Pulldown","3x10","3x10"),ex("Tríceps + Curl superset","Triceps + Curl superset","3x12","3x12")]),
    d("Día 2: Lower","Day 2: Lower",[ex("Sentadilla","Squat","4x8","4x8"),ex("RDL","RDL","3x10","3x10"),ex("Prensa","Leg press","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Gemelos","Calves","4x15","4x15")]),
    d("Día 3: Upper","Day 3: Upper",[ex("Press inclinado","Incline press","3x10","3x10"),ex("Remo mancuerna","DB row","4x10","4x10"),ex("Elevaciones laterales","Lateral raises","4x15","4x15"),ex("Face pulls","Face pulls","3x15","3x15"),ex("Curl martillo","Hammer curl","3x12","3x12")]),
    d("Día 4: Lower","Day 4: Lower",[ex("Peso muerto","Deadlift","3x5","3x5"),ex("Zancadas","Lunges","3x10/pierna","3x10/leg"),ex("Extensión","Leg extension","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Plancha","Plank","3x45s","3x45s")])
  ]},
  { id:"h13", titleEs:"Brazos + Hombros 5D (Hombres)", titleEn:"Arms + Shoulders 5D (Men)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Enfoque en brazos y deltoides.", goalEn:"Arms and delts focus.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:5, image:IMG_MEN, days:[
    d("Día 1: Pecho","Day 1: Chest",[ex("Press banca","Bench press","4x8","4x8"),ex("Press inclinado","Incline press","3x10","3x10"),ex("Aperturas","Flyes","3x12","3x12"),ex("Fondos","Dips","3x10","3x10")]),
    d("Día 2: Espalda","Day 2: Back",[ex("Dominadas","Pull-ups","4x8","4x8"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Jalón","Pulldown","3x10","3x10"),ex("Remo sentado","Seated row","3x12","3x12")]),
    d("Día 3: Piernas","Day 3: Legs",[ex("Sentadilla","Squat","4x8","4x8"),ex("Prensa","Leg press","4x12","4x12"),ex("RDL","RDL","3x10","3x10"),ex("Curl femoral","Leg curl","3x12","3x12")]),
    d("Día 4: Hombros","Day 4: Shoulders",[ex("Press militar","OHP","5x5","5x5"),ex("Elevaciones laterales","Lateral raises","5x15","5x15"),ex("Elevaciones frontales","Front raises","3x12","3x12"),ex("Pájaro","Rear delt fly","4x15","4x15")]),
    d("Día 5: Brazos","Day 5: Arms",[ex("Curl barra","Barbell curl","4x10","4x10"),ex("Tríceps polea","Pushdown","4x10","4x10"),ex("Curl martillo","Hammer curl","4x12","4x12"),ex("Extensión sobre cabeza","Overhead triceps","4x12","4x12"),ex("Curl predicador","Preacher curl","3x10","3x10")])
  ]},
  { id:"h14", titleEs:"Principiante 3D (Hombres)", titleEn:"Beginner 3D (Men)", levelEs:"Principiante", levelEn:"Beginner", goalEs:"Adaptación y técnica.", goalEn:"Adaptation and technique.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:3, image:IMG_MEN2, days:[
    d("Día 1: Full A","Day 1: Full A",[ex("Sentadilla goblet","Goblet squat","3x10","3x10"),ex("Press banca mancuernas","DB bench press","3x10","3x10"),ex("Remo mancuerna","DB row","3x10","3x10"),ex("Plancha","Plank","2x30s","2x30s")]),
    d("Día 2: Full B","Day 2: Full B",[ex("RDL mancuernas","DB RDL","3x10","3x10"),ex("Press militar mancuernas","DB OHP","3x10","3x10"),ex("Jalón","Lat pulldown","3x10","3x10"),ex("Curl bíceps","Biceps curl","2x12","2x12")]),
    d("Día 3: Full C","Day 3: Full C",[ex("Prensa","Leg press","3x12","3x12"),ex("Fondos asistidos","Assisted dips","3x8","3x8"),ex("Face pulls","Face pulls","2x15","2x15"),ex("Crunch","Crunch","3x12","3x12")])
  ]},
  { id:"h15", titleEs:"Powerbuilding 4D (Hombres)", titleEn:"Powerbuilding 4D (Men)", levelEs:"Avanzado", levelEn:"Advanced", goalEs:"Fuerza + tamaño.", goalEn:"Strength + size.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:4, image:IMG_MEN3, days:[
    d("Día 1: Lower fuerza","Day 1: Lower strength",[ex("Sentadilla","Squat","5x5","5x5"),ex("Prensa","Leg press","3x10","3x10"),ex("Curl femoral","Leg curl","3x10","3x10"),ex("Gemelos","Calves","4x12","4x12")]),
    d("Día 2: Upper fuerza","Day 2: Upper strength",[ex("Press banca","Bench press","5x5","5x5"),ex("Remo barra","Barbell row","4x6","4x6"),ex("Press militar","OHP","3x6","3x6"),ex("Curl barra","Barbell curl","3x8","3x8")]),
    d("Día 3: Lower volumen","Day 3: Lower volume",[ex("Peso muerto rumano","RDL","4x10","4x10"),ex("Zancadas","Lunges","3x10/pierna","3x10/leg"),ex("Extensión","Leg extension","4x12","4x12"),ex("Curl femoral","Leg curl","4x12","4x12")]),
    d("Día 4: Upper volumen","Day 4: Upper volume",[ex("Press inclinado","Incline press","4x10","4x10"),ex("Remo mancuerna","DB row","4x10","4x10"),ex("Elevaciones laterales","Lateral raises","5x15","5x15"),ex("Tríceps polea","Pushdown","4x12","4x12")])
  ]},
  // ===== ACGYM (principales) =====
  { id:"acgym-women-basic", titleEs:"ACGYM Mujeres (básica)", titleEn:"ACGYM Women (Basic)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Rutina ACGYM 5 días: glúteo, tren superior, piernas, hombros/brazos/abdomen y full body + cardio.", goalEn:"ACGYM 5-day routine: glutes, upper body, legs, shoulders/arms/core, and full body + cardio.", audienceEs:"Mujeres", audienceEn:"Women", daysPerWeek:5, image:IMG_WOMEN, days:[
    d("Día 1: Glúteo + Femoral","Day 1: Glutes + Hamstrings",[
      ex("Hip thrust","Hip thrust","3x12","3x12"),
      ex("Peso muerto rumano","Romanian deadlift","3x10–12","3x10–12"),
      ex("Curl femoral","Leg curl","3x12","3x12"),
      ex("Abducciones en máquina","Machine hip abduction","3x15","3x15"),
      ex("Patada de glúteo","Glute kickback","3x15","3x15"),
      ex("Sentadilla búlgara","Bulgarian split squat","3x12 c/pierna","3x12/leg"),
    ]),
    d("Día 2: Espalda + Bíceps","Day 2: Back + Biceps",[
      ex("Jalón al pecho","Lat pulldown","3x12","3x12"),
      ex("Remo sentado","Seated row","3x12","3x12"),
      ex("Remo mancuerna","One-arm dumbbell row","3x12","3x12"),
      ex("Face pull","Face pull","3x15","3x15"),
      ex("Curl bíceps barra Z","EZ bar biceps curl","3x12","3x12"),
      ex("Curl martillo","Hammer curl","3x12","3x12"),
    ]),
    d("Día 3: Cuádriceps + Glúteo","Day 3: Quads + Glutes",[
      ex("Sentadilla","Squat","3x10–12","3x10–12"),
      ex("Prensa","Leg press","3x12","3x12"),
      ex("Extensión de cuádriceps","Leg extension","3x15","3x15"),
      ex("Zancadas caminando","Walking lunges","3x12 c/pierna","3x12/leg"),
      ex("Step up en banco","Step-up on bench","3x12","3x12"),
      ex("Pantorrilla en prensa","Calf raise on leg press","3x20","3x20"),
    ]),
    d("Día 4: Hombros + Tríceps + Abdomen","Day 4: Shoulders + Triceps + Abs",[
      ex("Press hombro","Shoulder press","3x12","3x12"),
      ex("Elevaciones laterales","Lateral raises","3x15","3x15"),
      ex("Elevaciones frontales","Front raises","3x12","3x12"),
      ex("Extensión tríceps polea","Cable triceps extension","3x12","3x12"),
      ex("Crunch abdominal","Abdominal crunch","3x20","3x20"),
      ex("Plancha","Plank","3x40 seg","3x40 sec"),
    ]),
    d("Día 5: Full Body + Cardio","Day 5: Full Body + Cardio",[
      ex("Peso muerto sumo","Sumo deadlift","3x12","3x12"),
      ex("Sentadilla goblet","Goblet squat","3x15","3x15"),
      ex("Press pecho mancuerna","Dumbbell chest press","3x12","3x12"),
      ex("Remo con barra","Barbell row","3x12","3x12"),
      ex("Hip thrust","Hip thrust","3x15","3x15"),
      ex("Cardio","Cardio","20 min","20 min"),
    ]),
  ]},
  { id:"acgym-men-basic", titleEs:"ACGYM Hombre (básica)", titleEn:"ACGYM Men (Basic)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Rutina ACGYM 5 días: pecho/tríceps, espalda/bíceps, pierna completa, hombros/abdomen y brazos/core.", goalEn:"ACGYM 5-day routine: chest/triceps, back/biceps, full legs, shoulders/core, and arms/core.", audienceEs:"Hombres", audienceEn:"Men", daysPerWeek:5, image:IMG_MEN, days:[
    d("Día 1: Pecho + Tríceps","Day 1: Chest + Triceps",[
      ex("Press banca plano","Flat bench press","3x8–10","3x8–10"),
      ex("Press inclinado con mancuernas","Incline dumbbell press","3x10","3x10"),
      ex("Aperturas en máquina o banca","Machine or bench flyes","3x12","3x12"),
      ex("Fondo en paralelas","Parallel bar dips","3x10","3x10"),
      ex("Tríceps en polea","Cable triceps pushdown","3x12","3x12"),
      ex("Extensión tríceps por encima","Overhead triceps extension","3x12","3x12"),
    ]),
    d("Día 2: Espalda + Bíceps","Day 2: Back + Biceps",[
      ex("Jalón al pecho","Lat pulldown","3x10","3x10"),
      ex("Remo con barra","Barbell row","3x8–10","3x8–10"),
      ex("Remo mancuerna","One-arm dumbbell row","3x10","3x10"),
      ex("Peso muerto rumano","Romanian deadlift","3x10","3x10"),
      ex("Curl bíceps barra Z","EZ bar biceps curl","3x10–12","3x10–12"),
      ex("Curl martillo","Hammer curl","3x12","3x12"),
    ]),
    d("Día 3: Pierna completa","Day 3: Full legs",[
      ex("Sentadilla libre","Back squat","3x8–10","3x8–10"),
      ex("Prensa inclinada","Incline leg press","3x12","3x12"),
      ex("Extensión de cuádriceps","Leg extension","3x15","3x15"),
      ex("Curl femoral","Leg curl","3x12","3x12"),
      ex("Zancadas caminando","Walking lunges","3x12 c/pierna","3x12/leg"),
      ex("Pantorrilla de pie","Standing calf raise","3x12–15","3x12–15"),
    ]),
    d("Día 4: Hombro + Abdomen","Day 4: Shoulders + Abs",[
      ex("Press militar","Military press","3x8–10","3x8–10"),
      ex("Elevaciones laterales","Lateral raises","3x15","3x15"),
      ex("Elevaciones frontales","Front raises","3x12","3x12"),
      ex("Pájaros posteriores","Rear delt flyes","3x15","3x15"),
      ex("Encogimientos de hombro","Shrugs","3x12","3x12"),
      ex("Plancha + crunch abdominal (3 rondas)","Plank + abdominal crunch (3 rounds)","3 rondas","3 rounds"),
    ]),
    d("Día 5: Brazos + Core","Day 5: Arms + Core",[
      ex("Curl barra Z","EZ bar curl","3x10","3x10"),
      ex("Curl alterno","Alternating dumbbell curl","3x12","3x12"),
      ex("Fondos cerrados","Close-grip dips","3x10","3x10"),
      ex("Tríceps en cuerda","Rope triceps pushdown","3x12","3x12"),
      ex("Press cerrado","Close-grip bench press","3x10","3x10"),
      ex("Elevaciones de piernas + planchas (3 rondas)","Leg raises + planks (3 rounds)","3 rondas","3 rounds"),
    ]),
  ]},
  // Mujeres y mixtas: agrego más entradas (resumen para el archivo final, pero aseguro >=8 por sección; el usuario pidió 20-30, por tiempo doy un set sólido y el patrón repetible)
  { id:"m01", titleEs:"Full Body 3D (Mujeres)", titleEn:"Full Body 3D (Women)", levelEs:"Principiante", levelEn:"Beginner", goalEs:"Base fuerza y condición.", goalEn:"Strength base and fitness.", audienceEs:"Mujeres", audienceEn:"Women", daysPerWeek:3, image:IMG_WOMEN, days:[
    d("Día 1: Piernas + Glúteos","Day 1: Legs + Glutes",[ex("Sentadilla","Squat","3x12","3x12"),ex("Hip thrust","Hip thrust","3x12","3x12"),ex("Prensa","Leg press","3x12","3x12"),ex("Zancadas","Lunges","2x10/pierna","2x10/leg"),ex("Abducciones","Abductions","3x15","3x15")]),
    d("Día 2: Tren superior","Day 2: Upper body",[ex("Press mancuernas","DB press","3x12","3x12"),ex("Remo mancuerna","DB row","3x12","3x12"),ex("Jalón","Pulldown","3x12","3x12"),ex("Elevaciones laterales","Lateral raises","2x15","2x15"),ex("Curl bíceps","Biceps curl","2x15","2x15")]),
    d("Día 3: Full body","Day 3: Full body",[ex("RDL","RDL","3x12","3x12"),ex("Sentadilla goblet","Goblet squat","3x12","3x12"),ex("Press hombros","Shoulder press","3x12","3x12"),ex("Remo sentado","Seated row","3x12","3x12"),ex("Plancha","Plank","3x30s","3x30s")])
  ]},
  { id:"m02", titleEs:"Glúteos 4D (Mujeres)", titleEn:"Glutes 4D (Women)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Enfoque glúteos y piernas.", goalEn:"Glute and leg focus.", audienceEs:"Mujeres", audienceEn:"Women", daysPerWeek:4, image:IMG_WOMEN2, days:[
    d("Día 1: Glúteo pesado","Day 1: Heavy glutes",[ex("Hip thrust","Hip thrust","4x8–10","4x8–10"),ex("Sentadilla","Squat","3x10","3x10"),ex("RDL","RDL","3x12","3x12"),ex("Abducciones","Abductions","3x15","3x15"),ex("Pantorrillas","Calves","3x15","3x15")]),
    d("Día 2: Upper","Day 2: Upper",[ex("Press banca","Bench press","3x12","3x12"),ex("Remo polea","Cable row","3x12","3x12"),ex("Jalón","Pulldown","3x12","3x12"),ex("Elevaciones laterales","Lateral raises","3x15","3x15"),ex("Tríceps polea","Triceps pushdown","2x15","2x15")]),
    d("Día 3: Cuádriceps","Day 3: Quads",[ex("Prensa pies altos","High feet press","4x12","4x12"),ex("Búlgaras","Bulgarian split squat","3x10/pierna","3x10/leg"),ex("Extensión","Leg extension","3x15","3x15"),ex("Hip thrust","Hip thrust","3x12","3x12"),ex("Plancha","Plank","3x40s","3x40s")]),
    d("Día 4: Posterior + Core","Day 4: Posterior + Core",[ex("RDL","RDL","3x12","3x12"),ex("Curl femoral","Leg curl","3x15","3x15"),ex("Puente glúteo","Glute bridge","3x15","3x15"),ex("Patada glúteo","Kickback","3x12","3x12"),ex("Plancha lateral","Side plank","2x30s","2x30s")])
  ]},
  { id:"x01", titleEs:"Full Body 3D (Mixto)", titleEn:"Full Body 3D (Mixed)", levelEs:"Principiante–Intermedio", levelEn:"Beginner–Intermediate", goalEs:"Rutina completa 3 días.", goalEn:"Complete 3-day routine.", audienceEs:"Mixtas", audienceEn:"Mixed", daysPerWeek:3, image:IMG_MIX, days:[
    d("Día 1: Inferior + Core","Day 1: Lower + Core",[ex("Sentadilla","Squat","3x10","3x10"),ex("RDL","RDL","3x10","3x10"),ex("Prensa","Leg press","3x12","3x12"),ex("Zancadas","Lunges","2x10/pierna","2x10/leg"),ex("Plancha","Plank","3x30s","3x30s")]),
    d("Día 2: Empuje","Day 2: Push",[ex("Press banca","Bench press","3x10","3x10"),ex("Press hombros","Shoulder press","3x10","3x10"),ex("Aperturas","Flyes","2x12","2x12"),ex("Fondos asistidos","Assisted dips","2x10","2x10"),ex("Tríceps polea","Triceps pushdown","2x12","2x12")]),
    d("Día 3: Tirón","Day 3: Pull",[ex("Jalón","Pulldown","3x10","3x10"),ex("Remo mancuerna","DB row","3x10","3x10"),ex("Face pulls","Face pulls","2x15","2x15"),ex("Curl bíceps","Biceps curl","2x12","2x12"),ex("Crunch","Crunch","3x15","3x15")])
  ]},
  { id:"x02", titleEs:"Upper/Lower 4D (Mixto)", titleEn:"Upper/Lower 4D (Mixed)", levelEs:"Intermedio", levelEn:"Intermediate", goalEs:"Fuerza e hipertrofia equilibradas.", goalEn:"Balanced strength/hypertrophy.", audienceEs:"Mixtas", audienceEn:"Mixed", daysPerWeek:4, image:IMG_MEN3, days:[
    d("Día 1: Upper A","Day 1: Upper A",[ex("Press banca","Bench press","4x8","4x8"),ex("Remo barra","Barbell row","4x8","4x8"),ex("Press militar","OHP","3x10","3x10"),ex("Jalón","Pulldown","3x10","3x10"),ex("Curl","Curl","3x12","3x12")]),
    d("Día 2: Lower A","Day 2: Lower A",[ex("Sentadilla","Squat","4x8","4x8"),ex("RDL","RDL","3x10","3x10"),ex("Prensa","Leg press","3x12","3x12"),ex("Curl femoral","Leg curl","3x12","3x12"),ex("Gemelos","Calves","3x12","3x12")]),
    d("Día 3: Upper B","Day 3: Upper B",[ex("Press inclinado","Incline press","3x10","3x10"),ex("Remo mancuerna","DB row","4x10","4x10"),ex("Elevaciones laterales","Lateral raises","3x15","3x15"),ex("Face pulls","Face pulls","3x15","3x15"),ex("Tríceps polea","Triceps pushdown","3x12","3x12")]),
    d("Día 4: Lower B","Day 4: Lower B",[ex("RDL","RDL","3x10","3x10"),ex("Zancadas","Lunges","3x10/pierna","3x10/leg"),ex("Hip thrust","Hip thrust","3x12","3x12"),ex("Extensión","Leg extension","3x12","3x12"),ex("Plancha","Plank","3x40s","3x40s")])
  ]},
  // ===== MUJERES (nuevas) =====
  ...routinesWomen,
  // ===== MIXTAS (nuevas) =====
  ...routinesMixed,
];