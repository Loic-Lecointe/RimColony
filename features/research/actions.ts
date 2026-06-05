"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

import { researchItemSchema } from "./schemas";

export type ResearchFormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

async function getOwnedColony(userId: string, colonyId: string) {
  return db.colony.findFirst({
    where: {
      id: colonyId,
      userId,
    },
    select: {
      id: true,
    },
  });
}

async function getOwnedResearchItem(
  userId: string,
  colonyId: string,
  researchItemId: string,
) {
  return db.researchItem.findFirst({
    where: {
      id: researchItemId,
      colonyId,
      colony: {
        userId,
      },
    },
  });
}

async function validateAssignedColonist(
  userId: string,
  colonyId: string,
  assignedColonistId?: string,
) {
  if (!assignedColonistId) {
    return null;
  }

  const colonist = await db.colonist.findFirst({
    where: {
      id: assignedColonistId,
      colonyId,
      colony: {
        userId,
      },
    },
    select: {
      id: true,
    },
  });

  return colonist?.id ?? null;
}

export async function createResearchItem(
  colonyId: string,
  _previousState: ResearchFormState,
  formData: FormData,
): Promise<ResearchFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = researchItemSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const colony = await getOwnedColony(session.user.id, colonyId);

    if (!colony) {
      notFound();
    }

    const assignedColonistId = await validateAssignedColonist(
      session.user.id,
      colony.id,
      parsedFields.data.assignedColonistId,
    );

    await db.researchItem.create({
      data: {
        colonyId: colony.id,
        assignedColonistId,
        name: parsedFields.data.name,
        category: parsedFields.data.category,
        status: parsedFields.data.status,
        priority: Number(parsedFields.data.priority),
        progress: parsedFields.data.progress,
        notes: parsedFields.data.notes,
        completedAt:
          parsedFields.data.status === "completed" ? new Date() : null,
      },
    });

    revalidatePath(`/colonies/${colony.id}`);
    revalidatePath(`/colonies/${colony.id}/research`);

    return {
      success: "La recherche a été ajoutée.",
    };
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return {
        error: getDatabaseErrorMessage(),
      };
    }

    throw error;
  }
}

export async function updateResearchItem(
  colonyId: string,
  researchItemId: string,
  _previousState: ResearchFormState,
  formData: FormData,
): Promise<ResearchFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = researchItemSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const researchItem = await getOwnedResearchItem(
      session.user.id,
      colonyId,
      researchItemId,
    );

    if (!researchItem) {
      notFound();
    }

    const assignedColonistId = await validateAssignedColonist(
      session.user.id,
      colonyId,
      parsedFields.data.assignedColonistId,
    );

    await db.researchItem.update({
      where: {
        id: researchItem.id,
      },
      data: {
        assignedColonistId,
        name: parsedFields.data.name,
        category: parsedFields.data.category,
        status: parsedFields.data.status,
        priority: Number(parsedFields.data.priority),
        progress:
          parsedFields.data.status === "completed"
            ? 100
            : parsedFields.data.progress,
        notes: parsedFields.data.notes ?? null,
        completedAt:
          parsedFields.data.status === "completed"
            ? (researchItem.completedAt ?? new Date())
            : null,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/research`);

    return {
      success: "La recherche a été mise à jour.",
    };
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return {
        error: getDatabaseErrorMessage(),
      };
    }

    throw error;
  }
}

export async function deleteResearchItem(
  colonyId: string,
  researchItemId: string,
): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  try {
    const researchItem = await getOwnedResearchItem(
      session.user.id,
      colonyId,
      researchItemId,
    );

    if (!researchItem) {
      notFound();
    }

    await db.researchItem.delete({
      where: {
        id: researchItem.id,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/research`);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      throw new Error(getDatabaseErrorMessage());
    }

    throw error;
  }
}
