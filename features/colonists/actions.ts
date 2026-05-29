"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";

import { skillNames } from "./constants";
import { createColonistSchema } from "./schemas";

export type ColonistFormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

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

  const colonist = await db.colonist.create({
    data: {
      colonyId: colony.id,
      name: parsedFields.data.name,
      nickname: parsedFields.data.nickname,
      biologicalAge: parsedFields.data.biologicalAge,
      role: parsedFields.data.role,
      status: parsedFields.data.status,
      healthNotes: parsedFields.data.healthNotes,
      personalNotes: parsedFields.data.personalNotes,
      skills: {
        create: skillNames.map((skillName) => ({
          name: skillName,
          level: 0,
          passion: "none",
        })),
      },
    },
  });

  revalidatePath(`/colonies/${colony.id}`);
  revalidatePath(`/colonies/${colony.id}/colonists`);

  redirect(`/colonies/${colony.id}/colonists/${colonist.id}` as Route);
}
