"use client";

import type { Route } from "next";
import Link from "next/link";
import { useActionState } from "react";

import { createColonist } from "../actions";
import {
  colonistRoleLabels,
  colonistRoles,
  colonistStatusLabels,
  colonistStatuses,
  combatRoleLabels,
  combatRoles,
} from "../constants";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-sm">{message}</p>;
}

export function CreateColonistForm({ colonyId }: { colonyId: string }) {
  const createColonistWithColonyId = createColonist.bind(null, colonyId);
  const [state, formAction, isPending] = useActionState(
    createColonistWithColonyId,
    {},
  );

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
            Nom du colon *
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="name"
            name="name"
            placeholder="Nora"
            required
            type="text"
          />
          <FieldError message={state.fieldErrors?.name?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="nickname">
            Surnom
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="nickname"
            name="nickname"
            placeholder="Doc"
            type="text"
          />
          <FieldError message={state.fieldErrors?.nickname?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="biologicalAge">
            Âge biologique
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="biologicalAge"
            min={0}
            name="biologicalAge"
            placeholder="32"
            type="number"
          />
          <FieldError message={state.fieldErrors?.biologicalAge?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="role">
            Rôle principal
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue=""
            id="role"
            name="role"
          >
            <option value="">Non défini</option>
            {colonistRoles.map((role) => (
              <option key={role} value={role}>
                {colonistRoleLabels[role]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.role?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="status">
            Statut
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue="alive"
            id="status"
            name="status"
          >
            {colonistStatuses.map((status) => (
              <option key={status} value={status}>
                {colonistStatusLabels[status]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.status?.[0]} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="combatRole">
            Rôle de combat
          </label>
          <select
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue=""
            id="combatRole"
            name="combatRole"
          >
            <option value="">Non défini</option>
            {combatRoles.map((combatRole) => (
              <option key={combatRole} value={combatRole}>
                {combatRoleLabels[combatRole]}
              </option>
            ))}
          </select>
          <FieldError message={state.fieldErrors?.combatRole?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="childhoodBackstory">
            Backstory enfance
          </label>
          <textarea
            className="bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
            id="childhoodBackstory"
            name="childhoodBackstory"
            placeholder="Origine, passé ou contexte d’enfance..."
          />
          <FieldError message={state.fieldErrors?.childhoodBackstory?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="adulthoodBackstory">
            Backstory adulte
          </label>
          <textarea
            className="bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
            id="adulthoodBackstory"
            name="adulthoodBackstory"
            placeholder="Métier, passé adulte, spécialisation..."
          />
          <FieldError message={state.fieldErrors?.adulthoodBackstory?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="incapableOf">
            Incapable de
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            id="incapableOf"
            name="incapableOf"
            placeholder="Ex : Violence, social, nettoyage..."
            type="text"
          />
          <FieldError message={state.fieldErrors?.incapableOf?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="healthNotes">
            Notes de santé
          </label>
          <textarea
            className="bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
            id="healthNotes"
            name="healthNotes"
            placeholder="Blessures, précautions, opérations..."
          />
          <FieldError message={state.fieldErrors?.healthNotes?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="moodNotes">
            Notes d’humeur
          </label>
          <textarea
            className="bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
            id="moodNotes"
            name="moodNotes"
            placeholder="Risques mentaux, humeur, besoins sensibles..."
          />
          <FieldError message={state.fieldErrors?.moodNotes?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="gearNotes">
            Équipement
          </label>
          <textarea
            className="bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
            id="gearNotes"
            name="gearNotes"
            placeholder="Arme, armure, rôle défensif, équipement important..."
          />
          <FieldError message={state.fieldErrors?.gearNotes?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="personalNotes">
            Notes personnelles
          </label>
          <textarea
            className="bg-background min-h-20 w-full rounded-md border px-3 py-2 text-sm"
            id="personalNotes"
            name="personalNotes"
            placeholder="Historique, rôle dans la colonie, conseils..."
          />
          <FieldError message={state.fieldErrors?.personalNotes?.[0]} />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          className="hover:bg-accent rounded-md border px-4 py-2 text-center text-sm font-medium"
          href={`/colonies/${colonyId}/colonists` as Route}
        >
          Annuler
        </Link>

        <button
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Création..." : "Créer le colon"}
        </button>
      </div>
    </form>
  );
}
