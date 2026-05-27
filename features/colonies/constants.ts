export const colonyStatuses = [
  "ongoing",
  "completed",
  "abandoned",
  "lost",
  "archived",
] as const;

export type ColonyStatusValue = (typeof colonyStatuses)[number];

export const colonyStatusLabels: Record<ColonyStatusValue, string> = {
  ongoing: "En cours",
  completed: "Terminée",
  abandoned: "Abandonnée",
  lost: "Perdue",
  archived: "Archivée",
};
