export const workTypes = [
  "fire",
  "patient",
  "doctor",
  "cooking",
  "construction",
  "mining",
  "plants",
  "animals",
  "crafting",
  "cleaning",
  "hauling",
  "research",
] as const;

export type WorkTypeValue = (typeof workTypes)[number];

export const workTypeLabels: Record<WorkTypeValue, string> = {
  fire: "Feu",
  patient: "Patient",
  doctor: "Médecin",
  cooking: "Cuisine",
  construction: "Construction",
  mining: "Minage",
  plants: "Plantes",
  animals: "Animaux",
  crafting: "Artisanat",
  cleaning: "Nettoyage",
  hauling: "Transport",
  research: "Recherche",
};

export const priorityValues = ["disabled", "1", "2", "3", "4"] as const;

export type PriorityValue = (typeof priorityValues)[number];

export const priorityLabels: Record<PriorityValue, string> = {
  disabled: "Désactivé",
  "1": "1 - Max",
  "2": "2 - Haute",
  "3": "3 - Moyenne",
  "4": "4 - Basse",
};
