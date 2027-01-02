import { part1 } from "./exercises-part1";
import { part2 } from "./exercises-part2";
import { part3 } from "./exercises-part3";
import { part4 } from "./exercises-part4";
import { part5 } from "./exercises-part5";
import { part6 } from "./exercises-part6";
import { part7 } from "./exercises-part7";

export type Exercise = {
  id: string;
  nameEs: string;
  nameEn: string;
  categoryEs: string;
  categoryEn: string;
  muscleEs: string;
  muscleEn: string;
  goalEs: string;
  goalEn: string;
  howToEs: string[];
  howToEn: string[];
  image: string;
  /** Animación 3D en loop (WebP servido por jsDelivr), si hay equivalente. */
  anim?: string;
};

export const exercises: Exercise[] = [
  // PECHO
  {
    id: "press-banca-barra",
    nameEs: "Press de banca con barra",
    nameEn: "Barbell Bench Press",
    categoryEs: "Pecho",
    categoryEn: "Chest",
    muscleEs: "Pectorales, tríceps, deltoides anterior",
    muscleEn: "Chest, triceps, front delts",
    goalEs: "Fuerza y masa del tren superior en patrón de empuje horizontal.",
    goalEn: "Upper-body horizontal push strength and mass.",
    howToEs: ["Acuéstate en el banco, pies firmes.", "Agarre ligeramente más ancho que hombros.", "Baja la barra controlada al pecho medio.", "Empuja sin despegar glúteos del banco."],
    howToEn: ["Lie on bench, feet planted.", "Grip slightly wider than shoulders.", "Lower bar under control to mid-chest.", "Press up without lifting glutes."],
    image: "/img/exercises/press-de-banca-con-barra-1.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-73/animation.webp"
  },
  {
    id: "press-inclinado-mancuernas",
    nameEs: "Press inclinado con mancuernas",
    nameEn: "Incline Dumbbell Press",
    categoryEs: "Pecho",
    categoryEn: "Chest",
    muscleEs: "Pectoral superior, tríceps, deltoides",
    muscleEn: "Upper chest, triceps, delts",
    goalEs: "Énfasis en porción superior del pecho y control unilateral.",
    goalEn: "Emphasis on upper chest with unilateral control.",
    howToEs: ["Banco a 30–45°.", "Baja mancuernas a la altura del pecho superior.", "Empuja hacia arriba juntando ligeramente al final.", "Mantén hombros abajo."],
    howToEn: ["Set bench 30–45°.", "Lower dumbbells to upper chest level.", "Press up, slight squeeze at top.", "Keep shoulders down."],
    image: "/img/exercises/press-inclinado-mancuernas.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-350/animation.webp"
  },
  {
    id: "aperturas-mancuernas",
    nameEs: "Aperturas con mancuernas",
    nameEn: "Dumbbell Flyes",
    categoryEs: "Pecho",
    categoryEn: "Chest",
    muscleEs: "Pectorales (estiramiento e aislamiento)",
    muscleEn: "Chest (stretch and isolation)",
    goalEs: "Aislamiento del pecho con rango amplio.",
    goalEn: "Chest isolation through a wide range.",
    howToEs: ["Banco plano, codos ligeramente flexionados.", "Abre en arco hasta sentir estiramiento.", "Cierra juntando mancuernas sobre el pecho.", "No bajes en exceso si hay dolor de hombro."],
    howToEn: ["Flat bench, slight elbow bend.", "Open in an arc to feel a stretch.", "Bring dumbbells together over chest.", "Avoid over-lowering if shoulders hurt."],
    image: "/img/exercises/aperturas-mancuernas-banco-plano.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-238/animation.webp"
  },
  {
    id: "fondos-pecho",
    nameEs: "Fondos para pecho",
    nameEn: "Chest Dips",
    categoryEs: "Pecho",
    categoryEn: "Chest",
    muscleEs: "Pectorales inferiores, tríceps, deltoides",
    muscleEn: "Lower chest, triceps, shoulders",
    goalEs: "Empuje avanzado para pecho y tríceps.",
    goalEn: "Advanced push for chest and triceps.",
    howToEs: ["Inclina ligeramente el torso hacia adelante.", "Desciende con control.", "Empuja sin bloquear en exceso.", "Mantén hombros estables."],
    howToEn: ["Lean torso slightly forward.", "Lower with control.", "Press up without harsh locking.", "Keep shoulders stable."],
    image: "/img/exercises/fondos-pecho1.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-263/animation.webp"
  },
  // ESPALDA
  {
    id: "dominadas",
    nameEs: "Dominadas",
    nameEn: "Pull-ups",
    categoryEs: "Espalda",
    categoryEn: "Back",
    muscleEs: "Dorsales, bíceps, core",
    muscleEn: "Lats, biceps, core",
    goalEs: "Fuerza de tracción vertical y ancho de espalda.",
    goalEn: "Vertical pulling strength and back width.",
    howToEs: ["Cuelga con agarre prono o supino.", "Depresión escapular antes de subir.", "Lleva el pecho a la barra.", "Desciende controlado."],
    howToEn: ["Hang with pronated or supinated grip.", "Depress scapula before pulling.", "Bring chest toward bar.", "Lower with control."],
    image: "/img/exercises/dominadas5.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-475/animation.webp"
  },
  {
    id: "jalon-pecho",
    nameEs: "Jalón al pecho",
    nameEn: "Lat Pulldown",
    categoryEs: "Espalda",
    categoryEn: "Back",
    muscleEs: "Dorsales, bíceps",
    muscleEn: "Lats, biceps",
    goalEs: "Desarrollo de dorsales cuando aún no hay dominadas completas.",
    goalEn: "Lat development when full pull-ups are not yet possible.",
    howToEs: ["Ajusta rodilleras.", "Tira hacia el pecho alto.", "Aprieta omóplatos abajo.", "Sube lento sin soltar de golpe."],
    howToEn: ["Adjust thigh pads.", "Pull to upper chest.", "Squeeze shoulder blades down.", "Rise slowly."],
    image: "/img/exercises/jalones-frontales1.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/gw-neutral-pulldown-upright/animation.webp"
  },
  {
    id: "remo-barra",
    nameEs: "Remo con barra",
    nameEn: "Barbell Row",
    categoryEs: "Espalda",
    categoryEn: "Back",
    muscleEs: "Espalda media, dorsales, bíceps",
    muscleEn: "Mid-back, lats, biceps",
    goalEs: "Grosor de espalda y tracción horizontal.",
    goalEn: "Back thickness and horizontal pulling.",
    howToEs: ["Torso inclinado, espalda neutra.", "Tira la barra al abdomen o torso bajo.", "Aprieta omóplatos.", "Baja controlado."],
    howToEn: ["Hinge torso, neutral spine.", "Pull bar to abdomen/lower torso.", "Squeeze shoulder blades.", "Lower under control."],
    image: "/img/exercises/remo-barra3.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-83/animation.webp"
  },
  {
    id: "remo-mancuerna",
    nameEs: "Remo con mancuerna a un brazo",
    nameEn: "One-Arm Dumbbell Row",
    categoryEs: "Espalda",
    categoryEn: "Back",
    muscleEs: "Dorsales, romboides, core",
    muscleEn: "Lats, rhomboids, core",
    goalEs: "Trabajo unilateral para corregir desbalances.",
    goalEn: "Unilateral work to correct imbalances.",
    howToEs: ["Apoya mano y rodilla en banco.", "Tira codo hacia la cadera.", "Evita rotar el torso en exceso.", "Baja lento."],
    howToEn: ["Support hand and knee on bench.", "Pull elbow toward hip.", "Avoid excessive torso rotation.", "Lower slowly."],
    image: "/img/exercises/remo-con-mancuerna.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-1637/animation.webp"
  },
  // PIERNAS
  {
    id: "sentadilla-barra",
    nameEs: "Sentadilla con barra",
    nameEn: "Barbell Squat",
    categoryEs: "Piernas",
    categoryEn: "Legs",
    muscleEs: "Cuádriceps, glúteos, core",
    muscleEn: "Quads, glutes, core",
    goalEs: "Fuerza y masa de tren inferior.",
    goalEn: "Lower-body strength and mass.",
    howToEs: ["Barra en trapecios, pies a ancho hombros.", "Pecho alto, espalda neutra.", "Baja caderas con control.", "Sube empujando el suelo."],
    howToEn: ["Bar on traps, feet shoulder-width.", "Chest up, neutral spine.", "Lower hips with control.", "Drive up through floor."],
    image: "/img/exercises/sentadilla6.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-485/animation.webp"
  },
  {
    id: "peso-muerto-convencional",
    nameEs: "Peso muerto convencional",
    nameEn: "Conventional Deadlift",
    categoryEs: "Piernas",
    categoryEn: "Legs",
    muscleEs: "Isquiotibiales, glúteos, espalda baja, trapecio",
    muscleEn: "Hamstrings, glutes, lower back, traps",
    goalEs: "Fuerza global y cadena posterior.",
    goalEn: "Full-body strength and posterior chain.",
    howToEs: ["Barra sobre medio pie.", "Espalda neutra, core activo.", "Empuja el suelo y levanta cerca del cuerpo.", "Bloquea caderas al final."],
    howToEn: ["Bar over mid-foot.", "Neutral spine, braced core.", "Push floor, lift close to body.", "Lock hips at top."],
    image: "/img/exercises/peso-muerto2.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-184/animation.webp"
  },
  {
    id: "peso-muerto-rumano",
    nameEs: "Peso muerto rumano",
    nameEn: "Romanian Deadlift",
    categoryEs: "Piernas",
    categoryEn: "Legs",
    muscleEs: "Isquiotibiales, glúteos, espalda baja",
    muscleEn: "Hamstrings, glutes, lower back",
    goalEs: "Énfasis en cadena posterior y bisagra de cadera.",
    goalEn: "Posterior chain and hip hinge emphasis.",
    howToEs: ["Piernas con ligera flexión.", "Empuja caderas atrás.", "Baja hasta sentir estiramiento en femorales.", "Regresa apretando glúteos."],
    howToEn: ["Slight knee bend.", "Push hips back.", "Lower until hamstring stretch.", "Return by squeezing glutes."],
    image: "/img/exercises/peso-muerto-rumano-barra.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-471/animation.webp"
  },
  {
    id: "prensa-piernas",
    nameEs: "Prensa de piernas",
    nameEn: "Leg Press",
    categoryEs: "Piernas",
    categoryEn: "Legs",
    muscleEs: "Cuádriceps, glúteos",
    muscleEn: "Quads, glutes",
    goalEs: "Volumen de piernas con menor demanda técnica que sentadilla.",
    goalEn: "Leg volume with lower technical demand than squats.",
    howToEs: ["Espalda apoyada, pies en plataforma.", "Baja con control sin despegar caderas.", "Empuja sin bloquear rodillas bruscamente.", "Mantén trayectoria estable."],
    howToEn: ["Back supported, feet on platform.", "Lower without hips lifting.", "Push without harsh knee lockout.", "Keep path stable."],
    image: "/img/exercises/prensa-horizontal.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-371/animation.webp"
  },
  {
    id: "zancadas",
    nameEs: "Zancadas caminando",
    nameEn: "Walking Lunges",
    categoryEs: "Piernas",
    categoryEn: "Legs",
    muscleEs: "Cuádriceps, glúteos, estabilidad",
    muscleEn: "Quads, glutes, stability",
    goalEs: "Fuerza unilateral y coordinación.",
    goalEn: "Unilateral strength and coordination.",
    howToEs: ["Paso largo hacia adelante.", "Rodilla trasera baja controlada.", "Rodilla delantera alineada con pie.", "Impúlsate al siguiente paso."],
    howToEn: ["Long step forward.", "Back knee lowers with control.", "Front knee tracks over foot.", "Push into next step."],
    image: "/img/exercises/zancadas-estaticas-caminando.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-480/animation.webp"
  },
  {
    id: "hip-thrust",
    nameEs: "Hip thrust",
    nameEn: "Hip Thrust",
    categoryEs: "Piernas",
    categoryEn: "Legs",
    muscleEs: "Glúteos, isquiotibiales",
    muscleEn: "Glutes, hamstrings",
    goalEs: "Hipertrofia y fuerza de glúteos.",
    goalEn: "Glute strength and hypertrophy.",
    howToEs: ["Espalda superior en banco, barra en caderas.", "Pies firmes.", "Empuja caderas arriba hasta alinear torso/muslos.", "Contrae glúteos y baja controlado."],
    howToEn: ["Upper back on bench, bar on hips.", "Feet planted.", "Drive hips up until torso/thighs align.", "Squeeze glutes, lower with control."],
    image: "/img/exercises/hip-thrust-beneficios.png",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-1642/animation.webp"
  },
  // HOMBROS
  {
    id: "press-militar",
    nameEs: "Press militar de pie",
    nameEn: "Standing Overhead Press",
    categoryEs: "Hombros",
    categoryEn: "Shoulders",
    muscleEs: "Deltoides, tríceps, core",
    muscleEn: "Deltoids, triceps, core",
    goalEs: "Fuerza y desarrollo de hombros.",
    goalEn: "Shoulder strength and development.",
    howToEs: ["Barra a altura de clavículas.", "Core tenso.", "Empuja verticalmente sobre la cabeza.", "Baja controlado."],
    howToEn: ["Bar at clavicle height.", "Brace core.", "Press vertically overhead.", "Lower with control."],
    image: "/img/exercises/press-militar.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-1893/animation.webp"
  },
  {
    id: "elevaciones-laterales",
    nameEs: "Elevaciones laterales",
    nameEn: "Lateral Raises",
    categoryEs: "Hombros",
    categoryEn: "Shoulders",
    muscleEs: "Deltoides lateral",
    muscleEn: "Lateral delts",
    goalEs: "Ancho de hombros y aislamiento del deltoides lateral.",
    goalEn: "Shoulder width and lateral delt isolation.",
    howToEs: ["Ligera flexión de codos.", "Sube brazos a la altura de hombros.", "Evita usar impulso.", "Baja lento."],
    howToEn: ["Slight elbow bend.", "Raise to shoulder height.", "Avoid momentum.", "Lower slowly."],
    image: "/img/exercises/elevaciones-laterales-de-pie.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-348/animation.webp"
  },
  // BRAZOS / CORE
  {
    id: "curl-biceps-mancuerna",
    nameEs: "Curl de bíceps con mancuerna",
    nameEn: "Dumbbell Biceps Curl",
    categoryEs: "Brazos",
    categoryEn: "Arms",
    muscleEs: "Bíceps braquial",
    muscleEn: "Biceps brachii",
    goalEs: "Hipertrofia de bíceps.",
    goalEn: "Biceps hypertrophy.",
    howToEs: ["Codos pegados al torso.", "Flexiona llevando mancuernas a hombros.", "Sin balanceo.", "Baja controlado."],
    howToEn: ["Elbows close to torso.", "Curl to shoulders.", "No swinging.", "Lower with control."],
    image: "/img/exercises/curl-con-mancuernas-en-banco-inclinado-a-dos-manos.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-92/animation.webp"
  },
  {
    id: "curl-triceps-polea",
    nameEs: "Extensión de tríceps en polea",
    nameEn: "Cable Triceps Pushdown",
    categoryEs: "Brazos",
    categoryEn: "Arms",
    muscleEs: "Tríceps",
    muscleEn: "Triceps",
    goalEs: "Aislamiento de tríceps para empuje y estética.",
    goalEn: "Triceps isolation for pressing and aesthetics.",
    howToEs: ["Codos cerca del cuerpo.", "Empuja la barra/cuerda hacia abajo.", "Extiende sin mover hombros.", "Regresa controlado."],
    howToEn: ["Elbows near body.", "Push bar/rope down.", "Extend without moving shoulders.", "Return with control."],
    image: "/img/exercises/jalones-con-cuerda.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-659/animation.webp"
  },
  {
    id: "plancha",
    nameEs: "Plancha abdominal",
    nameEn: "Plank",
    categoryEs: "Core",
    categoryEn: "Core",
    muscleEs: "Core, abdomen, estabilidad",
    muscleEn: "Core, abs, stability",
    goalEs: "Resistencia y estabilidad del core.",
    goalEn: "Core endurance and stability.",
    howToEs: ["Antebrazos y puntas de pies.", "Cuerpo recto.", "Contrae abdomen y glúteos.", "Respira controlado."],
    howToEn: ["Forearms and toes.", "Straight body line.", "Brace abs and glutes.", "Steady breathing."],
    image: "/img/exercises/plancha-con-peso.jpg"
  },
  {
    id: "crunch-abdominal",
    nameEs: "Crunch abdominal",
    nameEn: "Abdominal Crunch",
    categoryEs: "Core",
    categoryEn: "Core",
    muscleEs: "Recto abdominal",
    muscleEn: "Rectus abdominis",
    goalEs: "Fortalecimiento del abdomen con rango controlado.",
    goalEn: "Core strengthening with controlled range.",
    howToEs: ["Espalda baja en contacto con el suelo.", "Eleva tronco superior con control.", "Exhala al subir.", "No tires del cuello."],
    howToEn: ["Lower back on floor.", "Lift upper torso with control.", "Exhale as you rise.", "Do not pull your neck."],
    image: "/img/exercises/encogimientos-abdominales-en-suelo.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-167/animation.webp"
  },
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7
];