import { describe, expect, it } from "vitest";

import { analyzeWorkPriorityGrid } from "@/features/work-priorities/suggestions";
import type { PriorityValue } from "@/features/work-priorities/constants";

describe("work priority suggestions", () => {
  it("detects a weak doctor assigned with high priority", () => {
    const issues = analyzeWorkPriorityGrid(
      [
        {
          id: "colonist-1",
          name: "Sol",
          skills: [
            {
              name: "medicine",
              level: 1,
              passion: "none",
            },
          ],
        },
      ],
      {
        "colonist-1:doctor": "1",
      } satisfies Record<string, PriorityValue>,
    );

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: "warning",
          workType: "doctor",
          recommendedPriority: "disabled",
        }),
      ]),
    );
  });

  it("recommends priority 1 for a strong researcher", () => {
    const issues = analyzeWorkPriorityGrid(
      [
        {
          id: "colonist-1",
          name: "Nora",
          skills: [
            {
              name: "research",
              level: 13,
              passion: "major",
            },
          ],
        },
      ],
      {
        "colonist-1:research": "disabled",
      } satisfies Record<string, PriorityValue>,
    );

    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: "suggestion",
          workType: "research",
          recommendedPriority: "1",
        }),
      ]),
    );
  });

  it("does not suggest changing an already optimized priority", () => {
    const issues = analyzeWorkPriorityGrid(
      [
        {
          id: "colonist-1",
          name: "Mira",
          skills: [
            {
              name: "plants",
              level: 14,
              passion: "minor",
            },
          ],
        },
      ],
      {
        "colonist-1:plants": "1",
      } satisfies Record<string, PriorityValue>,
    );

    expect(
      issues.some(
        (issue) =>
          issue.colonistId === "colonist-1" && issue.workType === "plants",
      ),
    ).toBe(false);
  });
});
