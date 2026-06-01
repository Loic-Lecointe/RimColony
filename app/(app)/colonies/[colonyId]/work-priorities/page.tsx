import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { getUserColonyWithWorkPriorities } from "@/features/work-priorities/queries";
import { WorkPrioritiesTable } from "@/features/work-priorities/components/work-priorities-table";

type WorkPrioritiesPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

export default async function WorkPrioritiesPage({
  params,
}: WorkPrioritiesPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  const colony = await getUserColonyWithWorkPriorities(
    session.user.id,
    colonyId,
  );

  if (!colony) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Link
            className="text-muted-foreground text-sm underline underline-offset-4"
            href={`/colonies/${colony.id}` as Route}
          >
            ← Retour à la colonie
          </Link>

          <div className="space-y-2">
            <p className="text-muted-foreground text-sm font-medium">
              {colony.name}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">
              Priorités de travail
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Organise rapidement le travail de tes colons actifs. La valeur 1
              est la priorité maximale, 4 la plus faible, et désactivé ignore la
              tâche.
            </p>
          </div>
        </div>
      </div>

      <section className="grid gap-3 md:grid-cols-5">
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm">
          <span className="font-semibold">1</span> · Priorité maximale
        </div>
        <div className="rounded-xl border border-orange-500/40 bg-orange-500/10 p-3 text-sm">
          <span className="font-semibold">2</span> · Haute priorité
        </div>
        <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 p-3 text-sm">
          <span className="font-semibold">3</span> · Priorité moyenne
        </div>
        <div className="bg-muted/40 rounded-xl border p-3 text-sm">
          <span className="font-semibold">4</span> · Priorité basse
        </div>
        <div className="text-muted-foreground rounded-xl border border-dashed p-3 text-sm">
          Désactivé
        </div>
      </section>

      <section className="bg-card rounded-2xl border p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Comment lire ce tableau ?</h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Les cellules entourées en rouge indiquent une incohérence probable.
          Les cellules entourées en vert indiquent une suggestion utile. Les
          suggestions restent non bloquantes : rien n’est appliqué sans action
          explicite.
        </p>
      </section>

      <WorkPrioritiesTable colonyId={colony.id} colonists={colony.colonists} />
    </div>
  );
}
