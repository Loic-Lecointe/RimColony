"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slug";

import { createColonySchema, updateColonySchema } from "./schemas";

export type ColonyFormState = {
  error?: string;
  success?: string;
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

  const user = await db.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
    },
  });

  if (!user) {
    return {
      error:
        "Ta session n’est plus synchronisée avec la base de données. Déconnecte-toi puis reconnecte-toi.",
    };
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
      userId: user.id,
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

  revalidatePath("/dashboard");

  redirect(`/colonies/${colony.id}` as Route);
}

export async function updateColony(
  colonyId: string,
  _previousState: ColonyFormState,
  formData: FormData,
): Promise<ColonyFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = updateColonySchema.safeParse(
    Object.fromEntries(formData),
  );

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  const colony = await db.colony.findFirst({
    where: {
      id: colonyId,
      userId: session.user.id,
    },
  });

  if (!colony) {
    return {
      error: "Colonie introuvable ou accès refusé.",
    };
  }

  await db.colony.update({
    where: {
      id: colony.id,
    },
    data: {
      name: parsedFields.data.name,
      biome: parsedFields.data.biome,
      storyteller: parsedFields.data.storyteller,
      difficulty: parsedFields.data.difficulty,
      currentDay: parsedFields.data.currentDay,
      currentYear: parsedFields.data.currentYear,
      status: parsedFields.data.status,
      mainGoal: parsedFields.data.mainGoal,
      description: parsedFields.data.description,
      archivedAt:
        parsedFields.data.status === "archived"
          ? (colony.archivedAt ?? new Date())
          : null,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath(`/colonies/${colony.id}`);
  revalidatePath(`/colonies/${colony.id}/settings`);

  return {
    success: "La colonie a été mise à jour.",
  };
}

export async function archiveColony(colonyId: string): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const result = await db.colony.updateMany({
    where: {
      id: colonyId,
      userId: session.user.id,
    },
    data: {
      status: "archived",
      archivedAt: new Date(),
    },
  });

  if (result.count === 0) {
    notFound();
  }

  revalidatePath("/dashboard");
  revalidatePath(`/colonies/${colonyId}`);

  redirect("/dashboard" as Route);
}
