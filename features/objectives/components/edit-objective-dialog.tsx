"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { updateObjective, type ObjectiveFormState } from "../actions";
import {
  objectiveCategories,
  objectiveCategoryLabels,
  objectivePriorityLabels,
  objectivePriorityValues,
  objectiveStatusLabels,
  objectiveStatuses,
} from "../constants";

type ColonistOption = {
  id: string;
  name: string;
};

type ObjectiveForEdit = {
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

export function EditObjectiveDialog({
  colonyId,
  objective,
  colonists,
}: {
  colonyId: string;
  objective: ObjectiveForEdit;
  colonists: ColonistOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ObjectiveFormState>({});
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await updateObjective(
        colonyId,
        objective.id,
        {},
        formData,
      );

      setState(result);

      if (result.success) {
        router.refresh();
        setOpen(false);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="hover:bg-accent rounded-md border px-3 py-2 text-sm font-medium"
          onPointerDown={(event) => event.stopPropagation()}
          type="button"
        >
          Modifier
        </button>
      </DialogTrigger>

      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Modifier l’objectif</DialogTitle>
          <DialogDescription>
            Mets à jour le statut, la priorité, l’assignation ou les notes de
            cet objectif.
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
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
              htmlFor={`edit-title-${objective.id}`}
            >
              Titre
            </label>
            <input
              className="bg-background w-full rounded-md border px-3 py-2 text-sm"
              defaultValue={objective.title}
              id={`edit-title-${objective.id}`}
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
                htmlFor={`edit-category-${objective.id}`}
              >
                Catégorie
              </label>
              <select
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.category}
                id={`edit-category-${objective.id}`}
                name="category"
              >
                {objectiveCategories.map((category) => (
                  <option key={category} value={category}>
                    {objectiveCategoryLabels[category]}
                  </option>
                ))}
              </select>
              <FieldError message={state.fieldErrors?.category?.[0]} />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`edit-status-${objective.id}`}
              >
                Statut
              </label>
              <select
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.status}
                id={`edit-status-${objective.id}`}
                name="status"
              >
                {objectiveStatuses.map((status) => (
                  <option key={status} value={status}>
                    {objectiveStatusLabels[status]}
                  </option>
                ))}
              </select>
              <FieldError message={state.fieldErrors?.status?.[0]} />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`edit-priority-${objective.id}`}
              >
                Priorité
              </label>
              <select
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={String(objective.priority)}
                id={`edit-priority-${objective.id}`}
                name="priority"
              >
                {objectivePriorityValues.map((priority) => (
                  <option key={priority} value={priority}>
                    {objectivePriorityLabels[priority]}
                  </option>
                ))}
              </select>
              <FieldError message={state.fieldErrors?.priority?.[0]} />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`edit-assignedColonistId-${objective.id}`}
              >
                Assigné à
              </label>
              <select
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.assignedColonistId ?? ""}
                id={`edit-assignedColonistId-${objective.id}`}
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
                htmlFor={`edit-dueYear-${objective.id}`}
              >
                Année limite
              </label>
              <input
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.dueYear ?? ""}
                id={`edit-dueYear-${objective.id}`}
                min={0}
                name="dueYear"
                type="number"
              />
              <FieldError message={state.fieldErrors?.dueYear?.[0]} />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-medium"
                htmlFor={`edit-dueDay-${objective.id}`}
              >
                Jour limite
              </label>
              <input
                className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                defaultValue={objective.dueDay ?? ""}
                id={`edit-dueDay-${objective.id}`}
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
              htmlFor={`edit-description-${objective.id}`}
            >
              Description
            </label>
            <textarea
              className="bg-background min-h-28 w-full rounded-md border px-3 py-2 text-sm"
              defaultValue={objective.description ?? ""}
              id={`edit-description-${objective.id}`}
              name="description"
              placeholder="Détails, blocage, raison de l’objectif..."
            />
            <FieldError message={state.fieldErrors?.description?.[0]} />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <button
                className="hover:bg-accent rounded-md border px-4 py-2 text-sm font-medium"
                onPointerDown={(event) => event.stopPropagation()}
                type="button"
              >
                Annuler
              </button>
            </DialogClose>

            <button
              className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
              disabled={isPending}
              onPointerDown={(event) => event.stopPropagation()}
              type="submit"
            >
              {isPending ? "Enregistrement..." : "Enregistrer"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
