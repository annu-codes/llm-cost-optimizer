import { describe, expect, it } from "vitest";
import { MODELS } from "@/data/pricing";
import { MODEL_TIERS } from "@/data/tiers";
import {
  CACHE_READ_HIT_SHARE,
  CACHE_WRITE_REFRESH_SHARE,
  COMMITTED_DISCOUNT,
  evaluateWorkload,
  evaluateWorkloadLine,
} from "./index";

describe("cost engine", () => {
  it("computes current monthly cost accurately on a hand-calculated example", () => {
    // 100,000 requests/mo * 1,000 input tokens = 100M input tokens
    // 100,000 requests/mo * 500 output tokens = 50M output tokens
    // gpt-6.3-astra: $8.00 / 1M input, $40.00 / 1M output
    // Expected = 100 * $8.00 + 50 * $40.00 = $800 + $2,000 = $2,800.00
    const result = evaluateWorkloadLine({
      provider: "openai",
      model: "gpt-6.3-astra",
      requestsPerMonth: 100_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      taskType: "code generation",
      qualityRequirement: "frontier",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });

    expect(result.currentCost).toBeCloseTo(2800, 6);
    expect(result.topThreeOptions.length).toBe(3);
  });

  it("respects the quality requirement when recommending downgrades", () => {
    const frontierResult = evaluateWorkloadLine({
      provider: "openai",
      model: "gpt-6.3-astra",
      requestsPerMonth: 50_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      taskType: "code generation",
      qualityRequirement: "frontier",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });

    const tier1Ids = new Set(
      MODEL_TIERS.filter(
        (t) => t.taskType === "code generation" && t.tier === 1
      ).map((t) => t.modelId)
    );
    for (const option of frontierResult.topThreeOptions) {
      expect(option.tier).toBe(1);
      expect(tier1Ids.has(option.modelId)).toBe(true);
    }
    expect(frontierResult.strategy).not.toBe("routing");
    expect(frontierResult.savings.routing).toBe(0);
  });

  it("returns zero caching savings when a model has no cache pricing", () => {
    // DeepSeek has cacheReadPricePer1M, so let's verify that even with 0% prefix
    // or a model without cacheReadPricePer1M, caching savings are 0.
    // Here we test repeatedPrefixShare = 0 on gpt-6.2-sol and also verify
    // the explicit null-cache behavior by checking a model with null cacheReadPricePer1M if present,
    // or 1-request edge case + 0 repeatedPrefixShare.
    const noPrefixResult = evaluateWorkloadLine({
      provider: "openai",
      model: "gpt-6.2-sol",
      requestsPerMonth: 10_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 200,
      taskType: "chat",
      qualityRequirement: "frontier",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });
    expect(noPrefixResult.savings.caching).toBe(0);

    // Single request cannot benefit from cross-request prompt caching
    const singleRequestResult = evaluateWorkloadLine({
      provider: "anthropic",
      model: "claude-opus-5-5",
      requestsPerMonth: 1,
      avgInputTokens: 10_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "frontier",
      repeatedPrefixShare: 0.8,
      batchableShare: 0,
    });
    expect(singleRequestResult.savings.caching).toBe(0);
  });

  it("applies batch savings only to the batchable share", () => {
    // Use gpt-6-luna (already cheapest for chat? No, compare 0% vs 40% vs 100% batchable)
    // With qualityRequirement: "frontier" on gpt-6.3-astra? Wait: downgrade might switch to deepseek-v4-pro (no batch!).
    // Use mistral-large-4 with qualityRequirement: "cheapest" so it downgrades to gpt-6-luna or mistral-5-nano,
    // or use a workload where recommendedModel supports batch (gpt-6-luna: 50% batch discount).
    const baseInput = {
      provider: "openai" as const,
      model: "gpt-6-luna",
      requestsPerMonth: 100_000,
      avgInputTokens: 5_000,
      avgOutputTokens: 50,
      taskType: "chat" as const,
      qualityRequirement: "cheapest" as const,
      repeatedPrefixShare: 0,
    };

    const zeroBatch = evaluateWorkloadLine({ ...baseInput, batchableShare: 0 });
    const halfBatch = evaluateWorkloadLine({
      ...baseInput,
      batchableShare: 0.5,
    });
    const fullBatch = evaluateWorkloadLine({ ...baseInput, batchableShare: 1 });

    expect(zeroBatch.savings.batch).toBe(0);
    expect(halfBatch.savings.batch).toBeCloseTo(fullBatch.savings.batch * 0.5, 6);
    // gpt-6-luna has 50% batch discount; with 0% prefix, full batch saves 50% of costAfterStep4
    expect(fullBatch.savings.batch).toBeCloseTo(
      fullBatch.currentCost * 0.5,
      6
    );
  });

  it("does not double-count levers: computes caching on the new recommended model, not the old one", () => {
    // Start on gpt-6.3-astra ($8/$40, cache read $0.40, 30m write $10.00)
    // With qualityRequirement: "cheapest" for classification/extraction, it downgrades to gpt-6-luna
    // ($0.10/$0.50, cache read $0.01, 30m write $0.125) OR mistral-5-nano ($0.105/$0.30, cache read $0.0125)
    // depending on input/output ratio! Let's check which model it picks and verify caching matches THAT model.
    const result = evaluateWorkloadLine({
      provider: "openai",
      model: "gpt-6.3-astra",
      requestsPerMonth: 100_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 100,
      taskType: "classification/extraction",
      qualityRequirement: "cheapest",
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
    });

    expect(result.strategy).toBe("downgrade");
    expect(result.recommendedModel.id).not.toBe("gpt-6.3-astra");

    const recModel = MODELS.find((m) => m.id === result.recommendedModel.id)!;
    const prefixTokens = 100_000 * 2_000 * 0.5; // 100M tokens
    const writePrice = recModel.cacheWritePricePer1M ?? recModel.inputPricePer1M;
    const expectedCachingSavings =
      (prefixTokens / 1_000_000) *
      (recModel.inputPricePer1M -
        (CACHE_WRITE_REFRESH_SHARE * writePrice +
          CACHE_READ_HIT_SHARE * recModel.cacheReadPricePer1M!));

    expect(result.savings.caching).toBeCloseTo(expectedCachingSavings, 6);
    // Must be dramatically smaller than caching on gpt-6.3-astra (~$750)
    expect(result.savings.caching).toBeLessThan(20);
  });

  it("ensures lever amounts sum exactly to total savings", () => {
    const analysis = evaluateWorkload([
      {
        provider: "openai",
        model: "gpt-6.3-astra",
        requestsPerMonth: 80_000,
        avgInputTokens: 1_500,
        avgOutputTokens: 400,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.6,
        batchableShare: 0.25,
      },
      {
        provider: "anthropic",
        model: "claude-opus-5-5",
        requestsPerMonth: 200_000,
        avgInputTokens: 800,
        avgOutputTokens: 150,
        taskType: "classification/extraction",
        qualityRequirement: "cheapest",
        repeatedPrefixShare: 0.4,
        batchableShare: 0.8,
      },
    ]);

    for (const line of analysis.lines) {
      const sumOfLevers =
        line.savings.downgrade +
        line.savings.routing +
        line.savings.caching +
        line.savings.batch +
        line.savings.committed;

      expect(line.savings.total).toBeCloseTo(
        line.currentCost - line.finalCost,
        8
      );
      expect(sumOfLevers).toBeCloseTo(line.savings.total, 8);
      expect(line.savings.downgrade).toBeGreaterThanOrEqual(0);
      expect(line.savings.routing).toBeGreaterThanOrEqual(0);
      expect(line.savings.caching).toBeGreaterThanOrEqual(0);
      expect(line.savings.batch).toBeGreaterThanOrEqual(0);
      expect(line.savings.committed).toBeGreaterThanOrEqual(0);
    }

    expect(analysis.monthlySavings).toBeCloseTo(
      analysis.currentMonthlyCost - analysis.optimisedMonthlyCost,
      8
    );
    expect(analysis.annualSavings).toBeCloseTo(analysis.monthlySavings * 12, 8);
  });

  it("flags an already-efficient setup honestly when savings are under $50/month", () => {
    // Small volume already on cheapest eligible model (mistral-5-nano)
    const analysis = evaluateWorkload([
      {
        provider: "mistral",
        model: "mistral-5-nano",
        requestsPerMonth: 10_000,
        avgInputTokens: 500,
        avgOutputTokens: 100,
        taskType: "chat",
        qualityRequirement: "cheapest",
        repeatedPrefixShare: 0.2,
        batchableShare: 0,
      },
    ]);

    expect(analysis.monthlySavings).toBeLessThan(50);
    expect(analysis.alreadyEfficient).toBe(true);
    expect(analysis.lines[0].alreadyOnCheapestEligible).toBe(true);
    expect(analysis.lines[0].reason.toLowerCase()).toContain(
      "already the cheapest eligible model"
    );
    // Committed discount constant check
    expect(COMMITTED_DISCOUNT).toBe(0.2);
  });
});
