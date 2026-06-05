"use client";

import { useActionState } from "react";

import { createResearchItem } from "../actions";
import {
  researchCategories,
  researchCategoryLabels,
  researchPriorityLabels,
  researchPriorityValues,
  researchStatusLabels,
  researchStatuses,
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

export function CreateResearchForm({
  colonyId,
  colonists,
}: {
  colonyId: string;
  colonists: ColonistOption[];
}) {
  const createResearchWithColonyId = createResearchItem.bind(null, colonyId);
  const [state, formAction, isPending] = useActionState(
    createResearchWithColonyId,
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
        <label className="text-sm font-medium" htmlFor="name">
          Recherche
        </label>
        <input
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          id="name"
          name="name"
          placeholder="Batteries"
          required
          type="text"
        />
        <FieldError message={state.fieldErrors?.name?.[0]} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="category">
            Catégorie
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue="production"
            id="category"
            name="category"
          >
            {researchCategories.map((category) => (
              <option key={category} value={category}>
                {researchCategoryLabels[category]}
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
            {researchStatuses.map((status) => (
              <option key={status} value={status}>
                {researchStatusLabels[status]}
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
            {researchPriorityValues.map((priority) => (
              <option key={priority} value={priority}>
                {researchPriorityLabels[priority]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.priority?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="progress">
            Progression %
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={0}
            id="progress"
            max={100}
            min={0}
            name="progress"
            type="number"
          />
          <FieldError message={state.fieldErrors?.progress?.[0]} />
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="assignedColonistId">
            Chercheur assigné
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
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="notes">
          Notes
        </label>
        <textarea
          className="bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
          id="notes"
          name="notes"
          placeholder="Pourquoi cette recherche est importante..."
        />
        <FieldError message={state.fieldErrors?.notes?.[0]} />
      </div>

      <button
        className="bg-primary text-primary-foreground w-full rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Ajout..." : "Ajouter la recherche"}
      </button>
    </form>
  );
}
