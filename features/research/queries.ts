import { db } from "@/lib/db";

export async function getUserColonyWithResearchItems(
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
      },
      researchItems: {
        orderBy: [
          {
            status: "asc",
          },
          {
            priority: "asc",
          },
          {
            updatedAt: "desc",
          },
        ],
        include: {
          assignedColonist: true,
        },
      },
    },
  });
}
