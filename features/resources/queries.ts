import { db } from "@/lib/db";

export async function getUserColonyWithResources(
  userId: string,
  colonyId: string,
) {
  return db.colony.findFirst({
    where: {
      id: colonyId,
      userId,
    },
    include: {
      resources: {
        orderBy: [
          {
            category: "asc",
          },
          {
            name: "asc",
          },
        ],
      },
    },
  });
}
