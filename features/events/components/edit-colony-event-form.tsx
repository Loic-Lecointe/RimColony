"use client";

import { useActionState } from "react";

import { updateColonyEvent } from "../actions";
import {
  colonyEventSeverities,
  colonyEventSeverityLabels,
  colonyEventTypeLabels,
  colonyEventTypes,
} from "../constants";

type ColonistOption = {
  id: string;
  name: string;
};

type EventForForm = {
  id: string;
  title: string;
  type: string;
  severity: string;
  eventDate: string;
  relatedColonistId: string | null;
  notes: string | null;
};

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-xs">{message}</p>;
}

function toDateTimeLocalValue(value: string) {
  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

export function EditColonyEventForm({
  colonyId,
  event,
  colonists,
}: {
  colonyId: string;
  event: EventForForm;
  colonists: ColonistOption[];
}) {
  const updateEventWithIds = updateColonyEvent.bind(
    null,
    colonyId,
    event.id,
  );

  const [state, formAction, isPending] = useActionState(updateEventWithIds, {});

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm">
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-500">
          {state.success}
        </div>
      ) : null}

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor={`title-${event.id}`}>
          Titre
        </label>
        <input
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          defaultValue={event.title}
          id={`title-${event.id}`}
          name="title"
          required
          type="text"
        />
        <FieldError message={state.fieldErrors?.title?.[0]} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor={`type-${event.id}`}>
            Type
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={event.type}
            id={`type-${event.id}`}
            name="type"
          >
            {colonyEventTypes.map((type) => (
              <option key={type} value={type}>
                {colonyEventTypeLabels[type]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.type?.[0]} />
        </div>

        <div className="space-y-1">
          <label
            className="text-sm font-medium"
            htmlFor={`severity-${event.id}`}
          >
            Importance
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={event.severity}
            id={`severity-${event.id}`}
            name="severity"
          >
            {colonyEventSeverities.map((severity) => (
              <option key={severity} value={severity}>
                {colonyEventSeverityLabels[severity]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.severity?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor={`date-${event.id}`}>
            Date
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={toDateTimeLocalValue(event.eventDate)}
            id={`date-${event.id}`}
            name="eventDate"
            required
            type="datetime-local"
          />
          <FieldError message={state.fieldErrors?.eventDate?.[0]} />
        </div>

        <div className="space-y-1">
          <label
            className="text-sm font-medium"
            htmlFor={`related-colonist-${event.id}`}
          >
            Colon lié
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={event.relatedColonistId ?? ""}
            id={`related-colonist-${event.id}`}
            name="relatedColonistId"
          >
            <option value="">Aucun</option>
            {colonists.map((colonist) => (
              <option key={colonist.id} value={colonist.id}>
                {colonist.name}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.relatedColonistId?.[0]} />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor={`notes-${event.id}`}>
          Notes
        </label>
        <textarea
          className="bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
          defaultValue={event.notes ?? ""}
          id={`notes-${event.id}`}
          name="notes"
        />
        <FieldError message={state.fieldErrors?.notes?.[0]} />
      </div>

      <button
        className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Enregistrement..." : "Enregistrer"}
      </button>
    </form>
  );
}
