import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
import {
  colonyStatusLabels,
  type ColonyStatusValue,
} from "@/features/colonies/constants";
import { getColonyDashboardStats } from "@/features/colonies/dashboard";
import { getUserColonyDashboard } from "@/features/colonies/dashboard-queries";
import {
  resourceCategoryLabels,
  resourceStatusLabels,
  type ResourceCategoryValue,
} from "@/features/resources/constants";
import {
  researchCategoryLabels,
  researchStatusLabels,
  type ResearchCategoryValue,
  type ResearchStatusValue,
} from "@/features/research/constants";
import { workTypeLabels } from "@/features/work-priorities/constants";
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

type ColonyPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

function getResourceStatusClassName(status: "ok" | "warning" | "critical") {
  switch (status) {
    case "critical":
      return "border-destructive/40 bg-destructive/10 text-destructive";
    case "warning":
      return "border-orange-500/40 bg-orange-500/10 text-orange-500";
    case "ok":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-500";
  }
}

function getResearchStatusClassName(status: ResearchStatusValue) {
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

export default async function ColonyPage({ params }: ColonyPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  let colony;

  try {
    colony = await getUserColonyDashboard(session.user.id, colonyId);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return (
        <DatabaseUnavailable
          message={getDatabaseErrorMessage()}
          title="Impossible de charger la colonie"
        />
      );
    }

    throw error;
  }

  if (!colony) {
    notFound();
  }

  const stats = getColonyDashboardStats({
    colonists: colony.colonists,
    resources: colony.resources,
    researchItems: colony.researchItems,
  });

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 border-b pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <Link
              className="text-muted-foreground text-sm underline underline-offset-4"
              href={"/dashboard" as Route}
            >
              ← Retour au dashboard
            </Link>

            <div>
              <p className="text-muted-foreground text-sm font-medium">
                Dashboard colonie
              </p>
              <h1 className="text-3xl font-semibold tracking-tight">
                {colony.name}
              </h1>
              <p className="text-muted-foreground mt-1 max-w-2xl text-sm">
                {colony.description ??
                  "Aucune description renseignée pour cette colonie."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-muted-foreground w-fit rounded-full border px-3 py-1 text-sm font-medium">
              {colonyStatusLabels[colony.status as ColonyStatusValue]}
            </span>

            <Link
              className="hover:bg-accent rounded-md border px-3 py-2 text-sm font-medium"
              href={`/colonies/${colony.id}/settings` as Route}
            >
              Paramètres
            </Link>
          </div>
        </div>
      </header>

      <nav className="shrink-0 border-b py-3">
        <div className="flex flex-wrap gap-2">
          <Link
            className="hover:bg-accent rounded-md border px-3 py-2 text-sm font-medium"
            href={`/colonies/${colony.id}/colonists` as Route}
          >
            Colons
          </Link>

          <Link
            className="hover:bg-accent rounded-md border px-3 py-2 text-sm font-medium"
            href={`/colonies/${colony.id}/work-priorities` as Route}
          >
            Priorités
          </Link>

          <Link
            className="hover:bg-accent rounded-md border px-3 py-2 text-sm font-medium"
            href={`/colonies/${colony.id}/resources` as Route}
          >
            Ressources
          </Link>

          <Link
            className="hover:bg-accent rounded-md border px-3 py-2 text-sm font-medium"
            href={`/colonies/${colony.id}/research` as Route}
          >
            Recherches
          </Link>

          <Link
            className="hover:bg-accent rounded-md border px-3 py-2 text-sm font-medium"
            href={`/colonies/${colony.id}/settings` as Route}
          >
            Paramètres
          </Link>
        </div>
      </nav>

      <main className="min-h-0 flex-1 overflow-hidden pt-4">
        <div className="grid h-full min-h-0 gap-4 xl:grid-cols-[1.3fr_0.7fr]">
          <section className="bg-card min-h-0 overflow-hidden rounded-2xl border shadow-sm">
            <div className="border-b p-4">
              <h2 className="font-semibold">Vue opérationnelle</h2>
              <p className="text-muted-foreground text-sm">
                Indicateurs principaux, alertes et suggestions.
              </p>
            </div>

            <div className="h-full min-h-0 overflow-auto p-4">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border p-4">
                  <p className="text-muted-foreground text-sm">Colons actifs</p>
                  <p className="mt-2 text-3xl font-semibold">
                    {stats.activeColonists}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {stats.totalColonists} au total
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="text-muted-foreground text-sm">
                    Ressources critiques
                  </p>
                  <p className="text-destructive mt-2 text-3xl font-semibold">
                    {stats.criticalResources.length}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {stats.warningResources.length} en attention
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="text-muted-foreground text-sm">
                    Recherches actives
                  </p>
                  <p className="mt-2 text-3xl font-semibold">
                    {stats.activeResearchItems.length}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {stats.completedResearchItems.length} terminée(s)
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="text-muted-foreground text-sm">Incohérences</p>
                  <p className="text-destructive mt-2 text-3xl font-semibold">
                    {stats.warnings.length}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {stats.suggestions.length} suggestion(s)
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 xl:grid-cols-2">
                <section className="rounded-xl border p-4">
                  <div className="space-y-1">
                    <h2 className="font-semibold">Alertes prioritaires</h2>
                    <p className="text-muted-foreground text-sm">
                      Points à vérifier avant la prochaine session.
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    {stats.criticalResources.slice(0, 4).map((resource) => (
                      <div
                        className="border-destructive/40 bg-destructive/10 rounded-xl border p-3"
                        key={resource.id}
                      >
                        <p className="text-destructive font-medium">
                          Stock critique : {resource.name}
                        </p>
                        <p className="text-muted-foreground mt-1 text-sm">
                          Quantité {resource.quantity}
                          {resource.unit ? ` ${resource.unit}` : ""}, seuil{" "}
                          {resource.criticalThreshold}.
                        </p>
                      </div>
                    ))}

                    {stats.colonistsWithoutRole.slice(0, 3).map((colonist) => (
                      <div className="rounded-xl border p-3" key={colonist.id}>
                        <p className="font-medium">Colon sans rôle</p>
                        <p className="text-muted-foreground mt-1 text-sm">
                          {colonist.name} est vivant mais n’a pas encore de rôle
                          principal.
                        </p>
                      </div>
                    ))}

                    {stats.warnings.slice(0, 3).map((warning) => (
                      <div
                        className="border-destructive/40 bg-destructive/10 rounded-xl border p-3"
                        key={warning.id}
                      >
                        <p className="text-destructive font-medium">
                          {warning.title}
                        </p>
                        <p className="text-muted-foreground mt-1 text-sm">
                          {warning.description}
                        </p>
                        <p className="text-muted-foreground mt-2 text-xs">
                          {warning.colonistName} ·{" "}
                          {workTypeLabels[warning.workType]}
                        </p>
                      </div>
                    ))}

                    {stats.criticalResources.length === 0 &&
                    stats.colonistsWithoutRole.length === 0 &&
                    stats.warnings.length === 0 ? (
                      <div className="text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
                        Aucune alerte critique pour le moment.
                      </div>
                    ) : null}
                  </div>
                </section>

                <section className="rounded-xl border p-4">
                  <div className="space-y-1">
                    <h2 className="font-semibold">Top compétences</h2>
                    <p className="text-muted-foreground text-sm">
                      Meilleurs profils selon niveau et passion.
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    {stats.topSkillProfiles.length > 0 ? (
                      stats.topSkillProfiles.map((profile) => (
                        <div
                          className="flex items-center justify-between rounded-xl border p-3"
                          key={`${profile.colonistId}-${profile.skillName}`}
                        >
                          <div>
                            <p className="font-medium">
                              {profile.colonistName}
                            </p>
                            <p className="text-muted-foreground text-sm">
                              {profile.skillLabel} · niveau {profile.level}
                            </p>
                          </div>

                          <span className="rounded-full border px-2.5 py-1 text-xs">
                            Score {profile.score}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        Ajoute des compétences pour voir les meilleurs profils.
                      </p>
                    )}
                  </div>
                </section>
              </div>

              <section className="mt-4 rounded-xl border p-4">
                <div className="space-y-1">
                  <h2 className="font-semibold">Suggestions rapides</h2>
                  <p className="text-muted-foreground text-sm">
                    Recommandations issues du moteur de priorités.
                  </p>
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {stats.suggestions.slice(0, 4).map((suggestion) => (
                    <div className="rounded-xl border p-3" key={suggestion.id}>
                      <p className="font-medium">{suggestion.title}</p>
                      <p className="text-muted-foreground mt-1 text-sm">
                        {suggestion.description}
                      </p>
                    </div>
                  ))}

                  {stats.suggestions.length === 0 ? (
                    <div className="text-muted-foreground rounded-xl border border-dashed p-4 text-sm md:col-span-2">
                      Aucune suggestion disponible pour le moment.
                    </div>
                  ) : null}
                </div>
              </section>
            </div>
          </section>

          <aside className="grid min-h-0 gap-4 overflow-hidden">
            <section className="bg-card min-h-0 overflow-hidden rounded-2xl border shadow-sm">
              <div className="border-b p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">Ressources</h2>
                    <p className="text-muted-foreground text-sm">
                      Stocks à surveiller.
                    </p>
                  </div>

                  <Link
                    className="text-sm font-medium underline underline-offset-4"
                    href={`/colonies/${colony.id}/resources` as Route}
                  >
                    Ouvrir
                  </Link>
                </div>
              </div>

              <div className="max-h-72 overflow-auto p-4">
                {stats.resourcesWithStatus.length > 0 ? (
                  <div className="space-y-3">
                    {stats.resourcesWithStatus.slice(0, 6).map((resource) => (
                      <div className="rounded-xl border p-3" key={resource.id}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium">{resource.name}</p>
                            <p className="text-muted-foreground text-xs">
                              {
                                resourceCategoryLabels[
                                  resource.category as ResourceCategoryValue
                                ]
                              }
                            </p>
                          </div>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getResourceStatusClassName(
                              resource.status,
                            )}`}
                          >
                            {resourceStatusLabels[resource.status]}
                          </span>
                        </div>

                        <p className="text-muted-foreground mt-2 text-sm">
                          {resource.quantity}
                          {resource.unit ? ` ${resource.unit}` : ""} · seuil{" "}
                          {resource.criticalThreshold}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
                    Aucune ressource suivie.
                  </div>
                )}
              </div>
            </section>

            <section className="bg-card min-h-0 overflow-hidden rounded-2xl border shadow-sm">
              <div className="border-b p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">Recherches</h2>
                    <p className="text-muted-foreground text-sm">
                      Technologies à planifier.
                    </p>
                  </div>

                  <Link
                    className="text-sm font-medium underline underline-offset-4"
                    href={`/colonies/${colony.id}/research` as Route}
                  >
                    Ouvrir
                  </Link>
                </div>
              </div>

              <div className="max-h-72 overflow-auto p-4">
                {stats.activeResearchItems.length > 0 ? (
                  <div className="space-y-3">
                    {stats.activeResearchItems.slice(0, 6).map((item) => {
                      const status = item.status as ResearchStatusValue;

                      return (
                        <div className="rounded-xl border p-3" key={item.id}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-medium">{item.name}</p>
                              <p className="text-muted-foreground text-xs">
                                {
                                  researchCategoryLabels[
                                    item.category as ResearchCategoryValue
                                  ]
                                }
                              </p>
                            </div>

                            <span
                              className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getResearchStatusClassName(
                                status,
                              )}`}
                            >
                              {researchStatusLabels[status]}
                            </span>
                          </div>

                          <div className="mt-3">
                            <div className="text-muted-foreground flex items-center justify-between text-xs">
                              <span>
                                {item.assignedColonist?.name ?? "Non assignée"}
                              </span>
                              <span>{item.progress}%</span>
                            </div>

                            <div className="bg-muted mt-2 h-2 overflow-hidden rounded-full">
                              <div
                                className="bg-primary h-full"
                                style={{ width: `${item.progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
                    Aucune recherche active.
                  </div>
                )}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
