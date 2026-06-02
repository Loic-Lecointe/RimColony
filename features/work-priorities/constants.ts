export const workTypes = [
  "firefight",
  "patient",
  "doctor",
  "bedRest",
  "basic",
  "warden",
  "handle",
  "cook",
  "hunt",
  "construct",
  "grow",
  "mine",
  "plantCut",
  "smith",
  "tailor",
  "art",
  "craft",
  "haul",
  "clean",
  "research",
] as const;

export type WorkTypeValue = (typeof workTypes)[number];

export const workTypeLabels: Record<WorkTypeValue, string> = {
  firefight: "Feu",
  patient: "Patient",
  doctor: "Médecin",
  bedRest: "Repos",
  basic: "Basique",
  warden: "Geôlier",
  handle: "Dressage",
  cook: "Cuisine",
  hunt: "Chasse",
  construct: "Construction",
  grow: "Culture",
  mine: "Minage",
  plantCut: "Forestier",
  smith: "Forge",
  tailor: "Couture",
  art: "Art",
  craft: "Artisanat",
  haul: "Manutention",
  clean: "Nettoyage",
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
