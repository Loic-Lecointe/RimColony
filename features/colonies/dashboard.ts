import {
  colonistRoleLabels,
  skillLabels,
  type ColonistRoleValue,
  type SkillNameValue,
} from "@/features/colonists/constants";
import { buildWorkPriorityGridValues } from "@/features/work-priorities/grid";
import { analyzeWorkPriorityGrid } from "@/features/work-priorities/suggestions";

type SkillForDashboard = {
  name: string;
  level: number;
  passion: string;
};

type ColonistForDashboard = {
  id: string;
  name: string;
  role: string | null;
  status: string;
  skills: SkillForDashboard[];
  workPriorities: {
    workType: string;
    priority: number | null;
  }[];
};

export function getColonyDashboardStats(colonists: ColonistForDashboard[]) {
  const activeColonists = colonists.filter(
    (colonist) => colonist.status === "alive",
  );

  const inactiveColonists = colonists.length - activeColonists.length;

  const colonistsWithoutRole = activeColonists.filter(
    (colonist) => !colonist.role,
  );

  const workPriorityValues = buildWorkPriorityGridValues(activeColonists);

  const priorityIssues = analyzeWorkPriorityGrid(
    activeColonists.map((colonist) => ({
      id: colonist.id,
      name: colonist.name,
      skills: colonist.skills,
    })),
    workPriorityValues,
  );

  const warnings = priorityIssues.filter((issue) => issue.kind === "warning");
  const suggestions = priorityIssues.filter(
    (issue) => issue.kind === "suggestion",
  );

  const topSkillProfiles = activeColonists
    .flatMap((colonist) =>
      colonist.skills.map((skill) => ({
        colonistId: colonist.id,
        colonistName: colonist.name,
        skillName: skill.name,
        skillLabel: skillLabels[skill.name as SkillNameValue],
        level: skill.level,
        passion: skill.passion,
        score:
          skill.level +
          (skill.passion === "minor" ? 3 : 0) +
          (skill.passion === "major" ? 6 : 0),
      })),
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  const roleDistribution = activeColonists.reduce<Record<string, number>>(
    (acc, colonist) => {
      const role = colonist.role ?? "undefined";
      acc[role] = (acc[role] ?? 0) + 1;
      return acc;
    },
    {},
  );

  const formattedRoleDistribution = Object.entries(roleDistribution).map(
    ([role, count]) => ({
      role,
      label:
        role === "undefined"
          ? "Sans rôle"
          : colonistRoleLabels[role as ColonistRoleValue],
      count,
    }),
  );

  return {
    totalColonists: colonists.length,
    activeColonists: activeColonists.length,
    inactiveColonists,
    colonistsWithoutRole,
    warnings,
    suggestions,
    topSkillProfiles,
    roleDistribution: formattedRoleDistribution,
  };
}
