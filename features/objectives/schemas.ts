import { z } from "zod";

import {
  objectiveCategories,
  objectivePriorityValues,
  objectiveStatuses,
} from "./constants";

function emptyStringToUndefined(value: unknown) {
  return value === "" ? undefined : value;
}

const optionalString = (max: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(max).optional());

const optionalInt = z.preprocess(
  emptyStringToUndefined,
  z.coerce.number().int().min(0).optional(),
);

export const objectiveSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Le titre doit contenir au moins 2 caractères.")
    .max(120, "Le titre ne peut pas dépasser 120 caractères."),
  description: optionalString(800),
  category: z.enum(objectiveCategories),
  status: z.enum(objectiveStatuses),
  priority: z.enum(objectivePriorityValues),
  dueDay: optionalInt,
  dueYear: optionalInt,
  assignedColonistId: optionalString(80),
});

export const objectiveStatusUpdateSchema = z.object({
  status: z.enum(objectiveStatuses),
});

export const objectiveReorderSchema = z.array(
  z.object({
    id: z.string().min(1),
    status: z.enum(objectiveStatuses),
    sortOrder: z.number().int().min(0),
  }),
);
