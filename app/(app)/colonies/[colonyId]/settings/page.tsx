import type { Route } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import {
  AppPanel,
  AppPanelBody,
  AppScreen,
  AppScreenBody,
  AppScreenHeader,
} from "@/components/layout/app-screen";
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
    <AppScreen>
      <AppScreenHeader>
        <div className="space-y-1">
          <Link
            className="text-sm text-muted-foreground underline underline-offset-4"
            href={`/colonies/${colony.id}` as Route}
          >
            ← Retour à la colonie
          </Link>
          <p className="text-sm font-medium text-muted-foreground">Paramètres</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Modifier {colony.name}
          </h1>
        </div>
      </AppScreenHeader>

      <AppScreenBody className="grid gap-3 xl:grid-cols-[1fr_340px]">
        <AppPanel className="flex flex-col">
          <AppPanelBody>
            <EditColonyForm colony={colony} />
          </AppPanelBody>
        </AppPanel>

        <AppPanel className="flex flex-col border-destructive/30">
          <AppPanelBody>
            <div className="space-y-4">
              <div className="space-y-2">
                <h2 className="text-xl font-semibold">Zone sensible</h2>
                <p className="text-sm text-muted-foreground">
                  L’archivage masque la colonie des runs actifs, sans supprimer
                  ses données.
                </p>
              </div>

              <form action={archiveColonyWithId}>
                <button
                  className="rounded-md border border-destructive/40 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
                  type="submit"
                >
                  Archiver la colonie
                </button>
              </form>
            </div>
          </AppPanelBody>
        </AppPanel>
      </AppScreenBody>
    </AppScreen>
  );
}
