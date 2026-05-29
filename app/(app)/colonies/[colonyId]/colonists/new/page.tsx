import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { CreateColonistForm } from "@/features/colonists/components/create-colonist-form";
import { getUserColonyById } from "@/features/colonies/queries";

type NewColonistPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

export default async function NewColonistPage({
  params,
}: NewColonistPageProps) {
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
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-3">
        <Link
          className="text-muted-foreground text-sm underline underline-offset-4"
          href={`/colonies/${colony.id}/colonists` as Route}
        >
          ← Retour aux colons
        </Link>

        <div className="space-y-2">
          <p className="text-muted-foreground text-sm font-medium">
            {colony.name}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Nouveau colon
          </h1>
          <p className="text-muted-foreground">
            Ajoute un personnage à ta colonie. Ses compétences seront créées
            automatiquement.
          </p>
        </div>
      </div>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <CreateColonistForm colonyId={colony.id} />
      </section>
    </div>
  );
}
