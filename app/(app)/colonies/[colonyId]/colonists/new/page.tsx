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
    <AppScreen>
      <AppScreenHeader>
        <div className="space-y-1">
          <Link
            className="text-muted-foreground text-sm underline underline-offset-4"
            href={`/colonies/${colony.id}/colonists` as Route}
          >
            ← Retour aux colons
          </Link>
          <p className="text-muted-foreground text-sm font-medium">
            {colony.name}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Nouveau colon
          </h1>
        </div>
      </AppScreenHeader>

      <AppScreenBody>
        <AppPanel className="flex h-full flex-col">
          <AppPanelBody>
            <CreateColonistForm colonyId={colony.id} />
          </AppPanelBody>
        </AppPanel>
      </AppScreenBody>
    </AppScreen>
  );
}
