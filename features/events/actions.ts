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

import { colonyEventSchema } from "./schemas";

export type ColonyEventFormState = {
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

async function getOwnedEvent(
  userId: string,
  colonyId: string,
  eventId: string,
) {
  return db.colonyEvent.findFirst({
    where: {
      id: eventId,
      colonyId,
      colony: {
        userId,
      },
    },
  });
}

async function validateRelatedColonist(
  userId: string,
  colonyId: string,
  relatedColonistId?: string,
) {
  if (!relatedColonistId) {
    return null;
  }

  const colonist = await db.colonist.findFirst({
    where: {
      id: relatedColonistId,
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

export async function createColonyEvent(
  colonyId: string,
  _previousState: ColonyEventFormState,
  formData: FormData,
): Promise<ColonyEventFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = colonyEventSchema.safeParse(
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

    const relatedColonistId = await validateRelatedColonist(
      session.user.id,
      colony.id,
      parsedFields.data.relatedColonistId,
    );

    await db.colonyEvent.create({
      data: {
        colonyId: colony.id,
        relatedColonistId,
        title: parsedFields.data.title,
        type: parsedFields.data.type,
        severity: parsedFields.data.severity,
        eventDate: parsedFields.data.eventDate,
        notes: parsedFields.data.notes,
      },
    });

    revalidatePath(`/colonies/${colony.id}`);
    revalidatePath(`/colonies/${colony.id}/timeline`);

    return {
      success: "L’événement a été ajouté.",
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

export async function updateColonyEvent(
  colonyId: string,
  eventId: string,
  _previousState: ColonyEventFormState,
  formData: FormData,
): Promise<ColonyEventFormState> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedFields = colonyEventSchema.safeParse(
    Object.fromEntries(formData),
  );

  if (!parsedFields.success) {
    return {
      error: "Merci de vérifier les informations saisies.",
      fieldErrors: parsedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const event = await getOwnedEvent(session.user.id, colonyId, eventId);

    if (!event) {
      notFound();
    }

    const relatedColonistId = await validateRelatedColonist(
      session.user.id,
      colonyId,
      parsedFields.data.relatedColonistId,
    );

    await db.colonyEvent.update({
      where: {
        id: event.id,
      },
      data: {
        relatedColonistId,
        title: parsedFields.data.title,
        type: parsedFields.data.type,
        severity: parsedFields.data.severity,
        eventDate: parsedFields.data.eventDate,
        notes: parsedFields.data.notes ?? null,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/timeline`);

    return {
      success: "L’événement a été mis à jour.",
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

export async function deleteColonyEvent(
  colonyId: string,
  eventId: string,
): Promise<void> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  try {
    const event = await getOwnedEvent(session.user.id, colonyId, eventId);

    if (!event) {
      notFound();
    }

    await db.colonyEvent.delete({
      where: {
        id: event.id,
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/timeline`);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      throw new Error(getDatabaseErrorMessage());
    }

    throw error;
  }
}
