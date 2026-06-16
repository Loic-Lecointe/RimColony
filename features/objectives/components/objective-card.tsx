"use client";

import { useTransition } from "react";

import { useRouter } from "next/navigation";

import { deleteObjective, updateObjectiveStatus } from "../actions";
import {
  objectiveCategoryLabels,
  objectivePriorityLabels,
  objectiveStatusLabels,
  type ObjectiveCategoryValue,
  type ObjectivePriorityValue,
  type ObjectiveStatusValue,
} from "../constants";
import { EditObjectiveDialog } from "./edit-objective-dialog";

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
      label: "À faire",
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
      label: "À faire",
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

function stopDrag(event: React.PointerEvent<HTMLElement>) {
  event.stopPropagation();
}

export function ObjectiveCard({
  colonyId,
  objective,
  colonists,
}: {
  colonyId: string;
  objective: ObjectiveForCard;
  colonists: ColonistOption[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const status = objective.status as ObjectiveStatusValue;
  const category = objective.category as ObjectiveCategoryValue;
  const priority = String(objective.priority) as ObjectivePriorityValue;
  const availableTransitions = statusTransitions[status];

  function handleStatusChange(nextStatus: ObjectiveStatusValue) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("status", nextStatus);

      await updateObjectiveStatus(colonyId, objective.id, formData);
      router.refresh();
    });
  }

  function handleDelete() {
    startTransition(async () => {
      await deleteObjective(colonyId, objective.id);
      router.refresh();
    });
  }

  return (
    <article className="bg-card hover:border-primary/40 rounded-2xl border p-4 shadow-sm transition">
      <div className="space-y-3">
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

        <div>
          <h3 className="line-clamp-2 text-base font-semibold">
            {objective.title}
          </h3>

          {objective.description ? (
            <p className="text-muted-foreground mt-1 line-clamp-3 text-sm">
              {objective.description}
            </p>
          ) : null}
        </div>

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

        {availableTransitions.length > 0 ? (
          <div
            className="flex flex-wrap gap-2 border-t pt-3"
            data-no-dnd="true"
            onPointerDown={stopDrag}
          >
            {availableTransitions.map((transition) => (
              <button
                className="hover:bg-accent rounded-md border px-2.5 py-1.5 text-xs font-medium disabled:opacity-50"
                disabled={isPending}
                key={transition.status}
                onClick={() => handleStatusChange(transition.status)}
                type="button"
              >
                {transition.label}
              </button>
            ))}
          </div>
        ) : null}

        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
          data-no-dnd="true"
          onPointerDown={stopDrag}
        >
          <EditObjectiveDialog
            colonyId={colonyId}
            colonists={colonists}
            objective={objective}
          />

          <button
            className="border-destructive/40 text-destructive hover:bg-destructive/10 rounded-md border px-3 py-2 text-sm font-medium disabled:opacity-50"
            disabled={isPending}
            onClick={handleDelete}
            type="button"
          >
            {isPending ? "..." : "Supprimer"}
          </button>
        </div>
      </div>
    </article>
  );
}
