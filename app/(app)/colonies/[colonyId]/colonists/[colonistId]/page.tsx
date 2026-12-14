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

type ColonistDetailSkill = {
  id: string;
  name: string;
  level: number;
  passion: string;
};

type ColonistDetailTrait = {
  id: string;
  name: string;
  description: string | null;
};

type ColonistDetail = {
  id: string;
  colonyId: string;
  name: string;
  nickname: string | null;
  biologicalAge: number | null;
  role: string | null;
  status: string;
  combatRole: string | null;
  childhoodBackstory: string | null;
  adulthoodBackstory: string | null;
  incapableOf: string | null;
  healthNotes: string | null;
  moodNotes: string | null;
  gearNotes: string | null;
  personalNotes: string | null;
  skills: ColonistDetailSkill[];
  traits: ColonistDetailTrait[];
  colony: {
    id: string;
    name: string;
  };
};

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

  const colonist = (await getUserColonistById(
    session.user.id,
    colonyId,
    colonistId,
  )) as ColonistDetail | null;

  if (!colonist) {
    notFound();
  }

  const noteSections = [
    { label: "Backstory enfance", value: colonist.childhoodBackstory },
    { label: "Backstory adulte", value: colonist.adulthoodBackstory },
    { label: "Incapable de", value: colonist.incapableOf },
    { label: "Équipement", value: colonist.gearNotes },
    { label: "Santé", value: colonist.healthNotes },
    { label: "Humeur", value: colonist.moodNotes },
    { label: "Notes personnelles", value: colonist.personalNotes },
  ];

  return (
    <AppScreen>
      <AppScreenHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <Link
              className="text-muted-foreground text-sm underline underline-offset-4"
              href={`/colonies/${colonist.colony.id}/colonists` as Route}
            >
              ← Retour aux colons
            </Link>
            <p className="text-muted-foreground text-sm font-medium">
              {colonist.colony.name}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              {colonist.name}
            </h1>
            <p className="text-muted-foreground text-sm">
              {colonist.nickname
                ? `Surnom : ${colonist.nickname}`
                : "Aucun surnom"}
            </p>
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
      </AppScreenHeader>

      <AppScreenBody className="grid gap-3 xl:grid-cols-[1fr_420px]">
        <div className="grid min-h-0 grid-rows-[auto_1fr] gap-3">
          <section className="grid shrink-0 gap-3 md:grid-cols-4">
            <div className="bg-card rounded-xl border p-4">
              <p className="text-muted-foreground text-xs">Rôle</p>
              <p className="mt-1 font-semibold">
                {colonist.role
                  ? colonistRoleLabels[colonist.role as ColonistRoleValue]
                  : "Non défini"}
              </p>
            </div>
            <div className="bg-card rounded-xl border p-4">
              <p className="text-muted-foreground text-xs">Statut</p>
              <p className="mt-1 font-semibold">
                {colonistStatusLabels[colonist.status as ColonistStatusValue]}
              </p>
            </div>
            <div className="bg-card rounded-xl border p-4">
              <p className="text-muted-foreground text-xs">Âge</p>
              <p className="mt-1 font-semibold">
                {colonist.biologicalAge ?? "Non renseigné"}
              </p>
            </div>
            <div className="bg-card rounded-xl border p-4">
              <p className="text-muted-foreground text-xs">Combat</p>
              <p className="mt-1 font-semibold">
                {colonist.combatRole
                  ? combatRoleLabels[colonist.combatRole as CombatRoleValue]
                  : "Non défini"}
              </p>
            </div>
          </section>

          <AppPanel className="flex flex-col">
            <AppPanelHeader>
              <h2 className="font-semibold">Compétences</h2>
              <p className="text-muted-foreground text-sm">
                Niveaux et passions utilisés par les suggestions.
              </p>
            </AppPanelHeader>
            <AppPanelBody>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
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
            </AppPanelBody>
          </AppPanel>
        </div>

        <div className="grid min-h-0 grid-rows-[auto_1fr] gap-3">
          <AppPanel className="flex flex-col">
            <AppPanelHeader>
              <h2 className="font-semibold">Traits</h2>
            </AppPanelHeader>
            <AppPanelBody>
              {colonist.traits.length > 0 ? (
                <div className="flex flex-wrap gap-2">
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
                <p className="text-muted-foreground text-sm">
                  Aucun trait renseigné.
                </p>
              )}
            </AppPanelBody>
          </AppPanel>

          <AppPanel className="flex flex-col">
            <AppPanelHeader>
              <h2 className="font-semibold">Profil et notes</h2>
            </AppPanelHeader>
            <AppPanelBody className="space-y-4">
              {noteSections.map((section) => (
                <div className="rounded-xl border p-3" key={section.label}>
                  <h3 className="text-sm font-semibold">{section.label}</h3>
                  <p className="text-muted-foreground mt-1 text-sm whitespace-pre-wrap">
                    {section.value ?? "Non renseigné."}
                  </p>
                </div>
              ))}
            </AppPanelBody>
          </AppPanel>
        </div>
      </AppScreenBody>
    </AppScreen>
  );
}
