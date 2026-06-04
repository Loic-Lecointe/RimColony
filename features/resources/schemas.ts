import { z } from "zod";

import { resourceCategories } from "./constants";

function emptyStringToUndefined(value: unknown) {
  return value === "" ? undefined : value;
}

const optionalString = (max: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(max).optional());

export const resourceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(80, "Le nom ne peut pas dépasser 80 caractères."),
  category: z.enum(resourceCategories),
  quantity: z.coerce
    .number()
    .int()
    .min(0, "La quantité ne peut pas être négative."),
  criticalThreshold: z.coerce
    .number()
    .int()
    .min(0, "Le seuil critique ne peut pas être négatif."),
  unit: optionalString(30),
  notes: optionalString(500),
});
