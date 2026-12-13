export const languages = {
  es: "Español",
  en: "English",
};

export const defaultLang = "es";

export const ui = {
  es: {
    "siteTitle": "GymRiser",
    "nav.home": "Inicio",
    "nav.routines": "Rutinas",
    "nav.nutrition": "Nutrición",
    "nav.exercises": "Ejercicios",
    "nav.settings": "Ajustes",
    "nav.download": "Descarga",
    "hero.title": "Tu guía completa de entrenamiento y nutrición",
    "hero.subtitle": "Rutinas efectivas, nutrición clara y ejercicios explicados para hombres y mujeres.",
    "sections.routinesTitle": "Rutinas más usadas y efectivas",
    "sections.routinesDesc": "Rutinas probadas para fuerza, hipertrofia y condición física.",
    "sections.nutritionTitle": "Alimentación y macronutrientes",
    "sections.nutritionDesc": "Aprende a distribuir calorías, proteínas, carbohidratos y grasas en el día.",
    "sections.exercisesTitle": "Ejercicios explicados",
    "sections.exercisesDesc": "Qué trabaja cada ejercicio, para qué sirve y cómo hacerlo correctamente.",
    "sections.trainingTitle": "Entrenamiento y técnica",
    "sections.trainingDesc": "Musculación, cardio, lesiones y recuperación para entrenar mejor.",
    "sections.womenTitle": "Mujer fitness",
    "sections.womenDesc": "Rutinas, alimentación y consejos pensados para mujeres.",
    "hero.cta1": "Ver rutinas",
    "hero.cta2": "Explorar ejercicios",
    "hero.cta3": "Descargar app",
    "slogan.part1": "El hierro no miente.",
    "slogan.part2": "Tú tampoco.",
    "home.sectionsTitle": "Explora la web",
    "home.sectionsSub": "Todo el contenido organizado en cinco secciones claras.",
    "home.stepsTitle": "Cómo empezar",
    "home.stepsSub": "Tres pasos para pasar de la intención al entrenamiento.",
    "home.step1Title": "Elige tu objetivo",
    "home.step1Desc": "Fuerza, volumen, definición o principiantes: hay una rutina hecha para ti.",
    "home.step2Title": "Sigue la rutina",
    "home.step2Desc": "Series, repeticiones y descansos explicados día por día.",
    "home.step3Title": "Domina la técnica",
    "home.step3Desc": "Cada ejercicio con foto, músculos implicados y errores a evitar.",
    "home.routinesTitle": "Rutinas destacadas",
    "home.routinesSub": "Las más consultadas para empezar hoy mismo.",
    "home.exercisesTitle": "Ejercicios destacados",
    "home.exercisesSub": "Una selección de los 256 ejercicios explicados con foto y técnica.",
    "home.viewAll": "Ver todos",
    "home.viewSection": "Ver sección",
    "footer": "Hecho para tu progreso.",
    "footer.desc":
      "Sitio dedicado al aprendizaje y el desarrollo en el mundo del fitness. Reunimos rutinas, nutrición, ejercicios y entrenamiento con un enfoque didáctico: información clara, organizada y de fácil consulta para todos los niveles. Sin publicidad de pago, sin suscripciones y sin ánimo de lucro — porque el conocimiento sobre tu cuerpo y tu entrenamiento debe estar al alcance de cualquiera.",
    "footer.contactTitle": "Contacto",
    "footer.createdBy": "Creado por",
    "footer.email": "Correo",
    "footer.whatsapp": "WhatsApp",
    "footer.rights": "Todos los derechos reservados.",
    "footer.langTitle": "Idioma",
  },
  en: {
    "siteTitle": "GymRiser",
    "nav.home": "Home",
    "nav.routines": "Routines",
    "nav.nutrition": "Nutrition",
    "nav.exercises": "Exercises",
    "nav.settings": "Settings",
    "nav.download": "Download",
    "hero.title": "Your complete training and nutrition guide",
    "hero.subtitle": "Effective routines, clear nutrition, and exercises explained for men and women.",
    "sections.routinesTitle": "Most used and effective routines",
    "sections.routinesDesc": "Proven routines for strength, hypertrophy, and fitness.",
    "sections.nutritionTitle": "Nutrition and macronutrients",
    "sections.nutritionDesc": "Learn how to distribute calories, protein, carbs, and fats throughout the day.",
    "sections.exercisesTitle": "Exercises explained",
    "sections.exercisesDesc": "What each exercise targets, what it is for, and how to do it correctly.",
    "sections.trainingTitle": "Training and technique",
    "sections.trainingDesc": "Weight training, cardio, injuries and recovery to train better.",
    "sections.womenTitle": "Women fitness",
    "sections.womenDesc": "Routines, nutrition and advice designed for women.",
    "hero.cta1": "See routines",
    "hero.cta2": "Browse exercises",
    "hero.cta3": "Download app",
    "slogan.part1": "The iron doesn't lie.",
    "slogan.part2": "Neither do you.",
    "home.sectionsTitle": "Explore the site",
    "home.sectionsSub": "All the content organized into five clear sections.",
    "home.stepsTitle": "How to start",
    "home.stepsSub": "Three steps to go from intention to training.",
    "home.step1Title": "Pick your goal",
    "home.step1Desc": "Strength, bulking, cutting or beginners: there is a routine made for you.",
    "home.step2Title": "Follow the routine",
    "home.step2Desc": "Sets, reps and rest explained day by day.",
    "home.step3Title": "Master the technique",
    "home.step3Desc": "Every exercise with a photo, the muscles involved and mistakes to avoid.",
    "home.routinesTitle": "Featured routines",
    "home.routinesSub": "The most visited ones to start today.",
    "home.exercisesTitle": "Featured exercises",
    "home.exercisesSub": "A selection of the 256 exercises explained with photo and technique.",
    "home.viewAll": "View all",
    "home.viewSection": "View section",
    "footer": "Built for your progress.",
    "footer.desc":
      "A site dedicated to learning and development in the fitness world. We bring together routines, nutrition, exercises and training with an educational focus: clear, organized information that is easy to browse for every level. No paid advertising, no subscriptions and not for profit — because knowledge about your body and your training should be within everyone's reach.",
    "footer.contactTitle": "Contact",
    "footer.createdBy": "Created by",
    "footer.email": "Email",
    "footer.whatsapp": "WhatsApp",
    "footer.rights": "All rights reserved.",
    "footer.langTitle": "Language",
  },
} as const;

export type Lang = keyof typeof languages;

export function useTranslations(lang: Lang) {
  return function t(key: keyof typeof ui[typeof defaultLang]) {
    return ui[lang][key] || ui[defaultLang][key];
  };
}

export function getLangFromUrl(url: URL): Lang {
  const [, lang] = url.pathname.split("/");
  if (lang in ui) return lang as Lang;
  return defaultLang;
}