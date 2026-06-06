import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
import { CreateResearchForm } from "@/features/research/components/create-research-form";
import {
  researchCategoryLabels,
  researchPriorityLabels,
  researchStatusLabels,
  type ResearchCategoryValue,
  type ResearchPriorityValue,
  type ResearchStatusValue,
} from "@/features/research/constants";
import { getUserColonyWithResearchItems } from "@/features/research/queries";
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

type ResearchColonistOption = {
  id: string;
  name: string;
};

type ResearchItemForPage = {
  id: string;
  name: string;
  category: string;
  status: string;
  priority: number;
  progress: number;
  notes: string | null;
  assignedColonist: {
    id: string;
    name: string;
  } | null;
};

type ColonyWithResearchForPage = {
  id: string;
  name: string;
  colonists: ResearchColonistOption[];
  researchItems: ResearchItemForPage[];
};


type ResearchPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

function getStatusClassName(status: ResearchStatusValue) {
  switch (status) {
    case "completed":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-500";
    case "inProgress":
      return "border-blue-500/40 bg-blue-500/10 text-blue-500";
    case "paused":
      return "border-orange-500/40 bg-orange-500/10 text-orange-500";
    case "skipped":
      return "border-muted bg-muted/40 text-muted-foreground";
    case "planned":
      return "border-border bg-background text-muted-foreground";
  }
}

export default async function ResearchPage({ params }: ResearchPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  let colony: ColonyWithResearchForPage | null;

  try {
    colony = await getUserColonyWithResearchItems(session.user.id, colonyId);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return (
        <DatabaseUnavailable
          message={getDatabaseErrorMessage()}
          title="Impossible de charger les recherches"
        />
      );
    }

    throw error;
  }

  if (!colony) {
    notFound();
  }

  const activeResearchItems = colony.researchItems.filter(
    (item) => item.status === "planned" || item.status === "inProgress",
  );

  const completedResearchItems = colony.researchItems.filter(
    (item) => item.status === "completed",
  );

  return (
    <div className="grid h-full min-h-0 gap-4 xl:grid-cols-[380px_1fr]">
      <section className="bg-card min-h-0 app-scrollbar overflow-auto rounded-2xl border p-5 shadow-sm">
        <div className="space-y-3">
          <Link
            className="text-muted-foreground text-sm underline underline-offset-4"
            href={`/colonies/${colony.id}` as Route}
          >
            ← Retour à la colonie
          </Link>

          <div>
            <p className="text-muted-foreground text-sm font-medium">
              {colony.name}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Recherches
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">
              Planifie les recherches importantes et suis leur progression.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border bg-background/60 p-4">
            <p className="text-2xl font-semibold">
              {activeResearchItems.length}
            </p>
            <p className="text-muted-foreground text-sm">actives</p>
          </div>

          <div className="rounded-2xl border bg-background/60 p-4">
            <p className="text-2xl font-semibold">
              {completedResearchItems.length}
            </p>
            <p className="text-muted-foreground text-sm">terminées</p>
          </div>
        </div>

        <div className="mt-6">
          <CreateResearchForm
            colonyId={colony.id}
            colonists={colony.colonists}
          />
        </div>
      </section>

      <section className="bg-card min-h-0 overflow-hidden rounded-2xl border shadow-sm">
        <div className="border-b p-4">
          <h2 className="font-semibold">Planner de recherches</h2>
          <p className="text-muted-foreground text-sm">
            Les recherches les plus prioritaires apparaissent en premier.
          </p>
        </div>

        <div className="h-full min-h-0 app-scrollbar overflow-auto p-4">
          {colony.researchItems.length > 0 ? (
            <div className="grid gap-3 xl:grid-cols-2">
              {colony.researchItems.map((item) => {
                const status = item.status as ResearchStatusValue;

                return (
                  <article className="rounded-2xl border bg-background/60 p-4" key={item.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-muted-foreground text-sm">
                          {
                            researchCategoryLabels[
                              item.category as ResearchCategoryValue
                            ]
                          }
                        </p>
                      </div>

                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClassName(
                          status,
                        )}`}
                      >
                        {researchStatusLabels[status]}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="text-muted-foreground flex items-center justify-between text-xs">
                        <span>Progression</span>
                        <span>{item.progress}%</span>
                      </div>
                      <div className="bg-muted mt-2 h-2 overflow-hidden rounded-full">
                        <div
                          className="bg-primary h-full"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-muted-foreground mt-4 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full border px-2.5 py-1">
                        {
                          researchPriorityLabels[
                            String(item.priority) as ResearchPriorityValue
                          ]
                        }
                      </span>

                      <span className="rounded-full border px-2.5 py-1">
                        {item.assignedColonist?.name ?? "Non assignée"}
                      </span>
                    </div>

                    {item.notes ? (
                      <p className="text-muted-foreground mt-4 text-sm">
                        {item.notes}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex h-full min-h-80 items-center justify-center rounded-xl border border-dashed p-8 text-center">
              <div>
                <h2 className="text-xl font-semibold">
                  Aucune recherche planifiée
                </h2>
                <p className="text-muted-foreground mt-2 text-sm">
                  Ajoute une première recherche pour commencer le suivi.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
