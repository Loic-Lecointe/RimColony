import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { Route } from "next";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const colonies = await db.colony.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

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
          href="/colonies/new"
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
              <div className="space-y-1">
                <h2 className="text-xl font-semibold">{colony.name}</h2>
                <p className="text-muted-foreground text-sm">
                  {colony.biome ?? "Biome non renseigné"} ·{" "}
                  {colony.difficulty ?? "Difficulté non renseignée"}
                </p>
              </div>

              {colony.mainGoal ? (
                <p className="text-muted-foreground line-clamp-2 text-sm">
                  {colony.mainGoal}
                </p>
              ) : null}

              <Link
                className="inline-flex text-sm font-medium underline underline-offset-4"
                href={`/colonies/${colony.id}` as Route}
              >
                Ouvrir la colonie
              </Link>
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
        </div>
      )}
    </div>
  );
}
