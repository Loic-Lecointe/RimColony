import { z } from "zod";

import {
  colonistRoles,
  colonistStatuses,
  combatRoles,
  passionLevels,
  skillNames,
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

export const createColonistSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(80, "Le nom ne peut pas dépasser 80 caractères."),
  nickname: optionalString(80),
  biologicalAge: optionalInt,
  role: z.preprocess(emptyStringToUndefined, z.enum(colonistRoles).optional()),
  status: z.enum(colonistStatuses).default("alive"),
  combatRole: z.preprocess(
    emptyStringToUndefined,
    z.enum(combatRoles).optional(),
  ),
  childhoodBackstory: optionalString(500),
  adulthoodBackstory: optionalString(500),
  incapableOf: optionalString(500),
  healthNotes: optionalString(1000),
  moodNotes: optionalString(1000),
  gearNotes: optionalString(1000),
  personalNotes: optionalString(1000),
});

export const updateColonistSchema = createColonistSchema;

export const skillInputSchema = z.object({
  name: z.enum(skillNames),
  level: z.coerce.number().int().min(0, "Minimum 0.").max(20, "Maximum 20."),
  passion: z.enum(passionLevels),
});

export const updateSkillsSchema = z.object({
  skills: z.array(skillInputSchema),
});

export const traitSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom du trait doit contenir au moins 2 caractères.")
    .max(60, "Le nom du trait ne peut pas dépasser 60 caractères."),
  description: optionalString(300),
});

export const createColonistDetailsSchema = z.object({
  skills: z.array(skillInputSchema),
  traits: z.array(traitSchema).max(8, "Maximum 8 traits à la création."),
});
