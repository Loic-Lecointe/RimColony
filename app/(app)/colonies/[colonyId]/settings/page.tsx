import type { Route } from "next";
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
          <p className="text-muted-foreground text-sm font-medium">
            Paramètres
          </p>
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

        <AppPanel className="border-destructive/30 flex flex-col">
          <AppPanelBody>
            <div className="space-y-4">
              <div className="space-y-2">
                <h2 className="text-xl font-semibold">Zone sensible</h2>
                <p className="text-muted-foreground text-sm">
                  L’archivage masque la colonie des runs actifs, sans supprimer
                  ses données.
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
            </div>
          </AppPanelBody>
        </AppPanel>
      </AppScreenBody>
    </AppScreen>
  );
}
