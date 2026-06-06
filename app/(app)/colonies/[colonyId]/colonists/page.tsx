import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import {
  AppPanel,
  AppPanelBody,
  AppPanelHeader,
  AppScreen,
  AppScreenBody,
  AppScreenHeader,
} from "@/components/layout/app-screen";
import { CreateColonistDialog } from "@/features/colonists/components/create-colonist-dialog";
import {
  colonistRoleLabels,
  colonistStatusLabels,
  skillLabels,
  type ColonistRoleValue,
  type ColonistStatusValue,
  type SkillNameValue,
} from "@/features/colonists/constants";
import { getUserColonyWithColonists } from "@/features/colonists/queries";

type ColonistSkillForPage = {
  id: string;
  name: string;
  level: number;
};

type ColonistTraitForPage = {
  id: string;
  name: string;
};

type ColonistForPage = {
  id: string;
  name: string;
  nickname: string | null;
  role: string | null;
  status: string;
  personalNotes: string | null;
  skills: ColonistSkillForPage[];
  traits: ColonistTraitForPage[];
};

type ColonyWithColonistsForPage = {
  id: string;
  name: string;
  colonists: ColonistForPage[];
};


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

  const colony = (await getUserColonyWithColonists(
    session.user.id,
    colonyId,
  )) as ColonyWithColonistsForPage | null;

  if (!colony) {
    notFound();
  }

  const selectedColonist = colony.colonists[0];
  const activeCount = colony.colonists.filter(
    (colonist) => colonist.status === "alive",
  ).length;

  return (
    <AppScreen>
      <AppScreenHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <Link
              className="text-sm text-muted-foreground underline underline-offset-4"
              href={`/colonies/${colony.id}` as Route}
            >
              ← Retour à la colonie
            </Link>
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {colony.name}
              </p>
              <h1 className="text-2xl font-semibold tracking-tight">Colons</h1>
            </div>
          </div>

          <CreateColonistDialog colonyId={colony.id} />
        </div>
      </AppScreenHeader>

      <AppScreenBody className="grid gap-3 lg:grid-cols-[360px_1fr]">
        <AppPanel className="flex flex-col">
          <AppPanelHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Liste des colons</h2>
                <p className="text-sm text-muted-foreground">
                  {activeCount} actif(s) · {colony.colonists.length} total
                </p>
              </div>
            </div>
          </AppPanelHeader>
          <AppPanelBody className="space-y-2">
            {colony.colonists.length > 0 ? (
              colony.colonists.map((colonist) => {
                const bestSkills = [...colonist.skills]
                  .sort((a, b) => b.level - a.level)
                  .slice(0, 2);

                return (
                  <Link
                    className="block rounded-2xl border bg-background/60 p-3 transition-colors hover:bg-accent"
                    href={
                      `/colonies/${colony.id}/colonists/${colonist.id}` as Route
                    }
                    key={colonist.id}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold">
                          {colonist.name}
                        </h3>
                        <p className="truncate text-xs text-muted-foreground">
                          {colonist.nickname ? `${colonist.nickname} · ` : ""}
                          {colonist.role
                            ? colonistRoleLabels[
                                colonist.role as ColonistRoleValue
                              ]
                            : "Rôle non défini"}
                        </p>
                      </div>
                      <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                        {
                          colonistStatusLabels[
                            colonist.status as ColonistStatusValue
                          ]
                        }
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {bestSkills.map((skill) => (
                        <span
                          className="rounded-full bg-accent px-2 py-0.5 text-xs"
                          key={skill.id}
                        >
                          {skillLabels[skill.name as SkillNameValue]} {skill.level}
                        </span>
                      ))}
                      {colonist.traits.slice(0, 2).map((trait) => (
                        <span
                          className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground"
                          key={trait.id}
                        >
                          {trait.name}
                        </span>
                      ))}
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                Aucun colon. Utilise le bouton “Nouveau colon” pour créer une
                fiche complète en une seule fenêtre.
              </div>
            )}
          </AppPanelBody>
        </AppPanel>

        <AppPanel className="flex flex-col">
          <AppPanelHeader>
            <h2 className="font-semibold">Aperçu rapide</h2>
            <p className="text-sm text-muted-foreground">
              La fiche complète s’ouvre en cliquant sur un colon.
            </p>
          </AppPanelHeader>
          <AppPanelBody>
            {selectedColonist ? (
              <div className="grid h-full min-h-0 gap-3 xl:grid-cols-[1fr_360px]">
                <div className="space-y-3">
                  <div className="rounded-2xl border bg-background/60 p-4">
                    <p className="text-sm text-muted-foreground">Colon</p>
                    <h3 className="mt-1 text-2xl font-semibold">
                      {selectedColonist.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selectedColonist.personalNotes ??
                        "Aucune note personnelle."}
                    </p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl border bg-background/60 p-3">
                      <p className="text-xs text-muted-foreground">Rôle</p>
                      <p className="mt-1 font-medium">
                        {selectedColonist.role
                          ? colonistRoleLabels[
                              selectedColonist.role as ColonistRoleValue
                            ]
                          : "Non défini"}
                      </p>
                    </div>
                    <div className="rounded-2xl border bg-background/60 p-3">
                      <p className="text-xs text-muted-foreground">Statut</p>
                      <p className="mt-1 font-medium">
                        {
                          colonistStatusLabels[
                            selectedColonist.status as ColonistStatusValue
                          ]
                        }
                      </p>
                    </div>
                    <div className="rounded-2xl border bg-background/60 p-3">
                      <p className="text-xs text-muted-foreground">Traits</p>
                      <p className="mt-1 font-medium">
                        {selectedColonist.traits.length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border bg-background/60 p-4">
                  <h3 className="font-semibold">Compétences</h3>
                  <div className="mt-3 space-y-2">
                    {[...selectedColonist.skills]
                      .sort((a, b) => b.level - a.level)
                      .slice(0, 8)
                      .map((skill) => (
                        <div
                          className="flex items-center justify-between gap-3 text-sm"
                          key={skill.id}
                        >
                          <span>{skillLabels[skill.name as SkillNameValue]}</span>
                          <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                            {skill.level}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                Aucun colon à afficher.
              </div>
            )}
          </AppPanelBody>
        </AppPanel>
      </AppScreenBody>
    </AppScreen>
  );
}
