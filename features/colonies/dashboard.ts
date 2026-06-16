import {
  colonistRoleLabels,
  skillLabels,
  type ColonistRoleValue,
  type SkillNameValue,
} from "@/features/colonists/constants";
import { getResourceStatus } from "@/features/resources/constants";
import { buildWorkPriorityGridValues } from "@/features/work-priorities/grid";
import { analyzeWorkPriorityGrid } from "@/features/work-priorities/suggestions";

type SkillForDashboard = {
  name: string;
  level: number;
  passion: string;
};

type WorkPriorityForDashboard = {
  workType: string;
  priority: number | null;
};

type ColonistForDashboard = {
  id: string;
  name: string;
  role: string | null;
  status: string;
  skills: SkillForDashboard[];
  workPriorities: WorkPriorityForDashboard[];
};

type ResourceForDashboard = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  criticalThreshold: number;
  unit: string | null;
  notes: string | null;
};

type ResearchItemForDashboard = {
  id: string;
  name: string;
  category: string;
  status: string;
  priority: number;
  progress: number;
  assignedColonist: {
    id: string;
    name: string;
  } | null;
};

type EventForDashboard = {
  id: string;
  title: string;
  type: string;
  severity: string;
  eventDate: Date;
  notes: string | null;
  relatedColonist: {
    id: string;
    name: string;
  } | null;
};

type ObjectiveForDashboard = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  priority: number;
  dueDay: number | null;
  dueYear: number | null;
  completedAt: Date | null;
  updatedAt: Date;
  assignedColonist: {
    id: string;
    name: string;
  } | null;
};

export function getColonyDashboardStats({
  colonists,
  resources,
  researchItems,
  events,
  objectives,
}: {
  colonists: ColonistForDashboard[];
  resources: ResourceForDashboard[];
  researchItems: ResearchItemForDashboard[];
  events: EventForDashboard[];
  objectives: ObjectiveForDashboard[];
}) {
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

  const resourcesWithStatus = resources.map((resource) => ({
    ...resource,
    status: getResourceStatus({
      quantity: resource.quantity,
      criticalThreshold: resource.criticalThreshold,
    }),
  }));

  const criticalResources = resourcesWithStatus.filter(
    (resource) => resource.status === "critical",
  );

  const warningResources = resourcesWithStatus.filter(
    (resource) => resource.status === "warning",
  );

  const activeResearchItems = researchItems
    .filter((item) => item.status === "planned" || item.status === "inProgress")
    .sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "inProgress" ? -1 : 1;
      }

      return a.priority - b.priority;
    });

  const inProgressResearchItems = researchItems.filter(
    (item) => item.status === "inProgress",
  );

  const completedResearchItems = researchItems.filter(
    (item) => item.status === "completed",
  );

  const criticalEvents = events.filter(
    (event) => event.severity === "critical",
  );
  const dangerEvents = events.filter((event) => event.severity === "danger");

  const importantEvents = events.filter(
    (event) => event.severity === "critical" || event.severity === "danger",
  );

  const activeObjectives = objectives.filter(
    (objective) =>
      objective.status === "planned" ||
      objective.status === "inProgress" ||
      objective.status === "blocked",
  );

  const plannedObjectives = objectives.filter(
    (objective) => objective.status === "planned",
  );

  const inProgressObjectives = objectives.filter(
    (objective) => objective.status === "inProgress",
  );

  const blockedObjectives = objectives.filter(
    (objective) => objective.status === "blocked",
  );

  const completedObjectives = objectives.filter(
    (objective) => objective.status === "completed",
  );

  const cancelledObjectives = objectives.filter(
    (objective) => objective.status === "cancelled",
  );

  const urgentObjectives = activeObjectives.filter(
    (objective) => objective.priority === 1,
  );

  const highPriorityObjectives = activeObjectives.filter(
    (objective) => objective.priority === 1 || objective.priority === 2,
  );

  const priorityObjectives = activeObjectives
    .sort((a, b) => {
      if (a.status === "blocked" && b.status !== "blocked") {
        return -1;
      }

      if (a.status !== "blocked" && b.status === "blocked") {
        return 1;
      }

      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }

      return b.updatedAt.getTime() - a.updatedAt.getTime();
    })
    .slice(0, 5);

  const objectiveProgress =
    objectives.length > 0
      ? Math.round((completedObjectives.length / objectives.length) * 100)
      : 0;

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
    totalResources: resources.length,
    resourcesWithStatus,
    criticalResources,
    warningResources,
    totalResearchItems: researchItems.length,
    activeResearchItems,
    inProgressResearchItems,
    completedResearchItems,
    recentEvents: events,
    importantEvents,
    criticalEvents,
    dangerEvents,
    totalObjectives: objectives.length,
    activeObjectives,
    plannedObjectives,
    inProgressObjectives,
    blockedObjectives,
    completedObjectives,
    cancelledObjectives,
    urgentObjectives,
    highPriorityObjectives,
    priorityObjectives,
    objectiveProgress,
  };
}
