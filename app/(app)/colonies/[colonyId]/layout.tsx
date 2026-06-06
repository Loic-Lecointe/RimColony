import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
import { ColonyNavigation } from "@/components/layout/colony-navigation";
import {
  colonyStatusLabels,
  type ColonyStatusValue,
} from "@/features/colonies/constants";
import { getUserColonyShell } from "@/features/colonies/queries";
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

export default async function ColonyLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{
    colonyId: string;
  }>;
}>) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  let colony;

  try {
    colony = await getUserColonyShell(session.user.id, colonyId);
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

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[1.75rem] border bg-card/90 shadow-sm ring-1 ring-black/5 dark:ring-white/5">
      <header className="shrink-0 border-b bg-muted/30 px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <Link
              className="text-sm text-muted-foreground underline underline-offset-4"
              href={"/dashboard" as Route}
            >
              Toutes les colonies
            </Link>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="truncate text-2xl font-bold tracking-tight lg:text-3xl">
                {colony.name}
              </h1>

              <span className="rounded-full border bg-background/70 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                {colonyStatusLabels[colony.status as ColonyStatusValue]}
              </span>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              {colony.biome ?? "Biome non renseigné"}
            </p>
          </div>
        </div>
      </header>

      <ColonyNavigation colonyId={colony.id} />

      <main className="min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
        {children}
      </main>
    </div>
  );
}
