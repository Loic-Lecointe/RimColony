"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  getDatabaseMutationError,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

import { updateWorkPrioritySchema } from "./schemas";

export type UpdateWorkPriorityResult = {
  success: boolean;
  error?: string;
};

function toPriorityNumber(priority: string): number | null {
  if (priority === "disabled") {
    return null;
  }

  return Number(priority);
}

export async function updateWorkPriority(
  colonyId: string,
  input: {
    colonistId: string;
    workType: string;
    priority: string;
  },
): Promise<UpdateWorkPriorityResult> {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const parsedInput = updateWorkPrioritySchema.safeParse(input);

  if (!parsedInput.success) {
    return {
      success: false,
      error: "Priorité invalide.",
    };
  }

  try {
    const colonist = await db.colonist.findFirst({
      where: {
        id: parsedInput.data.colonistId,
        colonyId,
        colony: {
          userId: session.user.id,
        },
      },
      select: {
        id: true,
      },
    });

    if (!colonist) {
      notFound();
    }

    await db.workPriority.upsert({
      where: {
        colonistId_workType: {
          colonistId: colonist.id,
          workType: parsedInput.data.workType,
        },
      },
      update: {
        priority: toPriorityNumber(parsedInput.data.priority),
      },
      create: {
        colonistId: colonist.id,
        workType: parsedInput.data.workType,
        priority: toPriorityNumber(parsedInput.data.priority),
      },
    });

    revalidatePath(`/colonies/${colonyId}`);
    revalidatePath(`/colonies/${colonyId}/work-priorities`);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return getDatabaseMutationError();
    }

    throw error;
  }

  return {
    success: true,
  };
}
