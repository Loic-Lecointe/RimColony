import { notFound, redirect } from "next/navigation";
import type { Route } from "next";

import { auth } from "@/auth";
import { DatabaseUnavailable } from "@/components/common/database-unavailable";
import { CreateColonyEventForm } from "@/features/events/components/create-colony-event-form";
import { DeleteColonyEventButton } from "@/features/events/components/delete-colony-event-button";
import { EditColonyEventForm } from "@/features/events/components/edit-colony-event-form";
import {
  colonyEventSeverityLabels,
  colonyEventTypeLabels,
  getColonyEventSeverityClassName,
  type ColonyEventSeverityValue,
  type ColonyEventTypeValue,
} from "@/features/events/constants";
import { getUserColonyWithEvents } from "@/features/events/queries";
import {
  getDatabaseErrorMessage,
  isDatabaseConnectionError,
} from "@/lib/database-errors";

type TimelinePageProps = {
  params: Promise<{
    colonyId: string;
  }>;
};

type ColonistForTimeline = {
  id: string;
  name: string;
  status: string;
};

type EventForTimeline = {
  id: string;
  title: string;
  type: string;
  severity: string;
  eventDate: Date;
  notes: string | null;
  relatedColonistId: string | null;
  relatedColonist: {
    id: string;
    name: string;
  } | null;
};

type ColonyWithEventsForPage = {
  id: string;
  name: string;
  colonists: ColonistForTimeline[];
  events: EventForTimeline[];
};

function formatEventDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function TimelinePage({ params }: TimelinePageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  const { colonyId } = await params;

  let colony: ColonyWithEventsForPage | null;

  try {
    colony = await getUserColonyWithEvents(session.user.id, colonyId);
  } catch (error) {
    if (isDatabaseConnectionError(error)) {
      return (
        <DatabaseUnavailable
          message={getDatabaseErrorMessage()}
          title="Impossible de charger la timeline"
        />
      );
    }

    throw error;
  }

  if (!colony) {
    notFound();
  }

  const activeColonists = colony.colonists.filter(
    (colonist) => colonist.status === "alive",
  );

  const importantEvents = colony.events.filter(
    (event) => event.severity === "danger" || event.severity === "critical",
  );

  const recentEvents = colony.events.slice(0, 6);

  return (
    <div className="grid h-full min-h-0 gap-4 xl:grid-cols-[380px_1fr]">
      <section className="bg-card min-h-0 app-scrollbar overflow-auto rounded-2xl border p-5 shadow-sm">
        <div>
          <p className="text-muted-foreground text-sm font-medium">
            {colony.name}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Timeline</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Note les événements marquants de la run : raids, maladies,
            recrutements, pénuries, recherches et décisions importantes.
          </p>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border bg-background/60 p-4">
            <p className="text-2xl font-semibold">{colony.events.length}</p>
            <p className="text-muted-foreground text-sm">événement(s)</p>
          </div>

          <div className="rounded-2xl border bg-background/60 p-4">
            <p className="text-destructive text-2xl font-semibold">
              {importantEvents.length}
            </p>
            <p className="text-muted-foreground text-sm">important(s)</p>
          </div>
        </div>

        <div className="mt-6">
          <CreateColonyEventForm
            colonyId={colony.id}
            colonists={activeColonists}
          />
        </div>
      </section>

      <section className="bg-card min-h-0 overflow-hidden rounded-2xl border shadow-sm">
        <div className="border-b p-4">
          <h2 className="font-semibold">Historique de la colonie</h2>
          <p className="text-muted-foreground text-sm">
            Les événements les plus récents apparaissent en premier.
          </p>
        </div>

        <div className="h-full min-h-0 app-scrollbar overflow-auto p-4">
          {colony.events.length > 0 ? (
            <div className="space-y-3">
              {colony.events.map((event) => {
                const severity = event.severity as ColonyEventSeverityValue;
                const type = event.type as ColonyEventTypeValue;
                const eventForForm = {
                  id: event.id,
                  title: event.title,
                  type: event.type,
                  severity: event.severity,
                  eventDate: event.eventDate.toISOString(),
                  relatedColonistId: event.relatedColonistId,
                  notes: event.notes,
                };

                return (
                  <article
                    className="rounded-2xl border bg-background/60 p-4"
                    key={event.id}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getColonyEventSeverityClassName(
                              severity,
                            )}`}
                          >
                            {colonyEventSeverityLabels[severity]}
                          </span>

                          <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
                            {colonyEventTypeLabels[type]}
                          </span>
                        </div>

                        <h3 className="text-lg font-semibold">
                          {event.title}
                        </h3>

                        <p className="text-muted-foreground text-sm">
                          {formatEventDate(event.eventDate)}
                          {event.relatedColonist
                            ? ` · ${event.relatedColonist.name}`
                            : ""}
                        </p>
                      </div>

                      <DeleteColonyEventButton
                        colonyId={colony.id}
                        eventId={event.id}
                      />
                    </div>

                    {event.notes ? (
                      <p className="text-muted-foreground mt-3 text-sm">
                        {event.notes}
                      </p>
                    ) : null}

                    <details className="mt-4 rounded-xl border bg-card/70 p-3">
                      <summary className="cursor-pointer text-sm font-medium">
                        Modifier l’événement
                      </summary>

                      <div className="mt-4">
                        <EditColonyEventForm
                          colonyId={colony.id}
                          colonists={colony.colonists}
                          event={eventForForm}
                        />
                      </div>
                    </details>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex h-full min-h-80 items-center justify-center rounded-2xl border border-dashed p-8 text-center">
              <div>
                <h2 className="text-xl font-semibold">
                  Aucun événement renseigné
                </h2>
                <p className="text-muted-foreground mt-2 text-sm">
                  Ajoute un premier événement pour construire l’historique de
                  cette run.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
