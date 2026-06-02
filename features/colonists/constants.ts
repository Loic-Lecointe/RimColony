export const colonistStatuses = [
  "alive",
  "dead",
  "captured",
  "banished",
  "absent",
  "prisoner",
] as const;

export type ColonistStatusValue = (typeof colonistStatuses)[number];

export const colonistStatusLabels: Record<ColonistStatusValue, string> = {
  alive: "Vivant",
  dead: "Mort",
  captured: "Capturé",
  banished: "Banni",
  absent: "Absent",
  prisoner: "Prisonnier",
};

export const colonistRoles = [
  "doctor",
  "builder",
  "researcher",
  "cook",
  "soldier",
  "support",
  "generalist",
] as const;

export type ColonistRoleValue = (typeof colonistRoles)[number];

export const colonistRoleLabels: Record<ColonistRoleValue, string> = {
  doctor: "Médecin",
  builder: "Constructeur",
  researcher: "Chercheur",
  cook: "Cuisinier",
  soldier: "Soldat",
  support: "Support",
  generalist: "Polyvalent",
};

export const skillNames = [
  "shooting",
  "melee",
  "construction",
  "mining",
  "cooking",
  "plants",
  "animals",
  "crafting",
  "art",
  "medicine",
  "social",
  "research",
] as const;

export type SkillNameValue = (typeof skillNames)[number];

export const skillLabels: Record<SkillNameValue, string> = {
  shooting: "Tir",
  melee: "Mêlée",
  construction: "Construction",
  mining: "Minage",
  cooking: "Cuisine",
  plants: "Plantes",
  animals: "Animaux",
  crafting: "Artisanat",
  art: "Art",
  medicine: "Médecine",
  social: "Social",
  research: "Recherche",
};

export const passionLevels = ["none", "minor", "major"] as const;

export type PassionLevelValue = (typeof passionLevels)[number];

export const passionLevelLabels: Record<PassionLevelValue, string> = {
  none: "Aucune",
  minor: "Faible",
  major: "Forte",
};

export const combatRoles = [
  "none",
  "ranged",
  "melee",
  "support",
  "pacifist",
] as const;

export type CombatRoleValue = (typeof combatRoles)[number];

export const combatRoleLabels: Record<CombatRoleValue, string> = {
  none: "Aucun",
  ranged: "Combat à distance",
  melee: "Combat rapproché",
  support: "Support",
  pacifist: "Pacifiste",
};
