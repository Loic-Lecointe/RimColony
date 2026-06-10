"use client";

import { useActionState } from "react";

import { createObjective } from "../actions";
import {
  objectiveCategories,
  objectiveCategoryLabels,
  objectivePriorityLabels,
  objectivePriorityValues,
  objectiveStatusLabels,
  objectiveStatuses,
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

export function CreateObjectiveForm({
  colonyId,
  colonists,
}: {
  colonyId: string;
  colonists: ColonistOption[];
}) {
  const createObjectiveWithColonyId = createObjective.bind(null, colonyId);
  const [state, formAction, isPending] = useActionState(
    createObjectiveWithColonyId,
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
        <label className="text-sm font-medium" htmlFor="title">
          Objectif
        </label>
        <input
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="title"
          name="title"
          placeholder="Construire une infirmerie"
          required
          type="text"
        />
        <FieldError message={state.fieldErrors?.title?.[0]} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="category">
            Catégorie
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue="survival"
            id="category"
            name="category"
          >
            {objectiveCategories.map((category) => (
              <option key={category} value={category}>
                {objectiveCategoryLabels[category]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.category?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="status">
            Statut
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue="planned"
            id="status"
            name="status"
          >
            {objectiveStatuses.map((status) => (
              <option key={status} value={status}>
                {objectiveStatusLabels[status]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.status?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="priority">
            Priorité
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue="3"
            id="priority"
            name="priority"
          >
            {objectivePriorityValues.map((priority) => (
              <option key={priority} value={priority}>
                {objectivePriorityLabels[priority]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.priority?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="assignedColonistId">
            Colon assigné
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue=""
            id="assignedColonistId"
            name="assignedColonistId"
          >
            <option value="">Non assigné</option>
            {colonists.map((colonist) => (
              <option key={colonist.id} value={colonist.id}>
                {colonist.name}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.assignedColonistId?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="dueYear">
            Année limite
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="dueYear"
            min={0}
            name="dueYear"
            type="number"
          />
          <FieldError message={state.fieldErrors?.dueYear?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="dueDay">
            Jour limite
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="dueDay"
            min={0}
            name="dueDay"
            type="number"
          />
          <FieldError message={state.fieldErrors?.dueDay?.[0]} />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="description">
          Description
        </label>
        <textarea
          className="bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
          id="description"
          name="description"
          placeholder="Pourquoi cet objectif est important..."
        />
        <FieldError message={state.fieldErrors?.description?.[0]} />
      </div>

      <button
        className="bg-primary text-primary-foreground w-full rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Ajout..." : "Ajouter l’objectif"}
      </button>
    </form>
  );
}
