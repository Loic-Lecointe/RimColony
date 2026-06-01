import { workTypes, type PriorityValue } from "./constants";

type WorkPriorityForGrid = {
  workType: string;
  priority: number | null;
};

type ColonistForGrid = {
  id: string;
  workPriorities: WorkPriorityForGrid[];
};

export function priorityToValue(
  priority: number | null | undefined,
): PriorityValue {
  if (!priority) {
    return "disabled";
  }

  return String(priority) as PriorityValue;
}

export function buildWorkPriorityGridValues(
  colonists: ColonistForGrid[],
): Record<string, PriorityValue> {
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
}
