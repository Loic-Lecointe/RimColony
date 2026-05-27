"use client";

import Link from "next/link";
import type { Route } from "next";
import { useActionState } from "react";

import { createColony } from "../actions";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-sm">{message}</p>;
}

export function CreateColonyForm() {
  const [state, formAction, isPending] = useActionState(createColony, {});

  return (
    <form action={formAction} className="space-y-6">
      {state.error ? (
        <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm">
          {state.error}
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
            id="name"
            name="name"
            placeholder="Bastion Cendre"
            required
            type="text"
          />
          <FieldError message={state.fieldErrors?.name?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="biome">
            Biome
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="biome"
            name="biome"
            placeholder="Désert extrême"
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
            id="difficulty"
            name="difficulty"
            placeholder="Strive to Survive"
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
            id="storyteller"
            name="storyteller"
            placeholder="Cassandra Classic"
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
            id="currentYear"
            min={0}
            name="currentYear"
            placeholder="5503"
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
            id="currentDay"
            min={0}
            name="currentDay"
            placeholder="12"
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
            id="mainGoal"
            name="mainGoal"
            placeholder="Survivre deux ans et construire une base autonome."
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
            id="description"
            name="description"
            placeholder="Notes générales sur cette run..."
          />
          <FieldError message={state.fieldErrors?.description?.[0]} />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          className="hover:bg-accent rounded-md border px-4 py-2 text-center text-sm font-medium"
          href={"/dashboard" as Route}
        >
          Annuler
        </Link>

        <button
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Création..." : "Créer la colonie"}
        </button>
      </div>
    </form>
  );
}
