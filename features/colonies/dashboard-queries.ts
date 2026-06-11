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
          assignedColonist: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      events: {
        orderBy: [
          {
            eventDate: "desc",
          },
          {
            createdAt: "desc",
          },
        ],
        take: 8,
        include: {
          relatedColonist: {
            select: {
              id: true,
              name: true,
            },
          },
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
