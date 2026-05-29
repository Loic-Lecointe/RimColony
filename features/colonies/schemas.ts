import { z } from "zod";

import { colonyStatuses } from "./constants";

function emptyStringToUndefined(value: unknown) {
  return value === "" ? undefined : value;
}

const optionalString = (max: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(max).optional());

const optionalInt = z.preprocess(
  emptyStringToUndefined,
  z.coerce.number().int().min(0).optional(),
);

export const createColonySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(80, "Le nom ne peut pas dépasser 80 caractères."),
  biome: optionalString(80),
  storyteller: optionalString(80),
  difficulty: optionalString(80),
  currentDay: optionalInt,
  currentYear: optionalInt,
  mainGoal: optionalString(180),
  description: optionalString(1000),
});

export const updateColonySchema = createColonySchema.extend({
  status: z.enum(colonyStatuses),
});

export type CreateColonyInput = z.infer<typeof createColonySchema>;
export type UpdateColonyInput = z.infer<typeof updateColonySchema>;
