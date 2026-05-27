import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { getUserColonyById } from "@/features/colonies/queries";
import {
  colonyStatusLabels,
  type ColonyStatusValue,
} from "@/features/colonies/constants";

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

  const colony = await getUserColonyById(session.user.id, colonyId);

  if (!colony) {
    notFound();
  }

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
            <p className="text-muted-foreground text-sm font-medium">Colonie</p>
            <h1 className="text-3xl font-semibold tracking-tight">
              {colony.name}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              {colony.description ??
                "Aucune description renseignée pour cette colonie."}
            </p>
          </div>
        </div>

        <span className="text-muted-foreground w-fit rounded-full border px-3 py-1 text-sm font-medium">
          {colonyStatusLabels[colony.status as ColonyStatusValue]}
        </span>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Biome</p>
          <p className="mt-2 text-xl font-semibold">
            {colony.biome ?? "Non renseigné"}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Difficulté</p>
          <p className="mt-2 text-xl font-semibold">
            {colony.difficulty ?? "Non renseignée"}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Narrateur</p>
          <p className="mt-2 text-xl font-semibold">
            {colony.storyteller ?? "Non renseigné"}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Temps de colonie</p>
          <p className="mt-2 text-xl font-semibold">
            Jour {colony.currentDay ?? "?"} · Année {colony.currentYear ?? "?"}
          </p>
        </div>
      </section>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <div className="space-y-2">
          <p className="text-muted-foreground text-sm font-medium">
            Objectif principal
          </p>
          <h2 className="text-2xl font-semibold">
            {colony.mainGoal ?? "Aucun objectif défini"}
          </h2>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Link
          className="bg-card hover:bg-accent rounded-2xl border p-5 shadow-sm transition-colors"
          href={`/colonies/${colony.id}/colonists` as Route}
        >
          <h2 className="font-semibold">Colons</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Ajouter et consulter les personnages de la colonie.
          </p>
        </Link>

        <Link
          className="bg-card hover:bg-accent rounded-2xl border p-5 shadow-sm transition-colors"
          href={`/colonies/${colony.id}/work-priorities` as Route}
        >
          <h2 className="font-semibold">Priorités</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Organiser les priorités de travail.
          </p>
        </Link>

        <Link
          className="bg-card hover:bg-accent rounded-2xl border p-5 shadow-sm transition-colors"
          href={`/colonies/${colony.id}/resources` as Route}
        >
          <h2 className="font-semibold">Ressources</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Suivre les stocks critiques et les seuils.
          </p>
        </Link>
        <Link
          className="bg-card hover:bg-accent rounded-2xl border p-5 shadow-sm transition-colors"
          href={`/colonies/${colony.id}/settings` as Route}
        >
          <h2 className="font-semibold">Paramètres</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Modifier les informations générales et le statut.
          </p>
        </Link>
      </section>
    </div>
  );
}
