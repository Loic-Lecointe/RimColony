import { db } from "@/lib/db";

import type { TimelineFilters } from "./filters";

export async function getUserColonyWithEvents(
  userId: string,
  colonyId: string,
  filters: TimelineFilters = {},
) {
  const eventWhere = {
    colonyId,
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.severity ? { severity: filters.severity } : {}),
    ...(filters.colonistId ? { relatedColonistId: filters.colonistId } : {}),
  };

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
        where: eventWhere,
        orderBy: [
          {
            eventDate: "desc",
          },
          {
            createdAt: "desc",
          },
        ],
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
