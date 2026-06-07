"use client";

import { useActionState } from "react";

import { createColonyEvent } from "../actions";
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

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-xs">{message}</p>;
}

function getDateTimeLocalValue(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

export function CreateColonyEventForm({
  colonyId,
  colonists,
}: {
  colonyId: string;
  colonists: ColonistOption[];
}) {
  const createEventWithColonyId = createColonyEvent.bind(null, colonyId);
  const [state, formAction, isPending] = useActionState(
    createEventWithColonyId,
    {},
  );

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
        <label className="text-sm font-medium" htmlFor="event-title">
          Titre
        </label>
        <input
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="event-title"
          name="title"
          placeholder="Raid mécanoïde, recrutement, pénurie..."
          required
          type="text"
        />
        <FieldError message={state.fieldErrors?.title?.[0]} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="event-type">
            Type
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue="other"
            id="event-type"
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
          <label className="text-sm font-medium" htmlFor="event-severity">
            Importance
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue="info"
            id="event-severity"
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
          <label className="text-sm font-medium" htmlFor="event-date">
            Date
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={getDateTimeLocalValue()}
            id="event-date"
            name="eventDate"
            required
            type="datetime-local"
          />
          <FieldError message={state.fieldErrors?.eventDate?.[0]} />
        </div>

        <div className="space-y-1">
          <label
            className="text-sm font-medium"
            htmlFor="event-related-colonist"
          >
            Colon lié
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue=""
            id="event-related-colonist"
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
        <label className="text-sm font-medium" htmlFor="event-notes">
          Notes
        </label>
        <textarea
          className="bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
          id="event-notes"
          name="notes"
          placeholder="Impact sur la colonie, décision prise, points à suivre..."
        />
        <FieldError message={state.fieldErrors?.notes?.[0]} />
      </div>

      <button
        className="bg-primary text-primary-foreground w-full rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Ajout..." : "Ajouter l’événement"}
      </button>
    </form>
  );
}
