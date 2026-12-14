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
import { ColonistTraitsForm } from "@/features/colonists/components/colonist-traits-form";
import { DeleteColonistButton } from "@/features/colonists/components/delete-colonist-button";
import { EditColonistForm } from "@/features/colonists/components/edit-colonist-form";
import { EditColonistSkillsForm } from "@/features/colonists/components/edit-colonist-skills-form";
import { getUserColonistById } from "@/features/colonists/queries";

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
    <AppScreen>
      <AppScreenHeader>
        <div className="space-y-1">
          <Link
            className="text-muted-foreground text-sm underline underline-offset-4"
            href={
              `/colonies/${colonist.colony.id}/colonists/${colonist.id}` as Route
            }
          >
            ← Retour à la fiche
          </Link>
          <p className="text-muted-foreground text-sm font-medium">
            {colonist.colony.name}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Modifier {colonist.name}
          </h1>
        </div>
      </AppScreenHeader>

      <AppScreenBody className="grid gap-3 xl:grid-cols-[1fr_420px]">
        <div className="grid min-h-0 grid-rows-[1fr_1fr] gap-3">
          <AppPanel className="flex flex-col">
            <AppPanelHeader>
              <h2 className="font-semibold">Informations générales</h2>
              <p className="text-muted-foreground text-sm">
                Identité, statut, notes avancées et équipement.
              </p>
            </AppPanelHeader>
            <AppPanelBody>
              <EditColonistForm colonist={colonist} />
            </AppPanelBody>
          </AppPanel>

          <AppPanel className="flex flex-col">
            <AppPanelHeader>
              <h2 className="font-semibold">Compétences</h2>
              <p className="text-muted-foreground text-sm">
                Niveaux 0-20 et passions.
              </p>
            </AppPanelHeader>
            <AppPanelBody>
              <EditColonistSkillsForm
                colonistId={colonist.id}
                colonyId={colonist.colony.id}
                skills={colonist.skills}
              />
            </AppPanelBody>
          </AppPanel>
        </div>

        <div className="grid min-h-0 grid-rows-[1fr_auto] gap-3">
          <AppPanel className="flex flex-col">
            <AppPanelHeader>
              <h2 className="font-semibold">Traits</h2>
              <p className="text-muted-foreground text-sm">
                Forces, faiblesses et particularités.
              </p>
            </AppPanelHeader>
            <AppPanelBody>
              <ColonistTraitsForm
                colonistId={colonist.id}
                colonyId={colonist.colony.id}
                traits={colonist.traits}
              />
            </AppPanelBody>
          </AppPanel>

          <AppPanel className="border-destructive/30">
            <AppPanelBody>
              <div className="space-y-3">
                <div>
                  <h2 className="font-semibold">Zone sensible</h2>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Supprime uniquement une fiche créée par erreur. Pour garder
                    l’histoire de la run, préfère changer le statut.
                  </p>
                </div>
                <DeleteColonistButton
                  colonistId={colonist.id}
                  colonyId={colonist.colony.id}
                />
              </div>
            </AppPanelBody>
          </AppPanel>
        </div>
      </AppScreenBody>
    </AppScreen>
  );
}
