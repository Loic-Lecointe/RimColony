"use client";

import { useActionState } from "react";

import { createResource } from "../actions";
import { resourceCategories, resourceCategoryLabels } from "../constants";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-xs">{message}</p>;
}

export function CreateResourceForm({ colonyId }: { colonyId: string }) {
  const createResourceWithColonyId = createResource.bind(null, colonyId);
  const [state, formAction, isPending] = useActionState(
    createResourceWithColonyId,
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

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="name">
            Nom
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="name"
            name="name"
            placeholder="Repas emballés"
            required
            type="text"
          />
          <FieldError message={state.fieldErrors?.name?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="category">
            Catégorie
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue="food"
            id="category"
            name="category"
          >
            {resourceCategories.map((category) => (
              <option key={category} value={category}>
                {resourceCategoryLabels[category]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.category?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="unit">
            Unité
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="unit"
            name="unit"
            placeholder="unités, repas, piles..."
            type="text"
          />
          <FieldError message={state.fieldErrors?.unit?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="quantity">
            Quantité
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={0}
            id="quantity"
            min={0}
            name="quantity"
            required
            type="number"
          />
          <FieldError message={state.fieldErrors?.quantity?.[0]} />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="criticalThreshold">
            Seuil critique
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={0}
            id="criticalThreshold"
            min={0}
            name="criticalThreshold"
            required
            type="number"
          />
          <FieldError message={state.fieldErrors?.criticalThreshold?.[0]} />
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="notes">
            Notes
          </label>
          <textarea
            className="bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
            id="notes"
            name="notes"
            placeholder="Utilisation, priorité, zone de stockage..."
          />
          <FieldError message={state.fieldErrors?.notes?.[0]} />
        </div>
      </div>

      <button
        className="bg-primary text-primary-foreground w-full rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Ajout..." : "Ajouter la ressource"}
      </button>
    </form>
  );
}
