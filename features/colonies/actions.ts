"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slug";

import { createColonySchema } from "./schemas";

export type ColonyFormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

async function createUniqueColonySlug(userId: string, name: string) {
  const baseSlug = slugify(name);
  let slug = baseSlug;
  let index = 2;

  while (
    await db.colony.findUnique({
      where: {
        userId_slug: {
          userId,
          slug,
        },
      },
    })
  ) {
    slug = `${baseSlug}-${index}`;
    index += 1;
  }

  return slug;
}

export async function createColony(
  _previousState: ColonyFormState,
  formData: FormData,
): Promise<ColonyFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = createColonySchema.safeParse(
    Object.fromEntries(formData),
  );

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  const slug = await createUniqueColonySlug(
    session.user.id,
    parsedFields.data.name,
  );

  const colony = await db.colony.create({
    data: {
      userId: session.user.id,
      slug,
      name: parsedFields.data.name,
      biome: parsedFields.data.biome,
      storyteller: parsedFields.data.storyteller,
      difficulty: parsedFields.data.difficulty,
      currentDay: parsedFields.data.currentDay,
      currentYear: parsedFields.data.currentYear,
      mainGoal: parsedFields.data.mainGoal,
      description: parsedFields.data.description,
    },
  });

  redirect(`/colonies/${colony.id}` as Route);
}
