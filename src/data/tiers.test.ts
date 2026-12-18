import { describe, expect, it } from "vitest";
import { MODELS } from "./pricing";
import { MODEL_TIERS, TASK_TYPES } from "./tiers";

describe("model quality tiers", () => {
  it("assigns a tier for every model in pricing.ts across every task type", () => {
    for (const model of MODELS) {
      for (const taskType of TASK_TYPES) {
        const entry = MODEL_TIERS.find(
          (t) => t.modelId === model.id && t.taskType === taskType
        );
        expect(
          entry,
          `Missing tier for model ${model.id} and taskType ${taskType}`
        ).toBeDefined();
        expect([1, 2, 3]).toContain(entry!.tier);
      }
    }
  });

  it("ensures every tier entry has an https:// sourceUrl", () => {
    for (const entry of MODEL_TIERS) {
      expect(entry.sourceUrl.startsWith("https://")).toBe(true);
    }
  });
});
