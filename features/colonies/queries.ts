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


export async function getUserSidebarColonies(userId: string) {
  return db.colony.findMany({
    where: {
      userId,
      status: {
        not: "archived",
      },
    },
    select: {
      id: true,
      name: true,
      biome: true,
      status: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
    take: 10,
  });
}

export async function getUserColonyShell(userId: string, colonyId: string) {
  return db.colony.findFirst({
    where: {
      id: colonyId,
      userId,
    },
    select: {
      id: true,
      name: true,
      biome: true,
      status: true,
    },
  });
}
