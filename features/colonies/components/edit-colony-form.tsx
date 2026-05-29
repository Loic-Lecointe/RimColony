"use client";

import type { Route } from "next";
import Link from "next/link";
import { useActionState } from "react";

import { colonyStatusLabels, colonyStatuses } from "../constants";
import { updateColony } from "../actions";

type ColonyForForm = {
  id: string;
  name: string;
  biome: string | null;
  storyteller: string | null;
  difficulty: string | null;
  currentDay: number | null;
  currentYear: number | null;
  status: string;
  mainGoal: string | null;
  description: string | null;
};

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-sm">{message}</p>;
}

export function EditColonyForm({ colony }: { colony: ColonyForForm }) {
  const updateColonyWithId = updateColony.bind(null, colony.id);
  const [state, formAction, isPending] = useActionState(updateColonyWithId, {});

  return (
    <form action={formAction} className="space-y-6">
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
        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="name">
            Nom de la colonie *
          </label>
          <input
            autoComplete="off"
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.name}
            id="name"
            name="name"
            required
            type="text"
          />
          <FieldError message={state.fieldErrors?.name?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="status">
            Statut
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.status}
            id="status"
            name="status"
          >
            {colonyStatuses.map((status) => (
              <option key={status} value={status}>
                {colonyStatusLabels[status]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.status?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="biome">
            Biome
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.biome ?? ""}
            id="biome"
            name="biome"
            type="text"
          />
          <FieldError message={state.fieldErrors?.biome?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="difficulty">
            Difficulté
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.difficulty ?? ""}
            id="difficulty"
            name="difficulty"
            type="text"
          />
          <FieldError message={state.fieldErrors?.difficulty?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="storyteller">
            Narrateur
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.storyteller ?? ""}
            id="storyteller"
            name="storyteller"
            type="text"
          />
          <FieldError message={state.fieldErrors?.storyteller?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="currentYear">
            Année actuelle
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.currentYear ?? ""}
            id="currentYear"
            min={0}
            name="currentYear"
            type="number"
          />
          <FieldError message={state.fieldErrors?.currentYear?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="currentDay">
            Jour actuel
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.currentDay ?? ""}
            id="currentDay"
            min={0}
            name="currentDay"
            type="number"
          />
          <FieldError message={state.fieldErrors?.currentDay?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="mainGoal">
            Objectif principal
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.mainGoal ?? ""}
            id="mainGoal"
            name="mainGoal"
            type="text"
          />
          <FieldError message={state.fieldErrors?.mainGoal?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="description">
            Description
          </label>
          <textarea
            className="bg-background min-h-28 w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colony.description ?? ""}
            id="description"
            name="description"
          />
          <FieldError message={state.fieldErrors?.description?.[0]} />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          className="hover:bg-accent rounded-md border px-4 py-2 text-center text-sm font-medium"
          href={`/colonies/${colony.id}` as Route}
        >
          Annuler
        </Link>

        <button
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
