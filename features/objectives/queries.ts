import { db } from "@/lib/db";

export async function getUserColonyWithObjectives(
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
        where: {
          status: "alive",
        },
        orderBy: {
          name: "asc",
        },
        select: {
          id: true,
          name: true,
          status: true,
        },
      },
      objectives: {
        orderBy: [
          {
            status: "asc",
          },
          {
            sortOrder: "asc",
          },
          {
            priority: "asc",
          },
          {
            updatedAt: "desc",
          },
        ],
        include: {
          assignedColonist: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
}
