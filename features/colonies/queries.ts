import { db } from "@/lib/db";

export async function getUserColonies(userId: string) {
  return db.colony.findMany({
    where: {
      userId,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
}

export async function getUserColonyById(userId: string, colonyId: string) {
  return db.colony.findFirst({
    where: {
      id: colonyId,
      userId,
    },
  });
}
