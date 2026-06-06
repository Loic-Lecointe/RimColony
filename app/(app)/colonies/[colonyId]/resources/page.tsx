import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
import { CreateResourceForm } from "@/features/resources/components/create-resource-form";
import {
  getResourceStatus,
  resourceCategoryLabels,
  resourceStatusLabels,
  type ResourceCategoryValue,
} from "@/features/resources/constants";
import { getUserColonyWithResources } from "@/features/resources/queries";
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

type ResourceForPage = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  criticalThreshold: number;
  unit: string | null;
  notes: string | null;
};

type ColonyWithResourcesForPage = {
  id: string;
  name: string;
  resources: ResourceForPage[];
};


type ResourcesPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

function getStatusClassName(status: ReturnType<typeof getResourceStatus>) {
  switch (status) {
    case "critical":
      return "border-destructive/40 bg-destructive/10 text-destructive";
    case "warning":
      return "border-orange-500/40 bg-orange-500/10 text-orange-500";
    case "ok":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-500";
  }
}

export default async function ResourcesPage({ params }: ResourcesPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  let colony: ColonyWithResourcesForPage | null;

  try {
    colony = await getUserColonyWithResources(session.user.id, colonyId);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return (
        <DatabaseUnavailable
          message={getDatabaseErrorMessage()}
          title="Impossible de charger les ressources"
        />
      );
    }

    throw error;
  }

  if (!colony) {
    notFound();
  }

  const criticalResources = colony.resources.filter(
    (resource) =>
      getResourceStatus({
        quantity: resource.quantity,
        criticalThreshold: resource.criticalThreshold,
      }) === "critical",
  );

  return (
    <div className="grid h-full min-h-0 gap-4 xl:grid-cols-[360px_1fr]">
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
              Ressources
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">
              Suis les stocks importants et les seuils critiques.
            </p>
          </div>
        </div>

        <div className="border-destructive/30 bg-destructive/10 mt-5 rounded-2xl border bg-background/60 p-4">
          <p className="text-destructive text-2xl font-semibold">
            {criticalResources.length}
          </p>
          <p className="text-muted-foreground text-sm">
            ressource(s) critique(s)
          </p>
        </div>

        <div className="mt-6">
          <CreateResourceForm colonyId={colony.id} />
        </div>
      </section>

      <section className="bg-card min-h-0 overflow-hidden rounded-2xl border shadow-sm">
        <div className="border-b p-4">
          <h2 className="font-semibold">Stocks suivis</h2>
          <p className="text-muted-foreground text-sm">
            Les ressources passent en critique quand la quantité atteint le
            seuil.
          </p>
        </div>

        <div className="h-full min-h-0 app-scrollbar overflow-auto p-4">
          {colony.resources.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {colony.resources.map((resource) => {
                const status = getResourceStatus({
                  quantity: resource.quantity,
                  criticalThreshold: resource.criticalThreshold,
                });

                return (
                  <article
                    className="space-y-3 rounded-2xl border bg-background/60 p-4"
                    key={resource.id}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{resource.name}</h3>
                        <p className="text-muted-foreground text-sm">
                          {
                            resourceCategoryLabels[
                              resource.category as ResourceCategoryValue
                            ]
                          }
                        </p>
                      </div>

                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClassName(
                          status,
                        )}`}
                      >
                        {resourceStatusLabels[status]}
                      </span>
                    </div>

                    <div>
                      <p className="text-3xl font-semibold">
                        {resource.quantity}
                        {resource.unit ? (
                          <span className="text-muted-foreground ml-1 text-sm font-normal">
                            {resource.unit}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Seuil critique : {resource.criticalThreshold}
                      </p>
                    </div>

                    {resource.notes ? (
                      <p className="text-muted-foreground text-sm">
                        {resource.notes}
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
                  Aucune ressource suivie
                </h2>
                <p className="text-muted-foreground mt-2 text-sm">
                  Ajoute une ressource critique pour commencer le suivi.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
