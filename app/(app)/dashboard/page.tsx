import type { Route } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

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
import { getUserColonies } from "@/features/colonies/queries";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

type DashboardColony = {
  id: string;
  name: string;
  biome: string | null;
  difficulty: string | null;
  status: string;
  mainGoal: string | null;
  currentDay: number | null;
  currentYear: number | null;
};


export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  let colonies: DashboardColony[];

  try {
    colonies = await getUserColonies(session.user.id);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return (
        <DatabaseUnavailable
          message={getDatabaseErrorMessage()}
          title="Impossible de charger le dashboard"
        />
      );
    }

    throw error;
  }

  return (
    <AppScreen>
      <AppScreenHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="text-muted-foreground text-sm font-medium">
              Tableau de bord
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Mes colonies
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm">
              Retrouve tes runs, suis leur progression et prépare les prochaines
              décisions.
            </p>
          </div>

          <Link
            className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
            href={"/colonies/new" as Route}
          >
            Nouvelle colonie
          </Link>
        </div>
      </AppScreenHeader>

      <AppScreenBody>
        <AppPanel className="flex h-full flex-col">
          <AppPanelHeader>
            <h2 className="font-semibold">Colonies</h2>
            <p className="text-muted-foreground text-sm">
              {colonies.length} colonie(s) suivie(s)
            </p>
          </AppPanelHeader>
          <AppPanelBody>
            {colonies.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {colonies.map((colony) => (
                  <article
                    className="space-y-3 rounded-xl border p-4"
                    key={colony.id}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <h3 className="truncate text-lg font-semibold">
                          {colony.name}
                        </h3>
                        <p className="text-muted-foreground truncate text-sm">
                          {colony.biome ?? "Biome non renseigné"} ·{" "}
                          {colony.difficulty ?? "Difficulté non renseignée"}
                        </p>
                      </div>

                      <span className="text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-medium">
                        {colonyStatusLabels[colony.status as ColonyStatusValue]}
                      </span>
                    </div>

                    <p className="text-muted-foreground line-clamp-2 min-h-10 text-sm">
                      {colony.mainGoal ?? "Aucun objectif principal défini."}
                    </p>

                    <div className="flex items-center justify-between gap-3 pt-1">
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
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed p-8 text-center">
                <div>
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
              </div>
            )}
          </AppPanelBody>
        </AppPanel>
      </AppScreenBody>
    </AppScreen>
  );
}
