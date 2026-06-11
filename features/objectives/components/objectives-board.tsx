"use client";

import { useMemo, useState, useTransition } from "react";

import {
  closestCorners,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useRouter } from "next/navigation";

import { reorderObjectives } from "../actions";
import { objectiveStatusLabels, type ObjectiveStatusValue } from "../constants";
import { ObjectiveCard } from "./objective-card";

type ColonistOption = {
  id: string;
  name: string;
};

type ObjectiveForBoard = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  priority: number;
  sortOrder: number;
  dueDay: number | null;
  dueYear: number | null;
  completedAt: Date | null;
  assignedColonistId: string | null;
  assignedColonist: {
    id: string;
    name: string;
  } | null;
};

const boardStatuses: ObjectiveStatusValue[] = [
  "planned",
  "inProgress",
  "blocked",
  "completed",
  "cancelled",
];

function getColumnId(status: ObjectiveStatusValue) {
  return `column:${status}`;
}

function getColumnStatusFromId(id: string): ObjectiveStatusValue | null {
  if (!id.startsWith("column:")) {
    return null;
  }

  const status = id.replace("column:", "");

  return boardStatuses.includes(status as ObjectiveStatusValue)
    ? (status as ObjectiveStatusValue)
    : null;
}

function getColumnClassName(status: ObjectiveStatusValue) {
  switch (status) {
    case "planned":
      return "border-border bg-muted/20";
    case "inProgress":
      return "border-blue-500/30 bg-blue-500/5";
    case "blocked":
      return "border-destructive/30 bg-destructive/5";
    case "completed":
      return "border-emerald-500/30 bg-emerald-500/5";
    case "cancelled":
      return "border-muted bg-muted/30";
  }
}

function getEmptyMessage(status: ObjectiveStatusValue) {
  switch (status) {
    case "planned":
      return "Aucun objectif à faire.";
    case "inProgress":
      return "Aucun objectif en cours.";
    case "blocked":
      return "Aucun objectif bloqué.";
    case "completed":
      return "Aucun objectif terminé.";
    case "cancelled":
      return "Aucun objectif annulé.";
  }
}

function sortObjectives(objectives: ObjectiveForBoard[]) {
  return [...objectives].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }

    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }

    return a.title.localeCompare(b.title);
  });
}

function getObjectivesByStatus(objectives: ObjectiveForBoard[]) {
  return boardStatuses.map((status) => ({
    status,
    objectives: sortObjectives(
      objectives.filter((objective) => objective.status === status),
    ),
  }));
}

function normalizeSortOrders(objectives: ObjectiveForBoard[]) {
  return getObjectivesByStatus(objectives).flatMap((column) =>
    column.objectives.map((objective, index) => ({
      ...objective,
      status: column.status,
      sortOrder: index,
    })),
  );
}

function getNextObjectivesAfterDrag({
  objectives,
  activeId,
  overId,
}: {
  objectives: ObjectiveForBoard[];
  activeId: string;
  overId: string;
}) {
  const activeObjective = objectives.find(
    (objective) => objective.id === activeId,
  );

  if (!activeObjective) {
    return null;
  }

  const overColumnStatus = getColumnStatusFromId(overId);
  const overObjective = objectives.find((objective) => objective.id === overId);

  const targetStatus =
    overColumnStatus ??
    (overObjective?.status as ObjectiveStatusValue | undefined);

  if (!targetStatus) {
    return null;
  }

  const sourceStatus = activeObjective.status as ObjectiveStatusValue;

  if (sourceStatus === targetStatus && activeId === overId) {
    return null;
  }

  if (sourceStatus === targetStatus && overObjective) {
    const currentColumnObjectives = sortObjectives(
      objectives.filter((objective) => objective.status === sourceStatus),
    );

    const oldIndex = currentColumnObjectives.findIndex(
      (objective) => objective.id === activeId,
    );

    const newIndex = currentColumnObjectives.findIndex(
      (objective) => objective.id === overId,
    );

    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
      return null;
    }

    const reorderedColumn = arrayMove(
      currentColumnObjectives,
      oldIndex,
      newIndex,
    );

    const otherObjectives = objectives.filter(
      (objective) => objective.status !== sourceStatus,
    );

    return normalizeSortOrders([...otherObjectives, ...reorderedColumn]);
  }

  const activeObjectiveWithNewStatus = {
    ...activeObjective,
    status: targetStatus,
  };

  const objectivesWithoutActive = objectives.filter(
    (objective) => objective.id !== activeId,
  );

  const targetColumnObjectives = sortObjectives(
    objectivesWithoutActive.filter(
      (objective) => objective.status === targetStatus,
    ),
  );

  const insertIndex =
    overObjective && overObjective.status === targetStatus
      ? targetColumnObjectives.findIndex(
          (objective) => objective.id === overObjective.id,
        )
      : targetColumnObjectives.length;

  const safeInsertIndex =
    insertIndex >= 0 ? insertIndex : targetColumnObjectives.length;

  const updatedTargetColumnObjectives = [
    ...targetColumnObjectives.slice(0, safeInsertIndex),
    activeObjectiveWithNewStatus,
    ...targetColumnObjectives.slice(safeInsertIndex),
  ];

  const otherObjectives = objectivesWithoutActive.filter(
    (objective) => objective.status !== targetStatus,
  );

  return normalizeSortOrders([
    ...otherObjectives,
    ...updatedTargetColumnObjectives,
  ]);
}

function ObjectiveColumn({
  status,
  objectives,
  colonyId,
  colonists,
}: {
  status: ObjectiveStatusValue;
  objectives: ObjectiveForBoard[];
  colonyId: string;
  colonists: ColonistOption[];
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: getColumnId(status),
  });

  return (
    <section
      className={`min-h-[280px] rounded-2xl border shadow-sm transition ${getColumnClassName(
        status,
      )} ${isOver ? "ring-primary/40 ring-2" : ""}`}
      ref={setNodeRef}
    >
      <div className="bg-card/95 sticky top-0 z-10 flex items-center justify-between gap-3 rounded-t-2xl border-b px-4 py-3 backdrop-blur">
        <div>
          <h3 className="font-semibold">{objectiveStatusLabels[status]}</h3>
          <p className="text-muted-foreground text-xs">
            {objectives.length} objectif(s)
          </p>
        </div>

        <span className="bg-background rounded-full border px-2.5 py-1 text-xs font-medium">
          {objectives.length}
        </span>
      </div>

      <SortableContext
        items={objectives.map((objective) => objective.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 p-3">
          {objectives.length > 0 ? (
            objectives.map((objective) => (
              <SortableObjectiveCard
                colonyId={colonyId}
                colonists={colonists}
                key={objective.id}
                objective={objective}
              />
            ))
          ) : (
            <div className="bg-background/60 text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
              {getEmptyMessage(status)}
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  );
}

function SortableObjectiveCard({
  colonyId,
  objective,
  colonists,
}: {
  colonyId: string;
  objective: ObjectiveForBoard;
  colonists: ColonistOption[];
}) {
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: objective.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const dragHandle = (
    <button
      aria-label="Déplacer l’objectif"
      className="bg-background text-muted-foreground hover:bg-accent cursor-grab rounded-md border p-2 active:cursor-grabbing"
      ref={setActivatorNodeRef}
      type="button"
      {...attributes}
      {...listeners}
    >
      <GripVertical className="size-4" />
    </button>
  );

  return (
    <div
      className={isDragging ? "opacity-50" : undefined}
      ref={setNodeRef}
      style={style}
    >
      <ObjectiveCard
        colonyId={colonyId}
        colonists={colonists}
        dragHandle={dragHandle}
        objective={objective}
      />
    </div>
  );
}

export function ObjectivesBoard({
  colonyId,
  objectives,
  colonists,
}: {
  colonyId: string;
  objectives: ObjectiveForBoard[];
  colonists: ColonistOption[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(() => normalizeSortOrders(objectives));
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const objectivesByStatus = useMemo(
    () => getObjectivesByStatus(items),
    [items],
  );

  function persistObjectives(nextItems: ObjectiveForBoard[]) {
    startTransition(async () => {
      try {
        setError(null);

        await reorderObjectives(
          colonyId,
          nextItems.map((objective) => ({
            id: objective.id,
            status: objective.status,
            sortOrder: objective.sortOrder,
          })),
        );

        router.refresh();
      } catch {
        setError(
          "Le déplacement n’a pas pu être enregistré. Recharge la page puis réessaie.",
        );
        setItems(normalizeSortOrders(objectives));
      }
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over) {
      return;
    }

    const nextItems = getNextObjectivesAfterDrag({
      objectives: items,
      activeId: String(active.id),
      overId: String(over.id),
    });

    if (!nextItems) {
      return;
    }

    setItems(nextItems);
    persistObjectives(nextItems);
  }

  return (
    <div className="h-full min-h-0 overflow-auto">
      {error ? (
        <div className="border-destructive/40 bg-destructive/10 text-destructive mb-3 rounded-md border px-3 py-2 text-sm">
          {error}
        </div>
      ) : null}

      {isPending ? (
        <div className="bg-muted/40 text-muted-foreground mb-3 rounded-md border px-3 py-2 text-sm">
          Enregistrement du nouvel ordre...
        </div>
      ) : null}

      <DndContext
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
        sensors={sensors}
      >
        <div className="grid min-h-full gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {objectivesByStatus.map((column) => (
            <ObjectiveColumn
              colonyId={colonyId}
              colonists={colonists}
              key={column.status}
              objectives={column.objectives}
              status={column.status}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
