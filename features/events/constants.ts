export const colonyEventTypes = [
  "raid",
  "disease",
  "death",
  "recruitment",
  "birth",
  "resource",
  "research",
  "construction",
  "diplomacy",
  "quest",
  "weather",
  "social",
  "other",
] as const;

export type ColonyEventTypeValue = (typeof colonyEventTypes)[number];

export const colonyEventTypeLabels: Record<ColonyEventTypeValue, string> = {
  raid: "Raid",
  disease: "Maladie",
  death: "Décès",
  recruitment: "Recrutement",
  birth: "Naissance",
  resource: "Ressource",
  research: "Recherche",
  construction: "Construction",
  diplomacy: "Diplomatie",
  quest: "Quête",
  weather: "Météo",
  social: "Social",
  other: "Autre",
};

export const colonyEventSeverities = [
  "info",
  "positive",
  "warning",
  "danger",
  "critical",
] as const;

export type ColonyEventSeverityValue = (typeof colonyEventSeverities)[number];

export const colonyEventSeverityLabels: Record<
  ColonyEventSeverityValue,
  string
> = {
  info: "Info",
  positive: "Positif",
  warning: "Attention",
  danger: "Danger",
  critical: "Critique",
};

export function getColonyEventSeverityClassName(
  severity: ColonyEventSeverityValue,
) {
  switch (severity) {
    case "critical":
      return "border-destructive/40 bg-destructive/10 text-destructive";
    case "danger":
      return "border-red-500/40 bg-red-500/10 text-red-500";
    case "warning":
      return "border-orange-500/40 bg-orange-500/10 text-orange-500";
    case "positive":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-500";
    case "info":
      return "border-border bg-background text-muted-foreground";
  }
}
