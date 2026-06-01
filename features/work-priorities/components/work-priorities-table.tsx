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
import {
  analyzeWorkPriorityGrid,
  getIssueMap,
  type WorkPriorityIssue,
} from "../suggestions";
import { buildWorkPriorityGridValues } from "../grid";

type WorkPriorityForTable = {
  id: string;
  workType: string;
  priority: number | null;
};

type SkillForTable = {
  id: string;
  name: string;
  level: number;
  passion: string;
};

type ColonistForTable = {
  id: string;
  name: string;
  nickname: string | null;
  role: string | null;
  skills: SkillForTable[];
  workPriorities: WorkPriorityForTable[];
};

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

function getIssueClassName(issues: WorkPriorityIssue[]) {
  if (issues.some((issue) => issue.kind === "warning")) {
    return "ring-2 ring-destructive/60";
  }

  if (issues.some((issue) => issue.kind === "suggestion")) {
    return "ring-2 ring-emerald-500/50";
  }

  return "";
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

  const initialValues = useMemo(
    () => buildWorkPriorityGridValues(colonists),
    [colonists],
  );

  const [values, setValues] = useState(initialValues);

  const issues = useMemo(
    () => analyzeWorkPriorityGrid(colonists, values),
    [colonists, values],
  );

  const issueMap = useMemo(() => getIssueMap(issues), [issues]);

  const warningCount = issues.filter(
    (issue) => issue.kind === "warning",
  ).length;
  const suggestionCount = issues.filter(
    (issue) => issue.kind === "suggestion",
  ).length;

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
    <div className="space-y-6">
      {error ? (
        <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm">
          {error}
        </div>
      ) : null}

      <section className="bg-card rounded-2xl border p-5 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">Alertes et suggestions</h2>
          <p className="text-muted-foreground text-sm">
            Les recommandations sont calculées à partir des compétences, des
            passions et des priorités actuelles.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border p-3">
              <p className="text-2xl font-semibold">{issues.length}</p>
              <p className="text-muted-foreground text-sm">
                Analyse(s) détectée(s)
              </p>
            </div>

            <div className="border-destructive/40 bg-destructive/10 rounded-xl border p-3">
              <p className="text-destructive text-2xl font-semibold">
                {warningCount}
              </p>
              <p className="text-muted-foreground text-sm">Incohérence(s)</p>
            </div>

            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
              <p className="text-2xl font-semibold text-emerald-500">
                {suggestionCount}
              </p>
              <p className="text-muted-foreground text-sm">Suggestion(s)</p>
            </div>
          </div>
        </div>

        {issues.length > 0 ? (
          <div className="mt-4 grid gap-3">
            {issues.slice(0, 8).map((issue) => (
              <article
                className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between"
                key={issue.id}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={
                        issue.kind === "warning"
                          ? "border-destructive/40 bg-destructive/10 text-destructive rounded-full border px-2.5 py-1 text-xs font-medium"
                          : "rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500"
                      }
                    >
                      {issue.kind === "warning" ? "Incohérence" : "Suggestion"}
                    </span>
                    <h3 className="font-semibold">{issue.title}</h3>
                  </div>

                  <p className="text-muted-foreground text-sm">
                    {issue.description}
                  </p>

                  <p className="text-muted-foreground text-xs">
                    Colon : {issue.colonistName} · Tâche :{" "}
                    {workTypeLabels[issue.workType]}
                  </p>
                </div>

                {issue.recommendedPriority ? (
                  <button
                    className="hover:bg-accent w-fit rounded-md border px-3 py-2 text-sm font-medium disabled:opacity-60"
                    disabled={isPending}
                    onClick={() =>
                      handlePriorityChange(
                        issue.colonistId,
                        issue.workType,
                        issue.recommendedPriority!,
                      )
                    }
                    type="button"
                  >
                    Appliquer : {priorityLabels[issue.recommendedPriority]}
                  </button>
                ) : null}
              </article>
            ))}

            {issues.length > 8 ? (
              <p className="text-muted-foreground text-sm">
                {issues.length - 8} autre(s) suggestion(s) masquée(s).
              </p>
            ) : null}
          </div>
        ) : (
          <div className="text-muted-foreground mt-4 rounded-xl border border-dashed p-4 text-sm">
            Aucune incohérence détectée pour le moment.
          </div>
        )}
      </section>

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
                    const cellIssues = issueMap[key] ?? [];

                    return (
                      <td className="px-3 py-3 align-middle" key={workType}>
                        <select
                          aria-label={`${workTypeLabels[workType]} pour ${colonist.name}`}
                          className={`w-full rounded-md border px-2 py-1.5 text-sm ${getPriorityClassName(
                            priority,
                          )} ${getIssueClassName(cellIssues)}`}
                          disabled={isPending}
                          onChange={(event) =>
                            handlePriorityChange(
                              colonist.id,
                              workType,
                              event.target.value as PriorityValue,
                            )
                          }
                          title={cellIssues
                            .map((issue) => issue.description)
                            .join("\n")}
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
