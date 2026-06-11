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

import {
  objectiveReorderSchema,
  objectiveSchema,
  objectiveStatusUpdateSchema,
} from "./schemas";

export type ObjectiveFormState = {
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

async function getOwnedObjective(
  userId: string,
  colonyId: string,
  objectiveId: string,
) {
  return db.colonyObjective.findFirst({
    where: {
      id: objectiveId,
      colonyId,
      colony: {
        userId,
      },
    },
  });
}

async function getValidAssignedColonistId({
  userId,
  colonyId,
  assignedColonistId,
}: {
  userId: string;
  colonyId: string;
  assignedColonistId?: string;
}) {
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

export async function createObjective(
  colonyId: string,
  _previousState: ObjectiveFormState,
  formData: FormData,
): Promise<ObjectiveFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = objectiveSchema.safeParse(Object.fromEntries(formData));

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

    const assignedColonistId = await getValidAssignedColonistId({
      userId: session.user.id,
      colonyId: colony.id,
      assignedColonistId: parsedFields.data.assignedColonistId,
    });

    await db.colonyObjective.create({
      data: {
        colonyId: colony.id,
        assignedColonistId,
        title: parsedFields.data.title,
        description: parsedFields.data.description,
        category: parsedFields.data.category,
        status: parsedFields.data.status,
        priority: Number(parsedFields.data.priority),
        dueDay: parsedFields.data.dueDay,
        dueYear: parsedFields.data.dueYear,
        completedAt:
          parsedFields.data.status === "completed" ? new Date() : null,
      },
    });

    revalidatePath(`/colonies/${colony.id}`);
    revalidatePath(`/colonies/${colony.id}/objectives`);

    return {
      success: "L’objectif a été ajouté.",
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

export async function updateObjective(
  colonyId: string,
  objectiveId: string,
  _previousState: ObjectiveFormState,
  formData: FormData,
): Promise<ObjectiveFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = objectiveSchema.safeParse(Object.fromEntries(formData));

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const objective = await getOwnedObjective(
      session.user.id,
      colonyId,
      objectiveId,
    );

    if (!objective) {
      notFound();
    }

    const assignedColonistId = await getValidAssignedColonistId({
      userId: session.user.id,
      colonyId,
      assignedColonistId: parsedFields.data.assignedColonistId,
    });

    await db.colonyObjective.update({
      where: {
        id: objective.id,
      },
      data: {
        assignedColonistId,
        title: parsedFields.data.title,
        description: parsedFields.data.description ?? null,
        category: parsedFields.data.category,
        status: parsedFields.data.status,
        priority: Number(parsedFields.data.priority),
        dueDay: parsedFields.data.dueDay ?? null,
        dueYear: parsedFields.data.dueYear ?? null,
        completedAt:
          parsedFields.data.status === "completed"
            ? (objective.completedAt ?? new Date())
            : null,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/objectives`);

    return {
      success: "L’objectif a été mis à jour.",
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

export async function deleteObjective(
  colonyId: string,
  objectiveId: string,
): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  try {
    const objective = await getOwnedObjective(
      session.user.id,
      colonyId,
      objectiveId,
    );

    if (!objective) {
      notFound();
    }

    await db.colonyObjective.delete({
      where: {
        id: objective.id,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/objectives`);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      throw new Error(getDatabaseErrorMessage());
    }

    throw error;
  }
}

export async function updateObjectiveStatus(
  colonyId: string,
  objectiveId: string,
  formData: FormData,
): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = objectiveStatusUpdateSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (!parsedFields.success) {
    throw new Error("Statut d’objectif invalide.");
  }

  try {
    const objective = await getOwnedObjective(
      session.user.id,
      colonyId,
      objectiveId,
    );

    if (!objective) {
      notFound();
    }

    await db.colonyObjective.update({
      where: {
        id: objective.id,
      },
      data: {
        status: parsedFields.data.status,
        completedAt:
          parsedFields.data.status === "completed"
            ? (objective.completedAt ?? new Date())
            : null,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/objectives`);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      throw new Error(getDatabaseErrorMessage());
    }

    throw error;
  }
}

export async function reorderObjectives(
  colonyId: string,
  updates: {
    id: string;
    status: string;
    sortOrder: number;
  }[],
): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedUpdates = objectiveReorderSchema.safeParse(updates);

  if (!parsedUpdates.success) {
    throw new Error("Ordre des objectifs invalide.");
  }

  if (parsedUpdates.data.length === 0) {
    return;
  }

  try {
    const objectiveIds = parsedUpdates.data.map((update) => update.id);

    const ownedObjectives = await db.colonyObjective.findMany({
      where: {
        id: {
          in: objectiveIds,
        },
        colonyId,
        colony: {
          userId: session.user.id,
        },
      },
      select: {
        id: true,
        completedAt: true,
      },
    });

    if (ownedObjectives.length !== objectiveIds.length) {
      throw new Error("Certains objectifs ne sont pas accessibles.");
    }

    const completedAtByObjectiveId = new Map(
      ownedObjectives.map((objective) => [objective.id, objective.completedAt]),
    );

    await db.$transaction(
      parsedUpdates.data.map((update) =>
        db.colonyObjective.update({
          where: {
            id: update.id,
          },
          data: {
            status: update.status,
            sortOrder: update.sortOrder,
            completedAt:
              update.status === "completed"
                ? (completedAtByObjectiveId.get(update.id) ?? new Date())
                : null,
          },
        }),
      ),
    );

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/objectives`);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      throw new Error(getDatabaseErrorMessage());
    }

    throw error;
  }
}
