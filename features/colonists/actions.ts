"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import type { ZodError } from "zod";

import { auth } from "@/auth";
import { db } from "@/lib/db";

import { skillNames } from "./constants";
import {
  createColonistDetailsSchema,
  createColonistSchema,
  traitSchema,
  updateColonistSchema,
  updateSkillsSchema,
} from "./schemas";

export type ColonistFormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

function formatSkillErrors(
  error: ZodError,
  submittedSkills: Array<{ name: string }>,
): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const [root, index, field] = issue.path;

    if (
      root === "skills" &&
      typeof index === "number" &&
      typeof field === "string"
    ) {
      const skillName = submittedSkills[index]?.name;

      if (skillName) {
        const key = `${skillName}.${field}`;
        fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
      }
    }
  }

  return fieldErrors;
}

async function getOwnedColonist(
  userId: string,
  colonyId: string,
  colonistId: string,
) {
  return db.colonist.findFirst({
    where: {
      id: colonistId,
      colonyId,
      colony: {
        userId,
      },
    },
  });
}

export async function createColonist(
  colonyId: string,
  _previousState: ColonistFormState,
  formData: FormData,
): Promise<ColonistFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const colony = await db.colony.findFirst({
    where: {
      id: colonyId,
      userId: session.user.id,
    },
  });

  if (!colony) {
    notFound();
  }

  const parsedFields = createColonistSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  const submittedSkills = skillNames.map((skillName) => ({
    name: skillName,
    level: formData.get(`${skillName}.level`) ?? 0,
    passion: formData.get(`${skillName}.passion`) ?? "none",
  }));

  const submittedTraits = Array.from({ length: 6 }, (_, index) => ({
    name: formData.get(`traits.${index}.name`),
    description: formData.get(`traits.${index}.description`),
  })).filter((trait) =>
    typeof trait.name === "string" ? trait.name.trim().length > 0 : false,
  );

  const parsedDetails = createColonistDetailsSchema.safeParse({
    skills: submittedSkills,
    traits: submittedTraits,
  });

  if (!parsedDetails.success) {
    return {
      error: "Merci de vérifier les compétences et traits saisis.",
    };
  }

  const colonist = await db.colonist.create({
    data: {
      colonyId: colony.id,
      name: parsedFields.data.name,
      nickname: parsedFields.data.nickname,
      biologicalAge: parsedFields.data.biologicalAge,
      role: parsedFields.data.role,
      status: parsedFields.data.status,
      combatRole: parsedFields.data.combatRole,
      childhoodBackstory: parsedFields.data.childhoodBackstory,
      adulthoodBackstory: parsedFields.data.adulthoodBackstory,
      incapableOf: parsedFields.data.incapableOf,
      healthNotes: parsedFields.data.healthNotes,
      moodNotes: parsedFields.data.moodNotes,
      gearNotes: parsedFields.data.gearNotes,
      personalNotes: parsedFields.data.personalNotes,
      skills: {
        create: parsedDetails.data.skills.map((skill) => ({
          name: skill.name,
          level: skill.level,
          passion: skill.passion,
        })),
      },
      traits:
        parsedDetails.data.traits.length > 0
          ? {
              create: parsedDetails.data.traits.map((trait) => ({
                name: trait.name,
                description: trait.description,
              })),
            }
          : undefined,
    },
  });

  revalidatePath(`/colonies/${colony.id}`);
  revalidatePath(`/colonies/${colony.id}/colonists`);

  redirect(`/colonies/${colony.id}/colonists/${colonist.id}` as Route);
}

export async function updateColonist(
  colonyId: string,
  colonistId: string,
  _previousState: ColonistFormState,
  formData: FormData,
): Promise<ColonistFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const colonist = await getOwnedColonist(
    session.user.id,
    colonyId,
    colonistId,
  );

  if (!colonist) {
    notFound();
  }

  const parsedFields = updateColonistSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  await db.colonist.update({
    where: {
      id: colonist.id,
    },
    data: {
      name: parsedFields.data.name,
      nickname: parsedFields.data.nickname ?? null,
      biologicalAge: parsedFields.data.biologicalAge ?? null,
      role: parsedFields.data.role ?? null,
      status: parsedFields.data.status,
      combatRole: parsedFields.data.combatRole ?? null,
      childhoodBackstory: parsedFields.data.childhoodBackstory ?? null,
      adulthoodBackstory: parsedFields.data.adulthoodBackstory ?? null,
      incapableOf: parsedFields.data.incapableOf ?? null,
      healthNotes: parsedFields.data.healthNotes ?? null,
      moodNotes: parsedFields.data.moodNotes ?? null,
      gearNotes: parsedFields.data.gearNotes ?? null,
      personalNotes: parsedFields.data.personalNotes ?? null,
    },
  });

  revalidatePath(`/colonies/${colonyId}`);
  revalidatePath(`/colonies/${colonyId}/colonists`);
  revalidatePath(`/colonies/${colonyId}/colonists/${colonistId}`);

  return {
    success: "La fiche du colon a été mise à jour.",
  };
}

export async function updateColonistSkills(
  colonyId: string,
  colonistId: string,
  _previousState: ColonistFormState,
  formData: FormData,
): Promise<ColonistFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const colonist = await getOwnedColonist(
    session.user.id,
    colonyId,
    colonistId,
  );

  if (!colonist) {
    notFound();
  }

  const submittedSkills = skillNames.map((skillName) => ({
    name: skillName,
    level: formData.get(`${skillName}.level`),
    passion: formData.get(`${skillName}.passion`),
  }));

  const parsedFields = updateSkillsSchema.safeParse({
    skills: submittedSkills,
  });

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les compétences saisies.",
      fieldErrors: formatSkillErrors(parsedFields.error, submittedSkills),
    };
  }

  await db.$transaction(
    parsedFields.data.skills.map((skill) =>
      db.skill.upsert({
        where: {
          colonistId_name: {
            colonistId: colonist.id,
            name: skill.name,
          },
        },
        update: {
          level: skill.level,
          passion: skill.passion,
        },
        create: {
          colonistId: colonist.id,
          name: skill.name,
          level: skill.level,
          passion: skill.passion,
        },
      }),
    ),
  );

  revalidatePath(`/colonies/${colonyId}`);
  revalidatePath(`/colonies/${colonyId}/colonists`);
  revalidatePath(`/colonies/${colonyId}/colonists/${colonistId}`);
  revalidatePath(`/colonies/${colonyId}/colonists/${colonistId}/edit`);

  return {
    success: "Les compétences ont été mises à jour.",
  };
}

export async function createColonistTrait(
  colonyId: string,
  colonistId: string,
  _previousState: ColonistFormState,
  formData: FormData,
): Promise<ColonistFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const colonist = await getOwnedColonist(
    session.user.id,
    colonyId,
    colonistId,
  );

  if (!colonist) {
    notFound();
  }

  const parsedFields = traitSchema.safeParse(Object.fromEntries(formData));

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier le trait saisi.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  await db.trait.create({
    data: {
      colonistId: colonist.id,
      name: parsedFields.data.name,
      description: parsedFields.data.description,
    },
  });

  revalidatePath(`/colonies/${colonyId}/colonists`);
  revalidatePath(`/colonies/${colonyId}/colonists/${colonistId}`);
  revalidatePath(`/colonies/${colonyId}/colonists/${colonistId}/edit`);

  return {
    success: "Le trait a été ajouté.",
  };
}

export async function deleteColonistTrait(
  colonyId: string,
  colonistId: string,
  traitId: string,
): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const trait = await db.trait.findFirst({
    where: {
      id: traitId,
      colonistId,
      colonist: {
        colonyId,
        colony: {
          userId: session.user.id,
        },
      },
    },
  });

  if (!trait) {
    notFound();
  }

  await db.trait.delete({
    where: {
      id: trait.id,
    },
  });

  revalidatePath(`/colonies/${colonyId}/colonists`);
  revalidatePath(`/colonies/${colonyId}/colonists/${colonistId}`);
  revalidatePath(`/colonies/${colonyId}/colonists/${colonistId}/edit`);
}

export async function deleteColonist(
  colonyId: string,
  colonistId: string,
): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const colonist = await getOwnedColonist(
    session.user.id,
    colonyId,
    colonistId,
  );

  if (!colonist) {
    notFound();
  }

  await db.colonist.delete({
    where: {
      id: colonist.id,
    },
  });

  revalidatePath(`/colonies/${colonyId}`);
  revalidatePath(`/colonies/${colonyId}/colonists`);

  redirect(`/colonies/${colonyId}/colonists` as Route);
}
