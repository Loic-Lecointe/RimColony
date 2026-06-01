import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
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
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <Link
            className="text-muted-foreground text-sm underline underline-offset-4"
            href={"/dashboard" as Route}
          >
            ← Retour au dashboard
          </Link>

          <div className="space-y-2">
            <p className="text-muted-foreground text-sm font-medium">
              Dashboard colonie
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">
              {colony.name}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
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

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Colons actifs</p>
          <p className="mt-2 text-3xl font-semibold">{stats.activeColonists}</p>
          <p className="text-muted-foreground mt-1 text-xs">
            {stats.totalColonists} au total
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Sans rôle</p>
          <p className="mt-2 text-3xl font-semibold">
            {stats.colonistsWithoutRole.length}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Colons vivants à clarifier
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Incohérences</p>
          <p className="text-destructive mt-2 text-3xl font-semibold">
            {stats.warnings.length}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Priorités suspectes
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Suggestions</p>
          <p className="mt-2 text-3xl font-semibold text-emerald-500">
            {stats.suggestions.length}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Actions recommandées
          </p>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">Alertes prioritaires</h2>
            <p className="text-muted-foreground text-sm">
              Les alertes indiquent ce qui mérite ton attention avant la
              prochaine session.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {stats.colonistsWithoutRole.slice(0, 3).map((colonist) => (
              <div className="rounded-xl border p-4" key={colonist.id}>
                <p className="font-medium">Colon sans rôle</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {colonist.name} est vivant mais n’a pas encore de rôle
                  principal.
                </p>
              </div>
            ))}

            {stats.warnings.slice(0, 4).map((warning) => (
              <div
                className="border-destructive/40 bg-destructive/10 rounded-xl border p-4"
                key={warning.id}
              >
                <p className="text-destructive font-medium">{warning.title}</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {warning.description}
                </p>
                <p className="text-muted-foreground mt-2 text-xs">
                  {warning.colonistName} · {workTypeLabels[warning.workType]}
                </p>
              </div>
            ))}

            {stats.colonistsWithoutRole.length === 0 &&
            stats.warnings.length === 0 ? (
              <div className="text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
                Aucune alerte critique pour le moment.
              </div>
            ) : null}
          </div>
        </div>

        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">Top compétences</h2>
            <p className="text-muted-foreground text-sm">
              Les meilleurs profils selon niveau et passion.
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
                    <p className="font-medium">{profile.colonistName}</p>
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
        </div>
      </section>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Suggestions rapides</h2>
          <p className="text-muted-foreground text-sm">
            Ces recommandations sont issues du moteur de priorités.
          </p>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {stats.suggestions.slice(0, 4).map((suggestion) => (
            <div className="rounded-xl border p-4" key={suggestion.id}>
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

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Link
          className="bg-card hover:bg-accent rounded-2xl border p-5 shadow-sm transition-colors"
          href={`/colonies/${colony.id}/colonists` as Route}
        >
          <h2 className="font-semibold">Colons</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Ajouter et consulter les personnages.
          </p>
        </Link>

        <Link
          className="bg-card hover:bg-accent rounded-2xl border p-5 shadow-sm transition-colors"
          href={`/colonies/${colony.id}/work-priorities` as Route}
        >
          <h2 className="font-semibold">Priorités</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Organiser les tâches de travail.
          </p>
        </Link>

        <Link
          className="bg-card hover:bg-accent rounded-2xl border p-5 shadow-sm transition-colors"
          href={`/colonies/${colony.id}/resources` as Route}
        >
          <h2 className="font-semibold">Ressources</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Suivre les stocks critiques.
          </p>
        </Link>

        <Link
          className="bg-card hover:bg-accent rounded-2xl border p-5 shadow-sm transition-colors"
          href={`/colonies/${colony.id}/settings` as Route}
        >
          <h2 className="font-semibold">Paramètres</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Modifier les informations générales.
          </p>
        </Link>
      </section>
    </div>
  );
}
