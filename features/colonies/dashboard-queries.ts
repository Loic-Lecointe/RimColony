import { db } from "@/lib/db";

export async function getUserColonyDashboard(userId: string, colonyId: string) {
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
          skills: true,
          workPriorities: true,
          traits: true,
        },
      },
    },
  });
}
