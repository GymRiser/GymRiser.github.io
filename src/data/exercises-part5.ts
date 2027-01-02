import type { Exercise } from "./exercises";

export const part5: Exercise[] = [
  // PECHO
  {
    id: "flexiones",
    nameEs: "Flexiones",
    nameEn: "Push-ups",
    categoryEs: "Pecho",
    categoryEn: "Chest",
    muscleEs: "Pectorales; también tríceps y hombros (multiarticular)",
    muscleEn: "Chest; also triceps and shoulders (multi-joint)",
    goalEs: "El mejor ejercicio de pecho sin equipamiento: multiarticular, adaptable a cada biomecánica y practicable en cualquier lugar.",
    goalEn: "Best no-equipment chest exercise: multi-joint, adaptable to each individual's biomechanics and doable anywhere.",
    howToEs: [
      "No necesitas equipamiento: puedes realizarlo en cualquier lugar.",
      "Es un ejercicio multiarticular: moviliza varias articulaciones a la vez.",
      "Respeta la biomecánica de cada individuo: adáptalo a tu propia estructura."
    ],
    howToEn: [
      "No equipment needed: you can do it anywhere.",
      "It is a multi-joint exercise: it moves several joints at once.",
      "It respects each individual's biomechanics: adapt it to your own structure."
    ],
    image: "/img/exercises/flexiones1.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-1551/animation.webp"
  },
  {
    id: "cruces-polea",
    nameEs: "Cruces en polea",
    nameEn: "Cable Crossovers",
    categoryEs: "Pecho",
    categoryEn: "Chest",
    muscleEs: "Pectorales en aislamiento",
    muscleEn: "Chest in isolation",
    goalEs: "Aislar el pecho manteniendo los músculos en tensión en las diferentes fases del ejercicio.",
    goalEn: "Isolate the chest keeping the muscles under tension through the different phases of the exercise.",
    howToEs: [
      "Ejercicio de aislamiento de pecho en polea.",
      "Mantén los músculos en tensión durante las diferentes fases del ejercicio.",
      "Utiliza sus diferentes variantes (como el cruce en polea alta) para máximos resultados."
    ],
    howToEn: [
      "Chest isolation exercise on a cable stack.",
      "Keep the muscles under tension through the different phases of the exercise.",
      "Use its different variants (such as the high cable crossover) for maximum results."
    ],
    image: "/img/exercises/cruces-polea-alta.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-234/animation.webp"
  },
  // HOMBROS
  {
    id: "press-militar-multipower",
    nameEs: "Press militar en multipower",
    nameEn: "Smith Machine Military Press",
    categoryEs: "Hombros",
    categoryEn: "Shoulders",
    muscleEs: "Deltoides (hombro)",
    muscleEn: "Delts (shoulders)",
    goalEs: "Llegar al fallo muscular absoluto en el press de hombros sin riesgo de que la barra nos caiga encima.",
    goalEn: "Reach absolute muscular failure on the shoulder press with no risk of the bar falling on you.",
    howToEs: [
      "Realízalo en el multipower, un aparato muy cotizado en el gimnasio.",
      "Permite llegar al fallo muscular absoluto.",
      "Sin riesgo de que la barra nos caiga encima."
    ],
    howToEn: [
      "Perform it on the Smith machine, a highly sought-after apparatus in the gym.",
      "It allows you to reach absolute muscular failure.",
      "No risk of the bar falling on you."
    ],
    image: "/img/exercises/press-militar-multipower.jpg"
  },  // BÍCEPS
  {
    id: "curl-polea-pie",
    nameEs: "Curl en polea de pie",
    nameEn: "Standing Cable Curl",
    categoryEs: "Bíceps",
    categoryEn: "Biceps",
    muscleEs: "Bíceps braquial",
    muscleEn: "Biceps brachii",
    goalEs: "Imprimir tensión al bíceps durante todo el intervalo de recorrido y facilitar técnicas de alta intensidad sin riesgo de lesión.",
    goalEn: "Impose tension on the biceps through the entire range and enable high-intensity techniques without injury risk.",
    howToEs: [
      "De pie, en polea: tensión al bíceps durante todo el intervalo de recorrido.",
      "Facilita técnicas de alta intensidad sin riesgo de lesión.",
      "Ejemplo: bajar progresivamente el peso sin descanso de 2 a 4 ocasiones."
    ],
    howToEn: [
      "Standing at the cable: tension on the biceps through the entire range of motion.",
      "Enables high-intensity techniques without injury risk.",
      "Example: drop the weight progressively without rest for 2 to 4 sets."
    ],
    image: "/img/exercises/curl-en-polea-de-pie.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-962/animation.webp"
  },
  {
    id: "curl-banco-declinado-mancuernas",
    nameEs: "Curls en banco declinado con mancuernas",
    nameEn: "Decline Bench Dumbbell Curls",
    categoryEs: "Bíceps",
    categoryEn: "Biceps",
    muscleEs: "Bíceps braquial (aislamiento total)",
    muscleEn: "Biceps brachii (total isolation)",
    goalEs: "Sentir el bíceps totalmente aislado cuidando la posición del cuello y la cabeza.",
    goalEn: "Feel the biceps totally isolated while caring for neck and head position.",
    howToEs: [
      "Pega la cabeza siempre al banco, aunque eso suponga utilizar menos peso.",
      "Siente cómo el bíceps está totalmente aislado.",
      "Cuida la posición del cuello y la cabeza durante todo el movimiento."
    ],
    howToEn: [
      "Always keep your head against the bench, even if it means using less weight.",
      "Feel how the biceps is totally isolated.",
      "Care for neck and head position throughout the movement."
    ],
    image: "/img/exercises/curl-barra-z.jpg"
  },
  // PERNAS
  {
    id: "curl-femoral-tumbado",
    nameEs: "Curl femoral tumbado",
    nameEn: "Lying Leg Curl",
    categoryEs: "Piernas",
    categoryEn: "Legs",
    muscleEs: "Isquiotibiales (femorales)",
    muscleEn: "Hamstrings",
    goalEs: "Trabajar de manera excepcional los isquiotibiales con un ejercicio sencillo y de baja dificultad.",
    goalEn: "Work the hamstrings exceptionally well with an easy, low-difficulty exercise.",
    howToEs: [
      "Ejercicio sencillo de realizar en máquina tumbado.",
      "Trabaja de manera excepcional los isquiotibiales.",
      "Baja dificultad: permite entrenar alrededor de una lesión o en días de bajas energías."
    ],
    howToEn: [
      "An easy exercise to perform lying on the machine.",
      "Works the hamstrings exceptionally well.",
      "Low difficulty: lets you train around an injury or on low-energy days."
    ],
    image: "/img/exercises/femoral-en-maquina-tumbado.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-468/animation.webp"
  },
  {
    id: "elevacion-gemelo-sentado",
    nameEs: "Elevación de gemelo sentado",
    nameEn: "Seated Calf Raise",
    categoryEs: "Piernas",
    categoryEn: "Legs",
    muscleEs: "Sóleo (gemelos)",
    muscleEn: "Soleus (calves)",
    goalEs: "Trabajar el sóleo, con la opción de hacerlo sin equipamiento situando mancuernas sobre las rodillas.",
    goalEn: "Train the soleus, with the option to do it without equipment by placing dumbbells on the knees.",
    howToEs: [
      "Excelente para trabajar el soleo.",
      "Realízalo sentado en la máquina.",
      "Sin equipamiento: sitúa unas mancuernas sobre nuestras rodillas."
    ],
    howToEn: [
      "Excellent for training the soleus.",
      "Perform it seated on the machine.",
      "No equipment: place a pair of dumbbells on your knees."
    ],
    image: "/img/exercises/elevacion-de-gemelo-en-maquina-sentado.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-2015/animation.webp"
  },
  // CORE
  {
    id: "encogimientos-polea",
    nameEs: "Encogimientos en polea alta",
    nameEn: "High Cable Crunches",
    categoryEs: "Core",
    categoryEn: "Core",
    muscleEs: "Abdominales (zona abdominal)",
    muscleEn: "Abdominals (abdominal area)",
    goalEs: "Hipertrofiar la zona abdominal cargando un buen peso en lugar de hacer interminables series de abdominales.",
    goalEn: "Hypertrophy the abdominal area with a good load instead of endless crunch sets.",
    howToEs: [
      "Realízalo en la polea alta con un buen peso.",
      "Muy efectivo para hipertrofiar la zona abdominal.",
      "Olvídate de las interminables series de abdominales y carga un buen peso."
    ],
    howToEn: [
      "Perform it on the high pulley with a good load.",
      "Very effective to hypertrophy the abdominal area.",
      "Forget endless crunch sets and load a good weight."
    ],
    image: "/img/exercises/encogimientos-en-polea.jpg"
  },
  {
    id: "elevaciones-piernas-colgado",
    nameEs: "Elevaciones de piernas colgado",
    nameEn: "Hanging Leg Raises",
    categoryEs: "Core",
    categoryEn: "Core",
    muscleEs: "Abdominales, con énfasis en la zona inferior",
    muscleEn: "Abs, with emphasis on the lower area",
    goalEs: "Enfatizar la zona inferior del abdomen trabajando los abdominales en su totalidad.",
    goalEn: "Emphasize the lower abdomen while working the abs as a whole.",
    howToEs: [
      "Realízalo colgado.",
      "Enfatiza la zona inferior del abdomen.",
      "Aún así, se trabajan los abdominales en su totalidad."
    ],
    howToEn: [
      "Perform it hanging.",
      "Emphasizes the lower area of the abdomen.",
      "Even so, the abs are worked in their entirety."
    ],
    image: "/img/exercises/elevaciones-de-piernas-colgado-piernas-estiradas.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/wger-979/animation.webp"
  },
  // TRAPECIOS
  {
    id: "remo-al-menton-multipower",
    nameEs: "Remo al mentón en multipower",
    nameEn: "Smith Machine Upright Row",
    categoryEs: "Trapecios",
    categoryEn: "Traps",
    muscleEs: "Trapecios",
    muscleEn: "Traps",
    goalEs: "Entrenar los trapecios con algo más de control y facilitar el uso de técnicas de alta intensidad.",
    goalEn: "Train the traps with more control and make high-intensity techniques easier to use.",
    howToEs: [
      "Realiza el remo al mentón en el multipower.",
      "Te permite entrenar los trapecios con algo más de control.",
      "Facilita el uso de técnicas de entrenamiento de alta intensidad."
    ],
    howToEn: [
      "Perform upright rows on the Smith machine.",
      "It lets you train the traps with a bit more control.",
      "It makes high-intensity training techniques easier to use."
    ],
    image: "/img/exercises/remo-menton-agarre-abierto.jpg",
    anim: "https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.2.0/images/everkinetic-72/animation.webp"
  },
  // ANTEBRAZOS
  {
    id: "curl-muneca-mancuerna",
    nameEs: "Curl de muñeca con mancuerna palmas arriba",
    nameEn: "Palms-Up Dumbbell Wrist Curl",
    categoryEs: "Antebrazos",
    categoryEn: "Forearms",
    muscleEs: "Antebrazos (flexores)",
    muscleEn: "Forearms (flexors)",
    goalEs: "Aislar los antebrazos incidiendo justo donde has puesto el objetivo, sin abusar de los ejercicios de antebrazo.",
    goalEn: "Isolate the forearms right where you aimed, without overdoing forearm exercises.",
    howToEs: [
      "Con mancuernas, palmas arriba.",
      "Deja aislados tus antebrazos e incide justo donde has puesto el objetivo.",
      "No abuses: el antebrazo ya se sobrecarga en muchos otros ejercicios."
    ],
    howToEn: [
      "With dumbbells, palms up.",
      "Leaves your forearms isolated, hitting exactly where you aimed.",
      "Don't overdo it: the forearms are already overloaded in many other exercises."
    ],
    image: "/img/exercises/curl-de-muneca-con-mancuerna-palmas-arriba.jpg"
  }
];
