// Valores que acepta el backend, con el texto y el icono que ve la persona.

export const MOODS = [
  { value: "Muy bien", icon: "great" },
  { value: "Bien", icon: "good" },
  { value: "Tranquilo", icon: "calm" },
  { value: "Cansado", icon: "tired" },
  { value: "Estresado", icon: "stressed" }
];
export const moodIcon = (mood) => MOODS.find((item) => item.value === mood)?.icon ?? "good";

const FOOD_GROUPS = {
  Proteína: { icon: "egg", tone: "clay" },
  Verdura: { icon: "leaf", tone: "sage" },
  Fruta: { icon: "apple", tone: "clay" },
  Cereales: { icon: "wheat", tone: "honey" },
  Legumbres: { icon: "bean", tone: "sage" },
  Fibra: { icon: "sprout", tone: "honey" }
};
export const foodGroupStyle = (group) => FOOD_GROUPS[group] ?? { icon: "leaf", tone: "sage" };

// ExerciseService
export const STRENGTH = "PESAS";
export const ACTIVITY_TYPES = {
  CARDIO: { label: "Cardio", icon: "pulse" },
  YOGA_PILATES: { label: "Yoga o pilates", icon: "stretch" },
  [STRENGTH]: { label: "Pesas (fuerza)", icon: "weights" }
};
export const INTENSITIES = { BAJA: "Baja", MEDIA: "Media", ALTA: "Alta" };
export const MAX_STRENGTH_EXERCISES = 30;

// UserProfileService
export const ACTIVITY_LEVELS = { SEDENTARIO: "Sedentario", MODERADO: "Moderado", ACTIVO: "Activo" };
