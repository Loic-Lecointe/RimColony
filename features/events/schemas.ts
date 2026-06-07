import { z } from "zod";

import { colonyEventSeverities, colonyEventTypes } from "./constants";

function emptyStringToUndefined(value: unknown) {
  return value === "" ? undefined : value;
}

const optionalString = (max: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(max).optional());

const eventDateSchema = z.preprocess((value) => {
  if (typeof value === "string" && value.length > 0) {
    return new Date(value);
  }

  return value;
}, z.date());

export const colonyEventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Le titre doit contenir au moins 2 caractères.")
    .max(120, "Le titre ne peut pas dépasser 120 caractères."),
  type: z.enum(colonyEventTypes),
  severity: z.enum(colonyEventSeverities),
  eventDate: eventDateSchema,
  relatedColonistId: optionalString(80),
  notes: optionalString(1000),
});
