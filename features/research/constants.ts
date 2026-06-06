export const researchStatuses = [
  "planned",
  "inProgress",
  "completed",
  "paused",
  "skipped",
] as const;

export type ResearchStatusValue = (typeof researchStatuses)[number];

export const researchStatusLabels: Record<ResearchStatusValue, string> = {
  planned: "Planifiée",
  inProgress: "En cours",
  completed: "Terminée",
  paused: "En pause",
  skipped: "Ignorée",
};

export const researchCategories = [
  "production",
  "defense",
  "medicine",
  "power",
  "comfort",
  "travel",
  "ship",
  "other",
] as const;

export type ResearchCategoryValue = (typeof researchCategories)[number];

export const researchCategoryLabels: Record<ResearchCategoryValue, string> = {
  production: "Production",
  defense: "Défense",
  medicine: "Médecine",
  power: "Énergie",
  comfort: "Confort",
  travel: "Transport",
  ship: "Vaisseau",
  other: "Autre",
};

export const researchPriorityValues = ["1", "2", "3", "4"] as const;

export type ResearchPriorityValue = (typeof researchPriorityValues)[number];

export const researchPriorityLabels: Record<ResearchPriorityValue, string> = {
  "1": "1 - Urgente",
  "2": "2 - Haute",
  "3": "3 - Normale",
  "4": "4 - Basse",
};
