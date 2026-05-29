import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { archiveColony } from "@/features/colonies/actions";
import { EditColonyForm } from "@/features/colonies/components/edit-colony-form";
import { getUserColonyById } from "@/features/colonies/queries";

type ColonySettingsPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

export default async function ColonySettingsPage({
  params,
}: ColonySettingsPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  const colony = await getUserColonyById(session.user.id, colonyId);

  if (!colony) {
    notFound();
  }

  const archiveColonyWithId = archiveColony.bind(null, colony.id);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-3">
        <Link
          className="text-muted-foreground text-sm underline underline-offset-4"
          href={`/colonies/${colony.id}` as Route}
        >
          ← Retour à la colonie
        </Link>

        <div className="space-y-2">
          <p className="text-muted-foreground text-sm font-medium">
            Paramètres
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Modifier {colony.name}
          </h1>
          <p className="text-muted-foreground">
            Mets à jour les informations générales de cette colonie.
          </p>
        </div>
      </div>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <EditColonyForm colony={colony} />
      </section>

      <section className="border-destructive/30 bg-card space-y-4 rounded-2xl border p-6 shadow-sm">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Zone sensible</h2>
          <p className="text-muted-foreground text-sm">
            L’archivage masque la colonie des runs actifs, sans supprimer ses
            données. Tu pourras la restaurer plus tard en changeant son statut.
          </p>
        </div>

        <form action={archiveColonyWithId}>
          <button
            className="border-destructive/40 text-destructive hover:bg-destructive/10 rounded-md border px-4 py-2 text-sm font-medium"
            type="submit"
          >
            Archiver la colonie
          </button>
        </form>
      </section>
    </div>
  );
}
