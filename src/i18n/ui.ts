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
    "hero.title": "Tu guía completa de entrenamiento y nutrición",
    "hero.subtitle": "Rutinas efectivas, nutrición clara y ejercicios explicados para hombres y mujeres.",
    "sections.routinesTitle": "Rutinas más usadas y efectivas",
    "sections.routinesDesc": "Rutinas probadas para fuerza, hipertrofia y condición física.",
    "sections.nutritionTitle": "Alimentación y macronutrientes",
    "sections.nutritionDesc": "Aprende a distribuir calorías, proteínas, carbohidratos y grasas en el día.",
    "sections.exercisesTitle": "Ejercicios explicados",
    "sections.exercisesDesc": "Qué trabaja cada ejercicio, para qué sirve y cómo hacerlo correctamente.",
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
    "hero.title": "Your complete training and nutrition guide",
    "hero.subtitle": "Effective routines, clear nutrition, and exercises explained for men and women.",
    "sections.routinesTitle": "Most used and effective routines",
    "sections.routinesDesc": "Proven routines for strength, hypertrophy, and fitness.",
    "sections.nutritionTitle": "Nutrition and macronutrients",
    "sections.nutritionDesc": "Learn how to distribute calories, protein, carbs, and fats throughout the day.",
    "sections.exercisesTitle": "Exercises explained",
    "sections.exercisesDesc": "What each exercise targets, what it is for, and how to do it correctly.",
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