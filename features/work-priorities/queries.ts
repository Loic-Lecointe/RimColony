import { db } from "@/lib/db";

export async function getUserColonyWithWorkPriorities(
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
        include: {
          skills: true,
          workPriorities: true,
        },
      },
    },
  });
}
