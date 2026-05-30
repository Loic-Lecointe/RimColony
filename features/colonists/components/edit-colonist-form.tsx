"use client";

import type { Route } from "next";
import Link from "next/link";
import { useActionState } from "react";

import { updateColonist } from "../actions";
import {
  colonistRoleLabels,
  colonistRoles,
  colonistStatusLabels,
  colonistStatuses,
} from "../constants";

type ColonistForForm = {
  id: string;
  colonyId: string;
  name: string;
  nickname: string | null;
  biologicalAge: number | null;
  role: string | null;
  status: string;
  healthNotes: string | null;
  personalNotes: string | null;
};

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-sm">{message}</p>;
}

export function EditColonistForm({ colonist }: { colonist: ColonistForForm }) {
  const updateColonistWithIds = updateColonist.bind(
    null,
    colonist.colonyId,
    colonist.id,
  );

  const [state, formAction, isPending] = useActionState(
    updateColonistWithIds,
    {},
  );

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
            Nom du colon *
          </label>
          <input
            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colonist.name}
            id="name"
            name="name"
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
            defaultValue={colonist.nickname ?? ""}
            id="nickname"
            name="nickname"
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
            defaultValue={colonist.biologicalAge ?? ""}
            id="biologicalAge"
            min={0}
            name="biologicalAge"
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
            defaultValue={colonist.role ?? ""}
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
            defaultValue={colonist.status}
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

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="healthNotes">
            Notes de santé
          </label>
          <textarea
            className="bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colonist.healthNotes ?? ""}
            id="healthNotes"
            name="healthNotes"
          />
          <FieldError message={state.fieldErrors?.healthNotes?.[0]} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className="text-sm font-medium" htmlFor="personalNotes">
            Notes personnelles
          </label>
          <textarea
            className="bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
            defaultValue={colonist.personalNotes ?? ""}
            id="personalNotes"
            name="personalNotes"
          />
          <FieldError message={state.fieldErrors?.personalNotes?.[0]} />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          className="hover:bg-accent rounded-md border px-4 py-2 text-center text-sm font-medium"
          href={
            `/colonies/${colonist.colonyId}/colonists/${colonist.id}` as Route
          }
        >
          Retour à la fiche
        </Link>

        <button
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Enregistrement..." : "Enregistrer la fiche"}
        </button>
      </div>
    </form>
  );
}
