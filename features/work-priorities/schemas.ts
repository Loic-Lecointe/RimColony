import { z } from "zod";

import { priorityValues, workTypes } from "./constants";

export const updateWorkPrioritySchema = z.object({
  colonistId: z.string().min(1),
  workType: z.enum(workTypes),
  priority: z.enum(priorityValues),
});
