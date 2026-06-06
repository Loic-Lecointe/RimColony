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

import { resourceSchema } from "./schemas";

export type ResourceFormState = {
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

export async function createResource(
  colonyId: string,
  _previousState: ResourceFormState,
  formData: FormData,
): Promise<ResourceFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = resourceSchema.safeParse(Object.fromEntries(formData));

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

    await db.resource.create({
      data: {
        colonyId: colony.id,
        name: parsedFields.data.name,
        category: parsedFields.data.category,
        quantity: parsedFields.data.quantity,
        criticalThreshold: parsedFields.data.criticalThreshold,
        unit: parsedFields.data.unit,
        notes: parsedFields.data.notes,
      },
    });

    revalidatePath(`/colonies/${colony.id}`);
    revalidatePath(`/colonies/${colony.id}/resources`);

    return {
      success: "La ressource a été ajoutée.",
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

export async function updateResource(
  colonyId: string,
  resourceId: string,
  _previousState: ResourceFormState,
  formData: FormData,
): Promise<ResourceFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = resourceSchema.safeParse(Object.fromEntries(formData));

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const resource = await db.resource.findFirst({
      where: {
        id: resourceId,
        colonyId,
        colony: {
          userId: session.user.id,
        },
      },
    });

    if (!resource) {
      notFound();
    }

    await db.resource.update({
      where: {
        id: resource.id,
      },
      data: {
        name: parsedFields.data.name,
        category: parsedFields.data.category,
        quantity: parsedFields.data.quantity,
        criticalThreshold: parsedFields.data.criticalThreshold,
        unit: parsedFields.data.unit ?? null,
        notes: parsedFields.data.notes ?? null,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/resources`);

    return {
      success: "La ressource a été mise à jour.",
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

export async function deleteResource(
  colonyId: string,
  resourceId: string,
): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  try {
    const resource = await db.resource.findFirst({
      where: {
        id: resourceId,
        colonyId,
        colony: {
          userId: session.user.id,
        },
      },
    });

    if (!resource) {
      notFound();
    }

    await db.resource.delete({
      where: {
        id: resource.id,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/resources`);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      throw new Error(getDatabaseErrorMessage());
    }

    throw error;
  }
}
