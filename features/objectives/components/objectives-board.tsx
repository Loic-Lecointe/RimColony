import { ObjectiveCard } from "./objective-card";
import { objectiveStatusLabels, type ObjectiveStatusValue } from "../constants";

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

export function ObjectivesBoard({
  colonyId,
  objectives,
  colonists,
}: {
  colonyId: string;
  objectives: ObjectiveForBoard[];
  colonists: ColonistOption[];
}) {
  const objectivesByStatus = boardStatuses.map((status) => ({
    status,
    objectives: objectives.filter((objective) => objective.status === status),
  }));

  return (
    <div className="h-full min-h-0 overflow-auto">
      <div className="grid min-h-full gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {objectivesByStatus.map((column) => (
          <section
            className={`min-h-[280px] rounded-2xl border shadow-sm ${getColumnClassName(
              column.status,
            )}`}
            key={column.status}
          >
            <div className="bg-card/95 sticky top-0 z-10 flex items-center justify-between gap-3 rounded-t-2xl border-b px-4 py-3 backdrop-blur">
              <div>
                <h3 className="font-semibold">
                  {objectiveStatusLabels[column.status]}
                </h3>
                <p className="text-muted-foreground text-xs">
                  {column.objectives.length} objectif(s)
                </p>
              </div>

              <span className="bg-background rounded-full border px-2.5 py-1 text-xs font-medium">
                {column.objectives.length}
              </span>
            </div>

            <div className="space-y-3 p-3">
              {column.objectives.length > 0 ? (
                column.objectives.map((objective) => (
                  <ObjectiveCard
                    colonyId={colonyId}
                    colonists={colonists}
                    key={objective.id}
                    objective={objective}
                  />
                ))
              ) : (
                <div className="bg-background/60 text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
                  {getEmptyMessage(column.status)}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
