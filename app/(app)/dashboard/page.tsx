import type { Route } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Archive, Map, PlusCircle, Rocket, ScrollText } from "lucide-react";

import { auth } from "@/auth";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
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
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";
import { cn } from "@/lib/utils";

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

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "ongoing"
      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
      : status === "archived"
        ? "border-muted bg-muted/50 text-muted-foreground"
        : "border-orange-500/35 bg-orange-500/10 text-orange-600 dark:text-orange-400";

  return (
    <span className={cn("rounded-full border px-2.5 py-1 text-xs font-semibold", tone)}>
      {colonyStatusLabels[status as ColonyStatusValue]}
    </span>
  );
}

function GlobalMetric({
  icon: Icon,
  label,
  value,
  helper,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  helper: string;
}) {
  return (
    <div className="rounded-2xl border bg-background/75 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
        </div>
        <span className="rounded-xl border bg-card p-2 text-muted-foreground">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{helper}</p>
    </div>
  );
}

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

  const activeColonies = colonies.filter((colony) => colony.status === "ongoing");
  const archivedColonies = colonies.filter((colony) => colony.status === "archived");
  const latestColony = colonies[0];

  return (
    <AppScreen>
      <AppScreenHeader>
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0 space-y-2">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Vue globale
            </p>
            <h1 className="text-3xl font-bold tracking-tight">Mes colonies</h1>
            <p className="max-w-3xl text-sm text-muted-foreground">
              Sélectionne une run depuis la sidebar, reprends la dernière colonie
              active ou crée une nouvelle partie à suivre.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {latestColony ? (
              <Link
                className="rounded-xl border bg-background px-4 py-2 text-center text-sm font-semibold hover:bg-accent"
                href={`/colonies/${latestColony.id}` as Route}
              >
                Reprendre la dernière run
              </Link>
            ) : null}

            <Link
              className="rounded-xl bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              href={"/colonies/new" as Route}
            >
              Nouvelle colonie
            </Link>
          </div>
        </div>
      </AppScreenHeader>

      <AppScreenBody className="space-y-4">
        <div className="grid gap-3 md:grid-cols-3">
          <GlobalMetric
            helper="Runs enregistrées dans l’application"
            icon={Map}
            label="Colonies suivies"
            value={colonies.length}
          />
          <GlobalMetric
            helper="Runs non archivées"
            icon={Rocket}
            label="Colonies actives"
            value={activeColonies.length}
          />
          <GlobalMetric
            helper="Runs terminées ou mises de côté"
            icon={Archive}
            label="Archivées"
            value={archivedColonies.length}
          />
        </div>

        <AppPanel className="flex min-h-[360px] flex-col">
          <AppPanelHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">Runs disponibles</h2>
                <p className="text-sm text-muted-foreground">
                  {colonies.length} colonie(s) suivie(s)
                </p>
              </div>
              <ScrollText className="size-5 text-muted-foreground" />
            </div>
          </AppPanelHeader>

          <AppPanelBody>
            {colonies.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {colonies.map((colony) => (
                  <Link
                    className="group flex min-h-56 flex-col rounded-3xl border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md"
                    href={`/colonies/${colony.id}` as Route}
                    key={colony.id}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-xl font-bold tracking-tight group-hover:text-primary">
                          {colony.name}
                        </h3>
                        <p className="mt-1 truncate text-sm text-muted-foreground">
                          {colony.biome ?? "Biome non renseigné"} · {" "}
                          {colony.difficulty ?? "Difficulté non renseignée"}
                        </p>
                      </div>
                      <StatusBadge status={colony.status} />
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
                      {colony.mainGoal ?? "Aucun objectif principal défini."}
                    </p>

                    <div className="mt-auto flex items-center justify-between border-t pt-4">
                      <p className="text-xs font-medium text-muted-foreground">
                        Jour {colony.currentDay ?? "?"} · Année {" "}
                        {colony.currentYear ?? "?"}
                      </p>
                      <span className="text-sm font-semibold text-primary">
                        Ouvrir →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex h-full min-h-80 items-center justify-center rounded-3xl border border-dashed p-8 text-center">
                <div className="max-w-md">
                  <PlusCircle className="mx-auto size-10 text-muted-foreground" />
                  <h2 className="mt-4 text-xl font-bold">
                    Aucune colonie pour l’instant
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Crée ta première colonie pour commencer le suivi d’une run.
                  </p>
                  <Link
                    className="mt-5 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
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
