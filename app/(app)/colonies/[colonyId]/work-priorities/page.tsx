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
import { WorkPrioritiesTable } from "@/features/work-priorities/components/work-priorities-table";
import { getUserColonyWithWorkPriorities } from "@/features/work-priorities/queries";

type WorkPrioritiesPageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

export default async function WorkPrioritiesPage({
  params,
}: WorkPrioritiesPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  const colony = await getUserColonyWithWorkPriorities(
    session.user.id,
    colonyId,
  );

  if (!colony) {
    notFound();
  }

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
          <p className="text-sm font-medium text-muted-foreground">
            {colony.name}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Priorités de travail
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            1 = priorité maximale, 4 = faible priorité, désactivé ignore la
            tâche. Les suggestions ne modifient rien sans action explicite.
          </p>
        </div>
      </AppScreenHeader>

      <AppScreenBody>
        <AppPanel className="flex h-full flex-col">
          <AppPanelBody>
            <WorkPrioritiesTable colonyId={colony.id} colonists={colony.colonists} />
          </AppPanelBody>
        </AppPanel>
      </AppScreenBody>
    </AppScreen>
  );
}
