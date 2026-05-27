import type { Route } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { getUserColonies } from "@/features/colonies/queries";

const statusLabels = {
  ongoing: "En cours",
  completed: "Terminée",
  abandoned: "Abandonnée",
  lost: "Perdue",
  archived: "Archivée",
};

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const colonies = await getUserColonies(session.user.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-muted-foreground text-sm font-medium">
            Tableau de bord
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Mes colonies
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Retrouve tes runs, suis leur progression et prépare les prochaines
            étapes de développement.
          </p>
        </div>

        <Link
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
          href={"/colonies/new" as Route}
        >
          Nouvelle colonie
        </Link>
      </div>

      {colonies.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {colonies.map((colony) => (
            <article
              className="bg-card space-y-4 rounded-2xl border p-5 shadow-sm"
              key={colony.id}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold">{colony.name}</h2>
                  <p className="text-muted-foreground text-sm">
                    {colony.biome ?? "Biome non renseigné"} ·{" "}
                    {colony.difficulty ?? "Difficulté non renseignée"}
                  </p>
                </div>

                <span className="text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-medium">
                  {statusLabels[colony.status]}
                </span>
              </div>

              {colony.mainGoal ? (
                <p className="text-muted-foreground line-clamp-2 text-sm">
                  {colony.mainGoal}
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Aucun objectif principal défini.
                </p>
              )}

              <div className="flex items-center justify-between gap-4 pt-2">
                <p className="text-muted-foreground text-xs">
                  Jour {colony.currentDay ?? "?"} · Année{" "}
                  {colony.currentYear ?? "?"}
                </p>

                <Link
                  className="text-sm font-medium underline underline-offset-4"
                  href={`/colonies/${colony.id}` as Route}
                >
                  Ouvrir
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <h2 className="text-xl font-semibold">
            Aucune colonie pour l’instant
          </h2>
          <p className="text-muted-foreground mt-2">
            Crée ta première colonie pour commencer le suivi d’une run.
          </p>
          <Link
            className="bg-primary text-primary-foreground mt-5 inline-flex rounded-md px-4 py-2 text-sm font-medium"
            href={"/colonies/new" as Route}
          >
            Créer une colonie
          </Link>
        </div>
      )}
    </div>
  );
}
