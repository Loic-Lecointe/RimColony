"use client";

import type { Route } from "next";
import Link from "next/link";
import { useActionState, useState } from "react";

import { createColonist } from "../actions";
import {
  colonistRoleLabels,
  colonistRoles,
  colonistStatusLabels,
  colonistStatuses,
  combatRoleLabels,
  combatRoles,
  passionLevelLabels,
  passionLevels,
  skillLabels,
  skillNames,
} from "../constants";

type CreateTab = "identity" | "skills" | "traits" | "notes";

const tabs: Array<{ id: CreateTab; label: string; description: string }> = [
  {
    id: "identity",
    label: "Identité",
    description: "Nom, rôle, statut et informations principales.",
  },
  {
    id: "skills",
    label: "Compétences",
    description: "Niveaux 0-20 et passions du colon.",
  },
  {
    id: "traits",
    label: "Traits",
    description: "Traits libres et petites notes contextuelles.",
  },
  {
    id: "notes",
    label: "Notes",
    description: "Backstories, incapacités, santé, humeur et équipement.",
  },
];

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-sm text-destructive">{message}</p>;
}

export function CreateColonistForm({
  colonyId,
  compact = false,
}: {
  colonyId: string;
  compact?: boolean;
}) {
  const createColonistWithColonyId = createColonist.bind(null, colonyId);
  const [state, formAction, isPending] = useActionState(
    createColonistWithColonyId,
    {},
  );
  const [activeTab, setActiveTab] = useState<CreateTab>("identity");

  return (
    <form action={formAction} className="flex h-full min-h-0 flex-col gap-4">
      {state.error ? (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      ) : null}

      <div className="grid shrink-0 gap-2 sm:grid-cols-4">
        {tabs.map((tab) => (
          <button
            className={
              activeTab === tab.id
                ? "rounded-2xl border border-primary/30 bg-primary px-4 py-3 text-left text-primary-foreground shadow-sm"
                : "rounded-2xl border bg-background px-4 py-3 text-left text-muted-foreground transition hover:bg-accent hover:text-foreground"
            }
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            type="button"
          >
            <span className="block text-sm font-bold">{tab.label}</span>
            <span className="hidden text-xs opacity-80 xl:block">
              {tab.description}
            </span>
          </button>
        ))}
      </div>

      <div className="app-scrollbar min-h-0 flex-1 overflow-auto rounded-3xl border bg-background/75 p-4 sm:p-5">
        <section hidden={activeTab !== "identity"}>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium" htmlFor="name">
                Nom du colon *
              </label>
              <input
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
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
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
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
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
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
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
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
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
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
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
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
          </div>
        </section>

        <section hidden={activeTab !== "skills"}>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {skillNames.map((skillName) => (
              <div className="rounded-2xl border bg-card/60 p-3" key={skillName}>
                <p className="font-medium">{skillLabels[skillName]}</p>
                <div className="mt-3 grid grid-cols-[90px_1fr] gap-3">
                  <div className="space-y-1">
                    <label
                      className="text-xs font-medium text-muted-foreground"
                      htmlFor={`${skillName}.level`}
                    >
                      Niveau
                    </label>
                    <input
                      className="w-full rounded-xl border bg-background px-2.5 py-2 text-sm"
                      defaultValue={0}
                      id={`${skillName}.level`}
                      max={20}
                      min={0}
                      name={`${skillName}.level`}
                      type="number"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      className="text-xs font-medium text-muted-foreground"
                      htmlFor={`${skillName}.passion`}
                    >
                      Passion
                    </label>
                    <select
                      className="w-full rounded-xl border bg-background px-2.5 py-2 text-sm"
                      defaultValue="none"
                      id={`${skillName}.passion`}
                      name={`${skillName}.passion`}
                    >
                      {passionLevels.map((passion) => (
                        <option key={passion} value={passion}>
                          {passionLevelLabels[passion]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section hidden={activeTab !== "traits"}>
          <div className="space-y-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                className="grid gap-3 rounded-2xl border bg-card/60 p-3 md:grid-cols-[220px_1fr]"
                key={index}
              >
                <div className="space-y-1">
                  <label
                    className="text-xs font-medium text-muted-foreground"
                    htmlFor={`traits.${index}.name`}
                  >
                    Trait {index + 1}
                  </label>
                  <input
                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                    id={`traits.${index}.name`}
                    name={`traits.${index}.name`}
                    placeholder="Travailleur acharné"
                    type="text"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    className="text-xs font-medium text-muted-foreground"
                    htmlFor={`traits.${index}.description`}
                  >
                    Description
                  </label>
                  <input
                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                    id={`traits.${index}.description`}
                    name={`traits.${index}.description`}
                    placeholder="Note optionnelle"
                    type="text"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section hidden={activeTab !== "notes"}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="childhoodBackstory">
                Backstory enfance
              </label>
              <textarea
                className="min-h-24 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                id="childhoodBackstory"
                name="childhoodBackstory"
                placeholder="Origine, passé ou contexte d’enfance..."
              />
              <FieldError message={state.fieldErrors?.childhoodBackstory?.[0]} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="adulthoodBackstory">
                Backstory adulte
              </label>
              <textarea
                className="min-h-24 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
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
                className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                id="incapableOf"
                name="incapableOf"
                placeholder="Ex : Violence, social, nettoyage..."
                type="text"
              />
              <FieldError message={state.fieldErrors?.incapableOf?.[0]} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="healthNotes">
                Santé
              </label>
              <textarea
                className="min-h-24 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                id="healthNotes"
                name="healthNotes"
                placeholder="Blessures, précautions, opérations..."
              />
              <FieldError message={state.fieldErrors?.healthNotes?.[0]} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="moodNotes">
                Humeur
              </label>
              <textarea
                className="min-h-24 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                id="moodNotes"
                name="moodNotes"
                placeholder="Risques mentaux, humeur, besoins sensibles..."
              />
              <FieldError message={state.fieldErrors?.moodNotes?.[0]} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="gearNotes">
                Équipement
              </label>
              <textarea
                className="min-h-24 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                id="gearNotes"
                name="gearNotes"
                placeholder="Arme, armure, rôle défensif..."
              />
              <FieldError message={state.fieldErrors?.gearNotes?.[0]} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="personalNotes">
                Notes personnelles
              </label>
              <textarea
                className="min-h-24 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                id="personalNotes"
                name="personalNotes"
                placeholder="Historique, conseils, précautions..."
              />
              <FieldError message={state.fieldErrors?.personalNotes?.[0]} />
            </div>
          </div>
        </section>
      </div>

      <div className="flex shrink-0 flex-col gap-3 rounded-2xl border bg-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Les compétences et traits sont créés en même temps que le colon.
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
          {!compact ? (
            <Link
              className="rounded-xl border bg-background px-4 py-2.5 text-center text-sm font-semibold transition hover:bg-accent"
              href={`/colonies/${colonyId}/colonists` as Route}
            >
              Annuler
            </Link>
          ) : null}
          <button
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm disabled:opacity-60"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "Création..." : "Créer le colon"}
          </button>
        </div>
      </div>
    </form>
  );
}
