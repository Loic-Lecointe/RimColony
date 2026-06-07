import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  Boxes,
  CalendarDays,
  ClipboardList,
  FlaskConical,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";

import { auth } from "@/auth";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
import { getColonyDashboardStats } from "@/features/colonies/dashboard";
import { getUserColonyDashboard } from "@/features/colonies/dashboard-queries";
import {
  colonyEventSeverityLabels,
  colonyEventTypeLabels,
  getColonyEventSeverityClassName,
  type ColonyEventSeverityValue,
  type ColonyEventTypeValue,
} from "@/features/events/constants";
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
import { cn } from "@/lib/utils";

type ColonyPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
  }).format(date);
}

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

function MetricCard({
  icon: Icon,
  label,
  value,
  helper,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  helper: string;
  tone?: "default" | "danger" | "warning" | "success";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-background/70 p-4 shadow-sm",
        tone === "danger" && "border-destructive/30 bg-destructive/10",
        tone === "warning" && "border-orange-500/30 bg-orange-500/10",
        tone === "success" && "border-emerald-500/30 bg-emerald-500/10",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p
            className={cn(
              "mt-2 text-3xl font-bold tracking-tight",
              tone === "danger" && "text-destructive",
              tone === "warning" && "text-orange-500",
              tone === "success" && "text-emerald-500",
            )}
          >
            {value}
          </p>
        </div>

        <span className="rounded-xl border bg-card p-2 text-muted-foreground">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{helper}</p>
    </div>
  );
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
    events: colony.events,
  });

  const immediateAlertCount =
    stats.criticalResources.length +
    stats.criticalEvents.length +
    stats.colonistsWithoutRole.length +
    stats.warnings.length;

  return (
    <div className="app-scrollbar h-full min-h-0 overflow-auto xl:overflow-hidden">
      <div className="grid min-h-full gap-4 xl:h-full xl:min-h-0 xl:grid-cols-[minmax(0,1fr)_390px] xl:overflow-hidden">
        <section className="space-y-4 xl:min-h-0 xl:overflow-auto xl:pr-1">
          <div className="rounded-3xl border bg-gradient-to-br from-card to-muted/40 p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Synthèse opérationnelle
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight">
                  {immediateAlertCount > 0
                    ? `${immediateAlertCount} point(s) à surveiller`
                    : "Colonie stable pour le moment"}
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                  Priorise les alertes critiques, vérifie les stocks sensibles et
                  garde un œil sur les événements récents avant de reprendre ta
                  run.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
                <Link
                  className="rounded-xl border bg-background px-3 py-2 text-center text-sm font-semibold hover:bg-accent"
                  href={`/colonies/${colony.id}/timeline` as Route}
                >
                  Ajouter un événement
                </Link>
                <Link
                  className="rounded-xl bg-primary px-3 py-2 text-center text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  href={`/colonies/${colony.id}/work-priorities` as Route}
                >
                  Ajuster les priorités
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-5">
            <MetricCard
              helper={`${stats.totalColonists} colon(s) au total`}
              icon={Users}
              label="Colons actifs"
              value={stats.activeColonists}
            />
            <MetricCard
              helper={`${stats.warningResources.length} stock(s) en attention`}
              icon={Boxes}
              label="Stocks critiques"
              tone={stats.criticalResources.length > 0 ? "danger" : "success"}
              value={stats.criticalResources.length}
            />
            <MetricCard
              helper={`${stats.completedResearchItems.length} terminée(s)`}
              icon={FlaskConical}
              label="Recherches actives"
              value={stats.activeResearchItems.length}
            />
            <MetricCard
              helper={`${stats.dangerEvents.length} événement(s) danger`}
              icon={CalendarDays}
              label="Événements critiques"
              tone={stats.criticalEvents.length > 0 ? "danger" : "default"}
              value={stats.criticalEvents.length}
            />
            <MetricCard
              helper={`${stats.suggestions.length} suggestion(s)`}
              icon={ShieldAlert}
              label="Priorités suspectes"
              tone={stats.warnings.length > 0 ? "warning" : "success"}
              value={stats.warnings.length}
            />
          </div>

          <div className="grid gap-4 2xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
            <section className="rounded-3xl border bg-card shadow-sm">
              <div className="flex items-start justify-between gap-3 border-b p-4">
                <div>
                  <h2 className="text-lg font-bold">Priorités immédiates</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Les éléments les plus importants à traiter en premier.
                  </p>
                </div>
                <span className="rounded-full border bg-background px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  {immediateAlertCount}
                </span>
              </div>

              <div className="space-y-3 p-4">
                {stats.criticalResources.slice(0, 3).map((resource) => (
                  <div
                    className="rounded-2xl border border-destructive/35 bg-destructive/10 p-4"
                    key={resource.id}
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
                      <div className="min-w-0">
                        <p className="font-semibold text-destructive">
                          Stock critique : {resource.name}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Quantité {resource.quantity}
                          {resource.unit ? ` ${resource.unit}` : ""}, seuil {" "}
                          {resource.criticalThreshold}.
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {stats.criticalEvents.slice(0, 3).map((event) => (
                  <div
                    className="rounded-2xl border border-destructive/35 bg-destructive/10 p-4"
                    key={event.id}
                  >
                    <div className="flex items-start gap-3">
                      <CalendarDays className="mt-0.5 size-5 shrink-0 text-destructive" />
                      <div className="min-w-0">
                        <p className="font-semibold text-destructive">
                          Événement critique : {event.title}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {
                            colonyEventTypeLabels[
                              event.type as ColonyEventTypeValue
                            ]
                          }{" "}
                          · {formatDate(event.eventDate)}
                        </p>
                        {event.relatedColonist ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Colon lié : {event.relatedColonist.name}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}

                {stats.warnings.slice(0, 3).map((warning) => (
                  <div
                    className="rounded-2xl border border-orange-500/35 bg-orange-500/10 p-4"
                    key={warning.id}
                  >
                    <div className="flex items-start gap-3">
                      <ClipboardList className="mt-0.5 size-5 shrink-0 text-orange-500" />
                      <div className="min-w-0">
                        <p className="font-semibold text-orange-500">
                          {warning.title}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {warning.description}
                        </p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {warning.colonistName} · {" "}
                          {workTypeLabels[warning.workType]}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {stats.colonistsWithoutRole.slice(0, 2).map((colonist) => (
                  <div className="rounded-2xl border p-4" key={colonist.id}>
                    <div className="flex items-start gap-3">
                      <Users className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="font-semibold">Colon sans rôle</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {colonist.name} est vivant mais n’a pas encore de rôle
                          principal.
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {immediateAlertCount === 0 ? (
                  <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Aucune alerte critique pour le moment.
                  </div>
                ) : null}
              </div>
            </section>

            <section className="rounded-3xl border bg-card shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b p-4">
                <div>
                  <h2 className="text-lg font-bold">Derniers événements</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Historique récent de la colonie.
                  </p>
                </div>
                <Link
                  className="rounded-xl border bg-background px-3 py-2 text-sm font-semibold hover:bg-accent"
                  href={`/colonies/${colony.id}/timeline` as Route}
                >
                  Voir tout
                </Link>
              </div>

              <div className="space-y-3 p-4">
                {stats.recentEvents.length > 0 ? (
                  stats.recentEvents.slice(0, 5).map((event) => {
                    const severity = event.severity as ColonyEventSeverityValue;

                    return (
                      <div className="rounded-2xl border p-4" key={event.id}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-semibold">
                              {event.title}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {
                                colonyEventTypeLabels[
                                  event.type as ColonyEventTypeValue
                                ]
                              }{" "}
                              · {formatDate(event.eventDate)}
                            </p>
                          </div>

                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-1 text-xs font-semibold",
                              getColonyEventSeverityClassName(severity),
                            )}
                          >
                            {colonyEventSeverityLabels[severity]}
                          </span>
                        </div>

                        {event.relatedColonist ? (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Colon lié : {event.relatedColonist.name}
                          </p>
                        ) : null}
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Aucun événement enregistré.
                  </div>
                )}
              </div>
            </section>
          </div>

          <section className="rounded-3xl border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b p-4">
              <div>
                <h2 className="text-lg font-bold">Suggestions rapides</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Recommandations issues du moteur de priorités.
                </p>
              </div>
              <Sparkles className="size-5 text-muted-foreground" />
            </div>

            <div className="grid gap-3 p-4 md:grid-cols-2">
              {stats.suggestions.slice(0, 4).map((suggestion) => (
                <div className="rounded-2xl border p-4" key={suggestion.id}>
                  <p className="font-semibold">{suggestion.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {suggestion.description}
                  </p>
                </div>
              ))}

              {stats.suggestions.length === 0 ? (
                <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground md:col-span-2">
                  Aucune suggestion disponible pour le moment.
                </div>
              ) : null}
            </div>
          </section>
        </section>

        <aside className="space-y-4 xl:min-h-0 xl:overflow-auto xl:pr-1">
          <section className="rounded-3xl border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b p-4">
              <div>
                <h2 className="font-bold">Stocks</h2>
                <p className="text-sm text-muted-foreground">
                  Ressources suivies.
                </p>
              </div>
              <Link
                className="text-sm font-semibold underline underline-offset-4"
                href={`/colonies/${colony.id}/resources` as Route}
              >
                Gérer
              </Link>
            </div>

            <div className="space-y-3 p-4">
              {stats.resourcesWithStatus.length > 0 ? (
                stats.resourcesWithStatus.slice(0, 5).map((resource) => (
                  <div className="rounded-2xl border p-3" key={resource.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {resource.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {
                            resourceCategoryLabels[
                              resource.category as ResourceCategoryValue
                            ]
                          }
                        </p>
                      </div>

                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-xs font-semibold",
                          getResourceStatusClassName(resource.status),
                        )}
                      >
                        {resourceStatusLabels[resource.status]}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-muted-foreground">
                      {resource.quantity}
                      {resource.unit ? ` ${resource.unit}` : ""} · seuil {" "}
                      {resource.criticalThreshold}
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
                  Aucune ressource suivie.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b p-4">
              <div>
                <h2 className="font-bold">Recherches</h2>
                <p className="text-sm text-muted-foreground">
                  Technologies actives.
                </p>
              </div>
              <Link
                className="text-sm font-semibold underline underline-offset-4"
                href={`/colonies/${colony.id}/research` as Route}
              >
                Gérer
              </Link>
            </div>

            <div className="space-y-3 p-4">
              {stats.activeResearchItems.length > 0 ? (
                stats.activeResearchItems.slice(0, 5).map((item) => {
                  const status = item.status as ResearchStatusValue;

                  return (
                    <div className="rounded-2xl border p-3" key={item.id}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{item.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {
                              researchCategoryLabels[
                                item.category as ResearchCategoryValue
                              ]
                            }
                          </p>
                        </div>

                        <span
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-xs font-semibold",
                            getResearchStatusClassName(status),
                          )}
                        >
                          {researchStatusLabels[status]}
                        </span>
                      </div>

                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>
                            {item.assignedColonist?.name ?? "Non assignée"}
                          </span>
                          <span>{item.progress}%</span>
                        </div>

                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
                  Aucune recherche active.
                </div>
              )}
            </div>
          </section>

          <section className="rounded-3xl border bg-card shadow-sm">
            <div className="border-b p-4">
              <h2 className="font-bold">Top compétences</h2>
              <p className="text-sm text-muted-foreground">
                Profils les plus solides.
              </p>
            </div>

            <div className="space-y-3 p-4">
              {stats.topSkillProfiles.length > 0 ? (
                stats.topSkillProfiles.slice(0, 5).map((profile) => (
                  <div
                    className="flex items-center justify-between gap-3 rounded-2xl border p-3"
                    key={`${profile.colonistId}-${profile.skillName}`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {profile.colonistName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {profile.skillLabel} · niveau {profile.level}
                      </p>
                    </div>
                    <span className="rounded-full border px-2.5 py-1 text-xs font-semibold">
                      {profile.score}
                    </span>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
                  Aucune compétence renseignée.
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
