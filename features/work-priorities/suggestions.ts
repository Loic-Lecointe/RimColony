import {
  skillLabels,
  type SkillNameValue,
} from "@/features/colonists/constants";

import type { PriorityValue, WorkTypeValue } from "./constants";

export type SkillForSuggestion = {
  name: string;
  level: number;
  passion: string;
};

export type ColonistForSuggestion = {
  id: string;
  name: string;
  skills: SkillForSuggestion[];
};

export type WorkPriorityIssue = {
  id: string;
  kind: "warning" | "suggestion";
  colonistId: string;
  colonistName: string;
  workType: WorkTypeValue;
  title: string;
  description: string;
  recommendedPriority?: PriorityValue;
};

const workTypeSkillEntries = [
  ["doctor", "medicine"],
  ["warden", "social"],
  ["handle", "animals"],
  ["cook", "cooking"],
  ["hunt", "shooting"],
  ["construct", "construction"],
  ["grow", "plants"],
  ["mine", "mining"],
  ["plantCut", "plants"],
  ["smith", "crafting"],
  ["tailor", "crafting"],
  ["art", "art"],
  ["craft", "crafting"],
  ["research", "research"],
] as const satisfies ReadonlyArray<readonly [WorkTypeValue, SkillNameValue]>;

const sensitiveWorkTypes = new Set<WorkTypeValue>(["doctor", "cook"]);

function getSkillScore(skill?: SkillForSuggestion): number {
  if (!skill) {
    return 0;
  }

  let score = skill.level;

  if (skill.passion === "minor") {
    score += 3;
  }

  if (skill.passion === "major") {
    score += 6;
  }

  return score;
}

function isWeakSkill(skill?: SkillForSuggestion): boolean {
  return Boolean(skill && skill.level <= 3 && skill.passion === "none");
}

function getSkillLabel(skillName: SkillNameValue): string {
  return skillLabels[skillName];
}

function findSkill(
  colonist: ColonistForSuggestion,
  skillName: SkillNameValue,
): SkillForSuggestion | undefined {
  return colonist.skills.find((skill) => skill.name === skillName);
}

function getGridKey(colonistId: string, workType: WorkTypeValue) {
  return `${colonistId}:${workType}`;
}

function addIssue(
  issues: WorkPriorityIssue[],
  issueIds: Set<string>,
  issue: WorkPriorityIssue,
) {
  if (issueIds.has(issue.id)) {
    return;
  }

  issueIds.add(issue.id);
  issues.push(issue);
}

export function analyzeWorkPriorityGrid(
  colonists: ColonistForSuggestion[],
  values: Record<string, PriorityValue>,
): WorkPriorityIssue[] {
  const issues: WorkPriorityIssue[] = [];
  const issueIds = new Set<string>();

  for (const colonist of colonists) {
    for (const [workType, skillName] of workTypeSkillEntries) {
      const skill = findSkill(colonist, skillName);
      const priority = values[getGridKey(colonist.id, workType)] ?? "disabled";
      const score = getSkillScore(skill);

      if (
        sensitiveWorkTypes.has(workType) &&
        isWeakSkill(skill) &&
        (priority === "1" || priority === "2")
      ) {
        addIssue(issues, issueIds, {
          id: `${colonist.id}-${workType}-weak-sensitive`,
          kind: "warning",
          colonistId: colonist.id,
          colonistName: colonist.name,
          workType,
          title: "Priorité sensible incohérente",
          description: `${colonist.name} a ${skill?.level ?? 0} en ${getSkillLabel(
            skillName,
          )} sans passion. Évite une priorité haute sur cette tâche.`,
          recommendedPriority: "disabled",
        });
      }

      if (score >= 14 && priority !== "1") {
        addIssue(issues, issueIds, {
          id: `${colonist.id}-${workType}-strong-skill`,
          kind: "suggestion",
          colonistId: colonist.id,
          colonistName: colonist.name,
          workType,
          title: "Priorité 1 recommandée",
          description: `${colonist.name} a un score de ${score} en ${getSkillLabel(
            skillName,
          )}. Cette tâche mérite probablement une priorité 1.`,
          recommendedPriority: "1",
        });
      }

      if (score >= 11 && priority === "disabled") {
        addIssue(issues, issueIds, {
          id: `${colonist.id}-${workType}-disabled-good-skill`,
          kind: "suggestion",
          colonistId: colonist.id,
          colonistName: colonist.name,
          workType,
          title: "Tâche désactivée malgré une bonne compétence",
          description: `${colonist.name} semble compétent en ${getSkillLabel(
            skillName,
          )}. Tu peux envisager d’activer cette tâche.`,
          recommendedPriority: "2",
        });
      }
    }
  }

  addBestColonistSuggestion({
    colonists,
    values,
    issues,
    issueIds,
    skillName: "medicine",
    workType: "doctor",
    title: "Meilleur médecin détecté",
  });

  addBestColonistSuggestion({
    colonists,
    values,
    issues,
    issueIds,
    skillName: "research",
    workType: "research",
    title: "Meilleur chercheur détecté",
  });

  return issues.sort((a, b) => {
    if (a.kind === b.kind) {
      return a.title.localeCompare(b.title);
    }

    return a.kind === "warning" ? -1 : 1;
  });
}

function addBestColonistSuggestion({
  colonists,
  values,
  issues,
  issueIds,
  skillName,
  workType,
  title,
}: {
  colonists: ColonistForSuggestion[];
  values: Record<string, PriorityValue>;
  issues: WorkPriorityIssue[];
  issueIds: Set<string>;
  skillName: SkillNameValue;
  workType: WorkTypeValue;
  title: string;
}) {
  const bestColonist = colonists
    .map((colonist) => ({
      colonist,
      skill: findSkill(colonist, skillName),
    }))
    .map(({ colonist, skill }) => ({
      colonist,
      skill,
      score: getSkillScore(skill),
    }))
    .sort((a, b) => b.score - a.score)[0];

  if (!bestColonist || bestColonist.score < 10) {
    return;
  }

  const currentPriority =
    values[getGridKey(bestColonist.colonist.id, workType)] ?? "disabled";

  if (currentPriority === "1") {
    return;
  }

  addIssue(issues, issueIds, {
    id: `best-${workType}-${bestColonist.colonist.id}`,
    kind: "suggestion",
    colonistId: bestColonist.colonist.id,
    colonistName: bestColonist.colonist.name,
    workType,
    title,
    description: `${bestColonist.colonist.name} a le meilleur score de la colonie en ${getSkillLabel(
      skillName,
    )} : ${bestColonist.score}.`,
    recommendedPriority: "1",
  });
}

export function getIssueMap(issues: WorkPriorityIssue[]) {
  const issueMap: Record<string, WorkPriorityIssue[]> = {};

  for (const issue of issues) {
    const key = getGridKey(issue.colonistId, issue.workType);
    issueMap[key] = [...(issueMap[key] ?? []), issue];
  }

  return issueMap;
}
