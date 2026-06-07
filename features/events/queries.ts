import { db } from "@/lib/db";

export async function getUserColonyWithEvents(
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
        select: {
          id: true,
          name: true,
          status: true,
        },
      },
      events: {
        orderBy: {
          eventDate: "desc",
        },
        include: {
          relatedColonist: {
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
