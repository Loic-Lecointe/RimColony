import { db } from "@/lib/db";

export async function getUserColonyWithColonists(
  userId: string,
  colonyId: string,
) {
  return db.colony.findFirst({
    where: {
      id: colonyId,
      userId,
    },
    include: {
      colonists: {
        orderBy: {
          name: "asc",
        },
        include: {
          skills: {
            orderBy: {
              name: "asc",
            },
          },
          traits: true,
        },
      },
    },
  });
}

export async function getUserColonistById(
  userId: string,
  colonyId: string,
  colonistId: string,
) {
  return db.colonist.findFirst({
    where: {
      id: colonistId,
      colonyId,
      colony: {
        userId,
      },
    },
    include: {
      skills: {
        orderBy: {
          name: "asc",
        },
      },
      traits: true,
      colony: true,
    },
  });
}
