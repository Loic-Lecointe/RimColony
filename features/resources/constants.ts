export const resourceCategories = [
  "food",
  "medicine",
  "material",
  "component",
  "weapon",
  "apparel",
  "power",
  "animal",
  "other",
] as const;

export type ResourceCategoryValue = (typeof resourceCategories)[number];

export const resourceCategoryLabels: Record<ResourceCategoryValue, string> = {
  food: "Nourriture",
  medicine: "Médecine",
  material: "Matériaux",
  component: "Composants",
  weapon: "Armes",
  apparel: "Vêtements",
  power: "Énergie",
  animal: "Animaux",
  other: "Autre",
};

export type ResourceStatus = "ok" | "warning" | "critical";

export function getResourceStatus({
  quantity,
  criticalThreshold,
}: {
  quantity: number;
  criticalThreshold: number;
}): ResourceStatus {
  if (criticalThreshold <= 0) {
    return "ok";
  }

  if (quantity <= criticalThreshold) {
    return "critical";
  }

  if (quantity <= criticalThreshold * 1.5) {
    return "warning";
  }

  return "ok";
}

export const resourceStatusLabels: Record<ResourceStatus, string> = {
  ok: "OK",
  warning: "Attention",
  critical: "Critique",
};
