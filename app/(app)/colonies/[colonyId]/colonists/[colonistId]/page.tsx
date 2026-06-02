import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import {
  colonistRoleLabels,
  colonistStatusLabels,
  combatRoleLabels,
  passionLevelLabels,
  skillLabels,
  type ColonistRoleValue,
  type ColonistStatusValue,
  type CombatRoleValue,
  type PassionLevelValue,
  type SkillNameValue,
} from "@/features/colonists/constants";
import { getUserColonistById } from "@/features/colonists/queries";

type ColonistPageProps = {
  params: Promise<{
    colonyId: string;
    colonistId: string;
  }>;
};

export default async function ColonistPage({ params }: ColonistPageProps) {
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
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <Link
            className="text-muted-foreground text-sm underline underline-offset-4"
            href={`/colonies/${colonist.colony.id}/colonists` as Route}
          >
            ← Retour aux colons
          </Link>

          <div className="space-y-2">
            <p className="text-muted-foreground text-sm font-medium">
              {colonist.colony.name}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight">
              {colonist.name}
            </h1>
            <p className="text-muted-foreground">
              {colonist.nickname
                ? `Surnom : ${colonist.nickname}`
                : "Aucun surnom"}
            </p>
          </div>
        </div>

        <Link
          className="bg-primary text-primary-foreground w-fit rounded-md px-4 py-2 text-sm font-medium"
          href={
            `/colonies/${colonist.colony.id}/colonists/${colonist.id}/edit` as Route
          }
        >
          Modifier
        </Link>
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Rôle</p>
          <p className="mt-2 text-xl font-semibold">
            {colonist.role
              ? colonistRoleLabels[colonist.role as ColonistRoleValue]
              : "Non défini"}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Statut</p>
          <p className="mt-2 text-xl font-semibold">
            {colonistStatusLabels[colonist.status as ColonistStatusValue]}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Âge biologique</p>
          <p className="mt-2 text-xl font-semibold">
            {colonist.biologicalAge ?? "Non renseigné"}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">Combat</p>
          <p className="mt-2 text-xl font-semibold">
            {colonist.combatRole
              ? combatRoleLabels[colonist.combatRole as CombatRoleValue]
              : "Non défini"}
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Backstory enfance</h2>
          <p className="text-muted-foreground mt-3 text-sm">
            {colonist.childhoodBackstory ?? "Non renseignée."}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Backstory adulte</h2>
          <p className="text-muted-foreground mt-3 text-sm">
            {colonist.adulthoodBackstory ?? "Non renseignée."}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Incapable de</h2>
          <p className="text-muted-foreground mt-3 text-sm">
            {colonist.incapableOf ?? "Aucune incapacité renseignée."}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Équipement</h2>
          <p className="text-muted-foreground mt-3 text-sm">
            {colonist.gearNotes ?? "Aucune note d’équipement."}
          </p>
        </div>
      </section>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Compétences</h2>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {colonist.skills.map((skill) => (
            <div
              className="flex items-center justify-between rounded-md border px-3 py-2"
              key={skill.id}
            >
              <span className="text-sm font-medium">
                {skillLabels[skill.name as SkillNameValue]}
              </span>
              <span className="text-muted-foreground text-sm">
                {skill.level} ·{" "}
                {passionLevelLabels[skill.passion as PassionLevelValue]}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-card rounded-2xl border p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Traits</h2>

        {colonist.traits.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {colonist.traits.map((trait) => (
              <span
                className="bg-accent rounded-full border px-3 py-1 text-sm"
                key={trait.id}
                title={trait.description ?? undefined}
              >
                {trait.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground mt-3 text-sm">
            Aucun trait renseigné.
          </p>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Notes de santé</h2>
          <p className="text-muted-foreground mt-3 text-sm">
            {colonist.healthNotes ?? "Aucune note de santé."}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Notes d’humeur</h2>
          <p className="text-muted-foreground mt-3 text-sm">
            {colonist.moodNotes ?? "Aucune note d’humeur."}
          </p>
        </div>

        <div className="bg-card rounded-2xl border p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Notes personnelles</h2>
          <p className="text-muted-foreground mt-3 text-sm">
            {colonist.personalNotes ?? "Aucune note personnelle."}
          </p>
        </div>
      </section>
    </div>
  );
}
