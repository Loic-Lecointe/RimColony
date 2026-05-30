import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { getUserColonyWithColonists } from "@/features/colonists/queries";
import {
  colonistRoleLabels,
  colonistStatusLabels,
  type ColonistRoleValue,
  type ColonistStatusValue,
  skillLabels,
  type SkillNameValue,
} from "@/features/colonists/constants";

type ColonistsPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

export default async function ColonistsPage({ params }: ColonistsPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  const colony = await getUserColonyWithColonists(session.user.id, colonyId);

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
            <h1 className="text-3xl font-semibold tracking-tight">Colons</h1>
            <p className="text-muted-foreground">
              Consulte les personnages, leurs rôles, statuts et meilleures
              compétences.
            </p>
          </div>
        </div>

        <Link
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
          href={`/colonies/${colony.id}/colonists/new` as Route}
        >
          Ajouter un colon
        </Link>
      </div>

      {colony.colonists.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {colony.colonists.map((colonist) => {
            const bestSkills = [...colonist.skills]
              .sort((a, b) => b.level - a.level)
              .slice(0, 3);

            return (
              <article
                className="bg-card space-y-4 rounded-2xl border p-5 shadow-sm"
                key={colonist.id}
              >
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold">{colonist.name}</h2>
                  <p className="text-muted-foreground text-sm">
                    {colonist.nickname ? `${colonist.nickname} · ` : ""}
                    {colonist.role
                      ? colonistRoleLabels[colonist.role as ColonistRoleValue]
                      : "Rôle non défini"}
                  </p>
                </div>

                <span className="text-muted-foreground inline-flex rounded-full border px-2.5 py-1 text-xs font-medium">
                  {colonistStatusLabels[colonist.status as ColonistStatusValue]}
                </span>

                {colonist.traits.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {colonist.traits.slice(0, 3).map((trait) => (
                      <span
                        className="text-muted-foreground rounded-full border px-2.5 py-1 text-xs"
                        key={trait.id}
                      >
                        {trait.name}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="space-y-2">
                  <p className="text-sm font-medium">Meilleures compétences</p>

                  {bestSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {bestSkills.map((skill) => (
                        <span
                          className="bg-accent rounded-full px-2.5 py-1 text-xs"
                          key={skill.id}
                        >
                          {skillLabels[skill.name as SkillNameValue]}{" "}
                          {skill.level}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      Aucune compétence renseignée.
                    </p>
                  )}
                </div>

                <Link
                  className="inline-flex text-sm font-medium underline underline-offset-4"
                  href={
                    `/colonies/${colony.id}/colonists/${colonist.id}` as Route
                  }
                >
                  Ouvrir la fiche
                </Link>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <h2 className="text-xl font-semibold">Aucun colon pour l’instant</h2>
          <p className="text-muted-foreground mt-2">
            Ajoute ton premier colon pour commencer à renseigner les
            compétences.
          </p>
          <Link
            className="bg-primary text-primary-foreground mt-5 inline-flex rounded-md px-4 py-2 text-sm font-medium"
            href={`/colonies/${colony.id}/colonists/new` as Route}
          >
            Ajouter un colon
          </Link>
        </div>
      )}
    </div>
  );
}
