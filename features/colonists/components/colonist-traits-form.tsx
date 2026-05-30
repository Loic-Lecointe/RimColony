"use client";

import { useActionState } from "react";

import { createColonistTrait, deleteColonistTrait } from "../actions";

type TraitForForm = {
  id: string;
  name: string;
  description: string | null;
};

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-sm">{message}</p>;
}

export function ColonistTraitsForm({
  colonyId,
  colonistId,
  traits,
}: {
  colonyId: string;
  colonistId: string;
  traits: TraitForForm[];
}) {
  const createTraitWithIds = createColonistTrait.bind(
    null,
    colonyId,
    colonistId,
  );

  const [state, formAction, isPending] = useActionState(createTraitWithIds, {});

  return (
    <div className="space-y-6">
      {traits.length > 0 ? (
        <div className="grid gap-3">
          {traits.map((trait) => {
            const deleteTraitWithIds = deleteColonistTrait.bind(
              null,
              colonyId,
              colonistId,
              trait.id,
            );

            return (
              <div
                className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between"
                key={trait.id}
              >
                <div className="space-y-1">
                  <p className="font-medium">{trait.name}</p>
                  {trait.description ? (
                    <p className="text-muted-foreground text-sm">
                      {trait.description}
                    </p>
                  ) : null}
                </div>

                <form action={deleteTraitWithIds}>
                  <button
                    className="text-destructive hover:bg-destructive/10 rounded-md border px-3 py-2 text-sm font-medium"
                    type="submit"
                  >
                    Retirer
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
          Aucun trait renseigné pour ce colon.
        </div>
      )}

      <form action={formAction} className="space-y-4 rounded-xl border p-4">
        <div className="space-y-1">
          <h3 className="font-semibold">Ajouter un trait</h3>
          <p className="text-muted-foreground text-sm">
            Exemple : Travailleur acharné, Névrosé, Rapide, Gourmand...
          </p>
        </div>

        {state.error ? (
          <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm">
            {state.error}
          </div>
        ) : null}

        {state.success ? (
          <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
            {state.success}
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="trait-name">
              Nom du trait *
            </label>
            <input
              className="bg-background w-full rounded-md border px-3 py-2 text-sm"
              id="trait-name"
              name="name"
              placeholder="Travailleur acharné"
              required
              type="text"
            />
            <FieldError message={state.fieldErrors?.name?.[0]} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="trait-description">
              Description
            </label>
            <input
              className="bg-background w-full rounded-md border px-3 py-2 text-sm"
              id="trait-description"
              name="description"
              placeholder="Note optionnelle"
              type="text"
            />
            <FieldError message={state.fieldErrors?.description?.[0]} />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "Ajout..." : "Ajouter le trait"}
          </button>
        </div>
      </form>
    </div>
  );
}
