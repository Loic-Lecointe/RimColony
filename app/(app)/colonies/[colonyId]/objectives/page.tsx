import type { Route } from "next";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
import { CreateObjectiveForm } from "@/features/objectives/components/create-objective-form";
import { ObjectiveCard } from "@/features/objectives/components/objective-card";
import { getUserColonyWithObjectives } from "@/features/objectives/queries";
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

type ObjectivesPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

export default async function ObjectivesPage({ params }: ObjectivesPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  let colony;

  try {
    colony = await getUserColonyWithObjectives(session.user.id, colonyId);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return (
        <DatabaseUnavailable
          message={getDatabaseErrorMessage()}
          title="Impossible de charger les objectifs"
        />
      );
    }

    throw error;
  }

  if (!colony) {
    notFound();
  }

  const activeObjectives = colony.objectives.filter(
    (objective) =>
      objective.status === "planned" ||
      objective.status === "inProgress" ||
      objective.status === "blocked",
  );

  const blockedObjectives = colony.objectives.filter(
    (objective) => objective.status === "blocked",
  );

  const completedObjectives = colony.objectives.filter(
    (objective) => objective.status === "completed",
  );

  return (
    <div className="grid h-full min-h-0 gap-4 xl:grid-cols-[380px_1fr]">
      <section className="bg-card min-h-0 overflow-auto rounded-2xl border p-5 shadow-sm">
        <div>
          <p className="text-muted-foreground text-sm font-medium">
            {colony.name}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Objectifs</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Planifie les prochaines actions importantes de ta colonie.
          </p>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          <div className="rounded-xl border p-4">
            <p className="text-2xl font-semibold">{activeObjectives.length}</p>
            <p className="text-muted-foreground text-sm">actifs</p>
          </div>

          <div className="border-destructive/40 bg-destructive/10 rounded-xl border p-4">
            <p className="text-destructive text-2xl font-semibold">
              {blockedObjectives.length}
            </p>
            <p className="text-muted-foreground text-sm">bloqués</p>
          </div>

          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
            <p className="text-2xl font-semibold text-emerald-500">
              {completedObjectives.length}
            </p>
            <p className="text-muted-foreground text-sm">terminés</p>
          </div>
        </div>

        <div className="mt-6">
          <CreateObjectiveForm
            colonyId={colony.id}
            colonists={colony.colonists}
          />
        </div>
      </section>

      <section className="bg-card min-h-0 overflow-hidden rounded-2xl border shadow-sm">
        <div className="border-b p-4">
          <h2 className="font-semibold">Plan d’action</h2>
          <p className="text-muted-foreground text-sm">
            Les objectifs les plus prioritaires apparaissent en premier.
          </p>
        </div>

        <div className="h-full min-h-0 overflow-auto p-4">
          {colony.objectives.length > 0 ? (
            <div className="space-y-3">
              {colony.objectives.map((objective) => (
                <ObjectiveCard
                  colonyId={colony.id}
                  colonists={colony.colonists}
                  key={objective.id}
                  objective={objective}
                />
              ))}
            </div>
          ) : (
            <div className="flex h-full min-h-80 items-center justify-center rounded-xl border border-dashed p-8 text-center">
              <div>
                <h2 className="text-xl font-semibold">
                  Aucun objectif planifié
                </h2>
                <p className="text-muted-foreground mt-2 text-sm">
                  Ajoute un premier objectif pour piloter ta run.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
