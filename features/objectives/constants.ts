export const objectiveStatuses = [
  "planned",
  "inProgress",
  "blocked",
  "completed",
  "cancelled",
] as const;

export type ObjectiveStatusValue = (typeof objectiveStatuses)[number];

export const objectiveStatusLabels: Record<ObjectiveStatusValue, string> = {
  planned: "À faire",
  inProgress: "En cours",
  blocked: "Bloqué",
  completed: "Terminé",
  cancelled: "Annulé",
};

export const objectiveCategories = [
  "survival",
  "defense",
  "production",
  "research",
  "colonists",
  "resources",
  "construction",
  "other",
] as const;

export type ObjectiveCategoryValue = (typeof objectiveCategories)[number];

export const objectiveCategoryLabels: Record<ObjectiveCategoryValue, string> = {
  survival: "Survie",
  defense: "Défense",
  production: "Production",
  research: "Recherche",
  colonists: "Colons",
  resources: "Ressources",
  construction: "Construction",
  other: "Autre",
};

export const objectivePriorityValues = ["1", "2", "3", "4"] as const;

export type ObjectivePriorityValue = (typeof objectivePriorityValues)[number];

export const objectivePriorityLabels: Record<ObjectivePriorityValue, string> = {
  "1": "1 - Urgent",
  "2": "2 - Haute",
  "3": "3 - Normale",
  "4": "4 - Basse",
};
