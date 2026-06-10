"use client";

import { useActionState } from "react";

import {
  deleteObjective,
  updateObjective,
  updateObjectiveStatus,
} from "../actions";
import {
  objectiveCategories,
  objectiveCategoryLabels,
  objectivePriorityLabels,
  objectivePriorityValues,
  objectiveStatusLabels,
  objectiveStatuses,
  type ObjectiveCategoryValue,
  type ObjectivePriorityValue,
  type ObjectiveStatusValue,
} from "../constants";

type ColonistOption = {
  id: string;
  name: string;
};

type ObjectiveForCard = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  priority: number;
  dueDay: number | null;
  dueYear: number | null;
  completedAt: Date | null;
  assignedColonistId: string | null;
  assignedColonist: {
    id: string;
    name: string;
  } | null;
};

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-xs">{message}</p>;
}

function getStatusClassName(status: ObjectiveStatusValue) {
  switch (status) {
    case "completed":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-500";
    case "inProgress":
      return "border-blue-500/40 bg-blue-500/10 text-blue-500";
    case "blocked":
      return "border-destructive/40 bg-destructive/10 text-destructive";
    case "cancelled":
      return "border-muted bg-muted/40 text-muted-foreground";
    case "planned":
      return "border-border bg-background text-muted-foreground";
  }
}

const statusTransitions: Record<
  ObjectiveStatusValue,
  { label: string; status: ObjectiveStatusValue }[]
> = {
  planned: [
    {
      label: "Démarrer",
      status: "inProgress",
    },
    {
      label: "Bloquer",
      status: "blocked",
    },
    {
      label: "Terminer",
      status: "completed",
    },
  ],
  inProgress: [
    {
      label: "Remettre à faire",
      status: "planned",
    },
    {
      label: "Bloquer",
      status: "blocked",
    },
    {
      label: "Terminer",
      status: "completed",
    },
  ],
  blocked: [
    {
      label: "Reprendre",
      status: "inProgress",
    },
    {
      label: "Remettre à faire",
      status: "planned",
    },
    {
      label: "Annuler",
      status: "cancelled",
    },
  ],
  completed: [
    {
      label: "Réouvrir",
      status: "inProgress",
    },
  ],
  cancelled: [
    {
      label: "Réactiver",
      status: "planned",
    },
  ],
};

export function ObjectiveCard({
  colonyId,
  objective,
  colonists,
}: {
  colonyId: string;
  objective: ObjectiveForCard;
  colonists: ColonistOption[];
}) {
  const updateObjectiveWithIds = updateObjective.bind(
    null,
    colonyId,
    objective.id,
  );

  const deleteObjectiveWithIds = deleteObjective.bind(
    null,
    colonyId,
    objective.id,
  );

  const [state, formAction, isPending] = useActionState(
    updateObjectiveWithIds,
    {},
  );

  const status = objective.status as ObjectiveStatusValue;
  const category = objective.category as ObjectiveCategoryValue;
  const priority = String(objective.priority) as ObjectivePriorityValue;
  const availableTransitions = statusTransitions[status];

  return (
    <article className="bg-card rounded-2xl border p-4 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClassName(
                status,
              )}`}
            >
              {objectiveStatusLabels[status]}
            </span>

            <span className="text-muted-foreground rounded-full border px-2.5 py-1 text-xs">
              {objectiveCategoryLabels[category]}
            </span>

            <span className="text-muted-foreground rounded-full border px-2.5 py-1 text-xs">
              {objectivePriorityLabels[priority]}
            </span>
          </div>

          <h3 className="text-lg font-semibold">{objective.title}</h3>

          {objective.description ? (
            <p className="text-muted-foreground text-sm">
              {objective.description}
            </p>
          ) : null}

          <div className="text-muted-foreground flex flex-wrap gap-2 text-xs">
            <span>
              Assigné : {objective.assignedColonist?.name ?? "personne"}
            </span>

            {objective.dueYear || objective.dueDay ? (
              <span>
                Échéance : année {objective.dueYear ?? "?"}, jour{" "}
                {objective.dueDay ?? "?"}
              </span>
            ) : null}
          </div>
        </div>

        <form action={deleteObjectiveWithIds}>
          <button
            className="border-destructive/40 text-destructive hover:bg-destructive/10 rounded-md border px-3 py-2 text-sm font-medium"
            type="submit"
          >
            Supprimer
          </button>
        </form>
      </div>

      {availableTransitions.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {availableTransitions.map((transition) => {
            const updateStatusWithIds = updateObjectiveStatus.bind(
              null,
              colonyId,
              objective.id,
            );

            return (
              <form action={updateStatusWithIds} key={transition.status}>
                <input name="status" type="hidden" value={transition.status} />
                <button
                  className="hover:bg-accent rounded-md border px-3 py-1.5 text-xs font-medium"
                  type="submit"
                >
                  {transition.label}
                </button>
              </form>
            );
          })}
        </div>
      ) : null}

      <details className="mt-4 rounded-xl border p-3">
        <summary className="cursor-pointer text-sm font-medium">
          Modifier l’objectif
        </summary>

        <form action={formAction} className="mt-4 space-y-4">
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
            <label
              className="text-sm font-medium"
              htmlFor={`title-${objective.id}`}
            >
              Titre
            </label>
            <input
              className="bg-background w-full rounded-md border px-3 py-2 text-sm"
              defaultValue={objective.title}
              id={`title-${objective.id}`}
              name="title"
              required
              type="text"
            />
            <FieldError message={state.fieldErrors?.title?.[0]} />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`category-${objective.id}`}
              >
                Catégorie
              </label>
              <select
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.category}
                id={`category-${objective.id}`}
                name="category"
              >
                {objectiveCategories.map((item) => (
                  <option key={item} value={item}>
                    {objectiveCategoryLabels[item]}
                  </option>
                ))}
              </select>
              <FieldError message={state.fieldErrors?.category?.[0]} />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`status-${objective.id}`}
              >
                Statut
              </label>
              <select
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.status}
                id={`status-${objective.id}`}
                name="status"
              >
                {objectiveStatuses.map((item) => (
                  <option key={item} value={item}>
                    {objectiveStatusLabels[item]}
                  </option>
                ))}
              </select>
              <FieldError message={state.fieldErrors?.status?.[0]} />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`priority-${objective.id}`}
              >
                Priorité
              </label>
              <select
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={String(objective.priority)}
                id={`priority-${objective.id}`}
                name="priority"
              >
                {objectivePriorityValues.map((item) => (
                  <option key={item} value={item}>
                    {objectivePriorityLabels[item]}
                  </option>
                ))}
              </select>
              <FieldError message={state.fieldErrors?.priority?.[0]} />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`assignedColonistId-${objective.id}`}
              >
                Assigné à
              </label>
              <select
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.assignedColonistId ?? ""}
                id={`assignedColonistId-${objective.id}`}
                name="assignedColonistId"
              >
                <option value="">Non assigné</option>
                {colonists.map((colonist) => (
                  <option key={colonist.id} value={colonist.id}>
                    {colonist.name}
                  </option>
                ))}
              </select>
              <FieldError
                message={state.fieldErrors?.assignedColonistId?.[0]}
              />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`dueYear-${objective.id}`}
              >
                Année limite
              </label>
              <input
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.dueYear ?? ""}
                id={`dueYear-${objective.id}`}
                min={0}
                name="dueYear"
                type="number"
              />
              <FieldError message={state.fieldErrors?.dueYear?.[0]} />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`dueDay-${objective.id}`}
              >
                Jour limite
              </label>
              <input
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.dueDay ?? ""}
                id={`dueDay-${objective.id}`}
                min={0}
                name="dueDay"
                type="number"
              />
              <FieldError message={state.fieldErrors?.dueDay?.[0]} />
            </div>
          </div>

          <div className="space-y-1">
            <label
              className="text-sm font-medium"
              htmlFor={`description-${objective.id}`}
            >
              Description
            </label>
            <textarea
              className="bg-background min-h-24 w-full rounded-md border px-3 py-2 text-sm"
              defaultValue={objective.description ?? ""}
              id={`description-${objective.id}`}
              name="description"
            />
            <FieldError message={state.fieldErrors?.description?.[0]} />
          </div>

          <button
            className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "Enregistrement..." : "Enregistrer"}
          </button>
        </form>
      </details>
    </article>
  );
}
