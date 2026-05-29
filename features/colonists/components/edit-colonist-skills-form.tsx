"use client";

import { useActionState } from "react";

import { updateColonistSkills } from "../actions";
import {
  passionLevelLabels,
  passionLevels,
  skillLabels,
  skillNames,
  type PassionLevelValue,
  type SkillNameValue,
} from "../constants";

type SkillForForm = {
  id: string;
  name: string;
  level: number;
  passion: string;
};

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-destructive text-sm">{message}</p>;
}

export function EditColonistSkillsForm({
  colonyId,
  colonistId,
  skills,
}: {
  colonyId: string;
  colonistId: string;
  skills: SkillForForm[];
}) {
  const updateSkillsWithIds = updateColonistSkills.bind(
    null,
    colonyId,
    colonistId,
  );

  const [state, formAction, isPending] = useActionState(
    updateSkillsWithIds,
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

      <div className="grid gap-3">
        {skillNames.map((skillName) => {
          const existingSkill = skills.find(
            (skill) => skill.name === skillName,
          );
          const levelFieldName = `${skillName}.level`;
          const passionFieldName = `${skillName}.passion`;

          return (
            <div
              className="grid gap-3 rounded-xl border p-4 md:grid-cols-[1fr_120px_160px]"
              key={skillName}
            >
              <div className="flex items-center">
                <p className="font-medium">
                  {skillLabels[skillName as SkillNameValue]}
                </p>
              </div>

              <div className="space-y-1">
                <label
                  className="text-muted-foreground text-xs font-medium"
                  htmlFor={levelFieldName}
                >
                  Niveau
                </label>
                <input
                  className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                  defaultValue={existingSkill?.level ?? 0}
                  id={levelFieldName}
                  max={20}
                  min={0}
                  name={levelFieldName}
                  type="number"
                />
                <FieldError
                  message={state.fieldErrors?.[levelFieldName]?.[0]}
                />
              </div>

              <div className="space-y-1">
                <label
                  className="text-muted-foreground text-xs font-medium"
                  htmlFor={passionFieldName}
                >
                  Passion
                </label>
                <select
                  className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                  defaultValue={existingSkill?.passion ?? "none"}
                  id={passionFieldName}
                  name={passionFieldName}
                >
                  {passionLevels.map((passion) => (
                    <option key={passion} value={passion}>
                      {passionLevelLabels[passion as PassionLevelValue]}
                    </option>
                  ))}
                </select>
                <FieldError
                  message={state.fieldErrors?.[passionFieldName]?.[0]}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Enregistrement..." : "Enregistrer les compétences"}
        </button>
      </div>
    </form>
  );
}
