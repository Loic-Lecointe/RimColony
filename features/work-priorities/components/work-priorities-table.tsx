"use client";

import { useMemo, useState, useTransition } from "react";

import { updateWorkPriority } from "../actions";
import {
  priorityLabels,
  priorityValues,
  workTypeLabels,
  workTypes,
  type PriorityValue,
  type WorkTypeValue,
} from "../constants";

type WorkPriorityForTable = {
  id: string;
  workType: string;
  priority: number | null;
};

type ColonistForTable = {
  id: string;
  name: string;
  nickname: string | null;
  role: string | null;
  workPriorities: WorkPriorityForTable[];
};

function priorityToValue(priority: number | null | undefined): PriorityValue {
  if (!priority) {
    return "disabled";
  }

  return String(priority) as PriorityValue;
}

function getPriorityClassName(priority: PriorityValue) {
  switch (priority) {
    case "1":
      return "border-red-500/40 bg-red-500/10";
    case "2":
      return "border-orange-500/40 bg-orange-500/10";
    case "3":
      return "border-blue-500/40 bg-blue-500/10";
    case "4":
      return "border-muted bg-muted/40";
    case "disabled":
      return "border-dashed bg-background text-muted-foreground";
  }
}

export function WorkPrioritiesTable({
  colonyId,
  colonists,
}: {
  colonyId: string;
  colonists: ColonistForTable[];
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const initialValues = useMemo(() => {
    const values: Record<string, PriorityValue> = {};

    for (const colonist of colonists) {
      for (const workType of workTypes) {
        const priority = colonist.workPriorities.find(
          (item) => item.workType === workType,
        );

        values[`${colonist.id}:${workType}`] = priorityToValue(
          priority?.priority,
        );
      }
    }

    return values;
  }, [colonists]);

  const [values, setValues] = useState(initialValues);

  function handlePriorityChange(
    colonistId: string,
    workType: WorkTypeValue,
    priority: PriorityValue,
  ) {
    const key = `${colonistId}:${workType}`;
    const previousValue = values[key];

    setValues((currentValues) => ({
      ...currentValues,
      [key]: priority,
    }));

    setError(null);

    startTransition(async () => {
      const result = await updateWorkPriority(colonyId, {
        colonistId,
        workType,
        priority,
      });

      if (!result.success) {
        setValues((currentValues) => ({
          ...currentValues,
          [key]: previousValue,
        }));

        setError(result.error ?? "La priorité n’a pas pu être sauvegardée.");
      }
    });
  }

  if (colonists.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-8 text-center">
        <h2 className="text-xl font-semibold">Aucun colon actif</h2>
        <p className="text-muted-foreground mt-2">
          Ajoute au moins un colon vivant pour éditer les priorités de travail.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm">
          {error}
        </div>
      ) : null}

      <div className="bg-card rounded-2xl border shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] border-collapse text-sm">
            <caption className="sr-only">
              Tableau des priorités de travail par colon
            </caption>

            <thead>
              <tr className="bg-muted/40 border-b">
                <th className="bg-muted sticky left-0 z-10 min-w-48 px-4 py-3 text-left font-semibold">
                  Colon
                </th>

                {workTypes.map((workType) => (
                  <th
                    className="min-w-32 px-3 py-3 text-left font-semibold"
                    key={workType}
                  >
                    {workTypeLabels[workType]}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {colonists.map((colonist) => (
                <tr className="border-b last:border-b-0" key={colonist.id}>
                  <th className="bg-card sticky left-0 z-10 px-4 py-3 text-left align-middle font-medium">
                    <span>{colonist.name}</span>
                    {colonist.nickname ? (
                      <span className="text-muted-foreground block text-xs font-normal">
                        {colonist.nickname}
                      </span>
                    ) : null}
                  </th>

                  {workTypes.map((workType) => {
                    const key = `${colonist.id}:${workType}`;
                    const priority = values[key] ?? "disabled";

                    return (
                      <td className="px-3 py-3 align-middle" key={workType}>
                        <select
                          aria-label={`${workTypeLabels[workType]} pour ${colonist.name}`}
                          className={`w-full rounded-md border px-2 py-1.5 text-sm ${getPriorityClassName(
                            priority,
                          )}`}
                          disabled={isPending}
                          onChange={(event) =>
                            handlePriorityChange(
                              colonist.id,
                              workType,
                              event.target.value as PriorityValue,
                            )
                          }
                          value={priority}
                        >
                          {priorityValues.map((priorityValue) => (
                            <option key={priorityValue} value={priorityValue}>
                              {priorityLabels[priorityValue]}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted-foreground text-sm">
        {isPending
          ? "Sauvegarde en cours..."
          : "Les changements sont sauvegardés automatiquement."}
      </p>
    </div>
  );
}
