import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import {
  AppPanel,
  AppPanelBody,
  AppPanelHeader,
  AppScreen,
  AppScreenBody,
  AppScreenHeader,
} from "@/components/layout/app-screen";
import {
  colonyStatusLabels,
  type ColonyStatusValue,
} from "@/features/colonies/constants";
import { getColonyDashboardStats } from "@/features/colonies/dashboard";
import { getUserColonyDashboard } from "@/features/colonies/dashboard-queries";
import { workTypeLabels } from "@/features/work-priorities/constants";

type ColonyPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

export default async function ColonyPage({ params }: ColonyPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  const colony = await getUserColonyDashboard(session.user.id, colonyId);

  if (!colony) {
    notFound();
  }

  const stats = getColonyDashboardStats(colony.colonists);

  return (
    <AppScreen>
      <AppScreenHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <Link
              className="text-sm text-muted-foreground underline underline-offset-4"
              href={"/dashboard" as Route}
            >
              ← Retour au dashboard
            </Link>
            <p className="text-sm font-medium text-muted-foreground">
              Dashboard colonie
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              {colony.name}
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              {colony.description ??
                "Aucune description renseignée pour cette colonie."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="w-fit rounded-full border px-3 py-1 text-sm font-medium text-muted-foreground">
              {colonyStatusLabels[colony.status as ColonyStatusValue]}
            </span>
            <Link
              className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent"
              href={`/colonies/${colony.id}/settings` as Route}
            >
              Paramètres
            </Link>
          </div>
        </div>
      </AppScreenHeader>

      <AppScreenBody className="grid gap-3 xl:grid-cols-[1fr_360px]">
        <div className="grid min-h-0 gap-3 grid-rows-[auto_1fr]">
          <section className="grid shrink-0 gap-3 md:grid-cols-4">
            <div className="rounded-xl border bg-card p-4">
              <p className="text-sm text-muted-foreground">Colons actifs</p>
              <p className="mt-1 text-3xl font-semibold">
                {stats.activeColonists}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.totalColonists} au total
              </p>
            </div>

            <div className="rounded-xl border bg-card p-4">
              <p className="text-sm text-muted-foreground">Sans rôle</p>
              <p className="mt-1 text-3xl font-semibold">
                {stats.colonistsWithoutRole.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Colons vivants à clarifier
              </p>
            </div>

            <div className="rounded-xl border bg-card p-4">
              <p className="text-sm text-muted-foreground">Incohérences</p>
              <p className="mt-1 text-3xl font-semibold text-destructive">
                {stats.warnings.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Priorités suspectes
              </p>
            </div>

            <div className="rounded-xl border bg-card p-4">
              <p className="text-sm text-muted-foreground">Suggestions</p>
              <p className="mt-1 text-3xl font-semibold text-emerald-500">
                {stats.suggestions.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Actions recommandées
              </p>
            </div>
          </section>

          <div className="grid min-h-0 gap-3 lg:grid-cols-2">
            <AppPanel className="flex flex-col">
              <AppPanelHeader>
                <h2 className="font-semibold">Alertes prioritaires</h2>
                <p className="text-sm text-muted-foreground">
                  Points à vérifier avant la prochaine session.
                </p>
              </AppPanelHeader>
              <AppPanelBody className="space-y-3">
                {stats.colonistsWithoutRole.slice(0, 4).map((colonist) => (
                  <div className="rounded-xl border p-3" key={colonist.id}>
                    <p className="font-medium">Colon sans rôle</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {colonist.name} est vivant mais n’a pas encore de rôle.
                    </p>
                  </div>
                ))}

                {stats.warnings.slice(0, 5).map((warning) => (
                  <div
                    className="rounded-xl border border-destructive/40 bg-destructive/10 p-3"
                    key={warning.id}
                  >
                    <p className="font-medium text-destructive">
                      {warning.title}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {warning.description}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {warning.colonistName} · {workTypeLabels[warning.workType]}
                    </p>
                  </div>
                ))}

                {stats.colonistsWithoutRole.length === 0 &&
                stats.warnings.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                    Aucune alerte critique pour le moment.
                  </div>
                ) : null}
              </AppPanelBody>
            </AppPanel>

            <AppPanel className="flex flex-col">
              <AppPanelHeader>
                <h2 className="font-semibold">Suggestions rapides</h2>
                <p className="text-sm text-muted-foreground">
                  Issues du moteur de priorités.
                </p>
              </AppPanelHeader>
              <AppPanelBody className="space-y-3">
                {stats.suggestions.slice(0, 6).map((suggestion) => (
                  <div className="rounded-xl border p-3" key={suggestion.id}>
                    <p className="font-medium">{suggestion.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {suggestion.description}
                    </p>
                  </div>
                ))}

                {stats.suggestions.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                    Aucune suggestion disponible pour le moment.
                  </div>
                ) : null}
              </AppPanelBody>
            </AppPanel>
          </div>
        </div>

        <div className="grid min-h-0 gap-3 grid-rows-[1fr_auto]">
          <AppPanel className="flex flex-col">
            <AppPanelHeader>
              <h2 className="font-semibold">Top compétences</h2>
              <p className="text-sm text-muted-foreground">
                Meilleurs profils selon niveau et passion.
              </p>
            </AppPanelHeader>
            <AppPanelBody className="space-y-2">
              {stats.topSkillProfiles.length > 0 ? (
                stats.topSkillProfiles.map((profile) => (
                  <div
                    className="flex items-center justify-between rounded-xl border p-3"
                    key={`${profile.colonistId}-${profile.skillName}`}
                  >
                    <div>
                      <p className="font-medium">{profile.colonistName}</p>
                      <p className="text-sm text-muted-foreground">
                        {profile.skillLabel} · niveau {profile.level}
                      </p>
                    </div>
                    <span className="rounded-full border px-2.5 py-1 text-xs">
                      Score {profile.score}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  Ajoute des compétences pour voir les meilleurs profils.
                </p>
              )}
            </AppPanelBody>
          </AppPanel>

          <section className="grid shrink-0 grid-cols-2 gap-3">
            <Link
              className="rounded-xl border bg-card p-4 text-sm hover:bg-accent"
              href={`/colonies/${colony.id}/colonists` as Route}
            >
              <span className="font-semibold">Colons</span>
              <span className="mt-1 block text-muted-foreground">
                Fiches et compétences
              </span>
            </Link>
            <Link
              className="rounded-xl border bg-card p-4 text-sm hover:bg-accent"
              href={`/colonies/${colony.id}/work-priorities` as Route}
            >
              <span className="font-semibold">Priorités</span>
              <span className="mt-1 block text-muted-foreground">
                Tableau de travail
              </span>
            </Link>
            <Link
              className="rounded-xl border bg-card p-4 text-sm hover:bg-accent"
              href={`/colonies/${colony.id}/resources` as Route}
            >
              <span className="font-semibold">Ressources</span>
              <span className="mt-1 block text-muted-foreground">
                Stocks critiques
              </span>
            </Link>
            <Link
              className="rounded-xl border bg-card p-4 text-sm hover:bg-accent"
              href={`/colonies/${colony.id}/settings` as Route}
            >
              <span className="font-semibold">Paramètres</span>
              <span className="mt-1 block text-muted-foreground">
                Infos générales
              </span>
            </Link>
          </section>
        </div>
      </AppScreenBody>
    </AppScreen>
  );
}
