import { z } from "zod";

import {
  researchCategories,
  researchPriorityValues,
  researchStatuses,
} from "./constants";

function emptyStringToUndefined(value: unknown) {
  return value === "" ? undefined : value;
}

const optionalString = (max: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(max).optional());

export const researchItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(120, "Le nom ne peut pas dépasser 120 caractères."),
  category: z.enum(researchCategories),
  status: z.enum(researchStatuses),
  priority: z.enum(researchPriorityValues),
  progress: z.coerce
    .number()
    .int()
    .min(0, "La progression ne peut pas être négative.")
    .max(100, "La progression ne peut pas dépasser 100%."),
  assignedColonistId: optionalString(80),
  notes: optionalString(600),
});
