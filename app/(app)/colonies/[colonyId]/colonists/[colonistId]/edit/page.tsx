import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { EditColonistForm } from "@/features/colonists/components/edit-colonist-form";
import { EditColonistSkillsForm } from "@/features/colonists/components/edit-colonist-skills-form";
import { getUserColonistById } from "@/features/colonists/queries";
import { ColonistTraitsForm } from "@/features/colonists/components/colonist-traits-form";
import { DeleteColonistButton } from "@/features/colonists/components/delete-colonist-button";

type EditColonistPageProps = {
  params: Promise<{
    colonyId: string;
    colonistId: string;
  }>;
};

export default async function EditColonistPage({
  params,
}: EditColonistPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId, colonistId } = await params;

  const colonist = await getUserColonistById(
    session.user.id,
    colonyId,
    colonistId,
  );

  if (!colonist) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="space-y-3">
        <Link
          className="text-muted-foreground text-sm underline underline-offset-4"
          href={
            `/colonies/${colonist.colony.id}/colonists/${colonist.id}` as Route
          }
        >
          ← Retour à la fiche
        </Link>

        <div className="space-y-2">
          <p className="text-muted-foreground text-sm font-medium">
            {colonist.colony.name}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Modifier {colonist.name}
          </h1>
          <p className="text-muted-foreground">
            Mets à jour la fiche du colon, ses compétences et ses passions.
          </p>
        </div>
      </div>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <div className="mb-6 space-y-1">
          <h2 className="text-xl font-semibold">Informations générales</h2>
          <p className="text-muted-foreground text-sm">
            Rôle, statut, âge et notes principales.
          </p>
        </div>

        <EditColonistForm colonist={colonist} />
      </section>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <div className="mb-6 space-y-1">
          <h2 className="text-xl font-semibold">Compétences</h2>
          <p className="text-muted-foreground text-sm">
            Les niveaux doivent rester entre 0 et 20. Les passions alimenteront
            bientôt le moteur de suggestions.
          </p>
        </div>

        <EditColonistSkillsForm
          colonistId={colonist.id}
          colonyId={colonist.colony.id}
          skills={colonist.skills}
        />
      </section>
      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <div className="mb-6 space-y-1">
          <h2 className="text-xl font-semibold">Traits</h2>
          <p className="text-muted-foreground text-sm">
            Ajoute des traits libres pour documenter les forces, faiblesses ou
            particularités du colon.
          </p>
        </div>

        <ColonistTraitsForm
          colonistId={colonist.id}
          colonyId={colonist.colony.id}
          traits={colonist.traits}
        />
      </section>

      <section className="border-destructive/30 bg-card space-y-4 rounded-2xl border p-6 shadow-sm">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">Zone sensible</h2>
          <p className="text-muted-foreground text-sm">
            Supprime uniquement une fiche créée par erreur. Pour conserver
            l’histoire de la run, préfère changer le statut du colon en mort,
            absent ou capturé.
          </p>
        </div>

        <DeleteColonistButton
          colonistId={colonist.id}
          colonyId={colonist.colony.id}
        />
      </section>
    </div>
  );
}
