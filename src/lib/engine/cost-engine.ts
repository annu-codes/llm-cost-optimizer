import { MODELS, type Model, type ProviderId } from "@/data/pricing";
import { MODEL_TIERS, type QualityTier, type TaskType } from "@/data/tiers";
import type {
  CostAnalysisResult,
  ModelOptionSummary,
  QualityRequirement,
  WorkloadLineInput,
  WorkloadLineResult,
} from "./types";

/**
 * Named constants for deterministic cost levers.
 */
export const ROUTING_SMALL_SHARE = 0.7;
export const ROUTING_CURRENT_SHARE = 0.3;
export const CACHE_WRITE_REFRESH_SHARE = 0.05;
export const CACHE_READ_HIT_SHARE = 0.95;
export const COMMITTED_DISCOUNT = 0.2;
export const ALREADY_EFFICIENT_THRESHOLD_USD = 50;

/**
 * Providers where Batch API discounts are documented to stack with prompt caching.
 * Providers not in this set (e.g. Mistral, where stacking is unconfirmed) use
 * the cheaper of caching vs. batch on the batchable share.
 */
const BATCH_STACKS_WITH_CACHING: ReadonlySet<ProviderId> = new Set([
  "openai",
  "anthropic",
  "google",
]);

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function nonNegative(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

function maxAllowedTier(requirement: QualityRequirement): QualityTier {
  switch (requirement) {
    case "frontier":
      return 1;
    case "good_enough":
      return 2;
    case "cheapest":
      return 3;
  }
}

function findModel(modelId: string): Model {
  const found = MODELS.find((m) => m.id === modelId);
  if (!found) {
    throw new Error(`Unknown model id: "${modelId}"`);
  }
  return found;
}

function getModelTier(modelId: string, taskType: TaskType): QualityTier {
  const entry = MODEL_TIERS.find(
    (t) => t.modelId === modelId && t.taskType === taskType
  );
  if (!entry) {
    throw new Error(
      `Missing tier entry for model "${modelId}" and taskType "${taskType}"`
    );
  }
  return entry.tier;
}

function computeListCost(
  model: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const inputTokens = requestsPerMonth * avgInputTokens;
  const outputTokens = requestsPerMonth * avgOutputTokens;
  return (
    (inputTokens / 1_000_000) * model.inputPricePer1M +
    (outputTokens / 1_000_000) * model.outputPricePer1M
  );
}

/**
 * Computes prompt caching savings for a single model leg on a given number of requests.
 * Uses CACHE_WRITE_REFRESH_SHARE (5%) for cache writes and CACHE_READ_HIT_SHARE (95%)
 * for cache hits on the repeated prefix. Never returns negative savings.
 */
function computeCachingSavingsForModel(
  model: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  repeatedPrefixShare: number
): number {
  if (
    requestsPerMonth <= 1 ||
    repeatedPrefixShare <= 0 ||
    model.cacheReadPricePer1M === null
  ) {
    return 0;
  }

  const prefixTokens = requestsPerMonth * avgInputTokens * repeatedPrefixShare;
  const standardPrefixCost = (prefixTokens / 1_000_000) * model.inputPricePer1M;

  const writePrice = model.cacheWritePricePer1M ?? model.inputPricePer1M;
  const cachedPrefixCost =
    (prefixTokens / 1_000_000) *
    (CACHE_WRITE_REFRESH_SHARE * writePrice +
      CACHE_READ_HIT_SHARE * model.cacheReadPricePer1M);

  return Math.max(0, standardPrefixCost - cachedPrefixCost);
}

/**
 * Computes batch savings on the batchable share of a model leg after caching.
 * - If the provider documents batch + cache stacking, batch discount applies to the post-cache cost.
 * - If stacking is unconfirmed, compares post-cache cost vs. batch-discounted list cost
 *   on the batchable share and takes the cheaper path (never double-counting).
 */
function computeBatchSavingsForModel(
  model: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedPrefixShare: number,
  batchableShare: number
): number {
  if (
    requestsPerMonth <= 0 ||
    batchableShare <= 0 ||
    model.batchDiscountPercent === null
  ) {
    return 0;
  }

  const listCost = computeListCost(
    model,
    requestsPerMonth,
    avgInputTokens,
    avgOutputTokens
  );
  const cachingSavings = computeCachingSavingsForModel(
    model,
    requestsPerMonth,
    avgInputTokens,
    repeatedPrefixShare
  );
  const postCacheCost = Math.max(0, listCost - cachingSavings);
  const discountFraction = model.batchDiscountPercent / 100;

  if (BATCH_STACKS_WITH_CACHING.has(model.provider)) {
    return Math.max(0, postCacheCost * batchableShare * discountFraction);
  }

  // Non-stacking provider: on the batchable share, compare keeping cache vs. using batch on list price.
  const batchablePostCacheCost = postCacheCost * batchableShare;
  const batchableBatchOnlyCost =
    listCost * batchableShare * (1 - discountFraction);
  return Math.max(0, batchablePostCacheCost - batchableBatchOnlyCost);
}

function describeTradeOff(
  candidate: Model,
  candidateTier: QualityTier,
  currentModel: Model,
  currentTier: QualityTier,
  candidateCost: number,
  currentCost: number
): string {
  if (candidate.id === currentModel.id) {
    return "Current model (baseline).";
  }
  const tierDiff = candidateTier - currentTier;
  const tierNote =
    tierDiff > 0
      ? `Moves from Tier ${currentTier} to Tier ${candidateTier}`
      : tierDiff < 0
        ? `Upgrades from Tier ${currentTier} to Tier ${candidateTier}`
        : `Same Tier ${candidateTier} quality`;

  if (candidateCost < currentCost) {
    const pct = Math.round(((currentCost - candidateCost) / currentCost) * 100);
    return `${tierNote}; saves ~${pct}% on list token rates.`;
  }
  return `${tierNote}; higher list cost than current model.`;
}

function buildLineReason(params: {
  strategy: "downgrade" | "routing" | "none";
  currentModel: Model;
  recommendedModel: Model;
  routedSmallModel?: Model;
  alreadyOnCheapestEligible: boolean;
  cachingSavings: number;
  batchSavings: number;
  committedSavings: number;
}): string {
  const {
    strategy,
    currentModel,
    recommendedModel,
    routedSmallModel,
    alreadyOnCheapestEligible,
    cachingSavings,
    batchSavings,
    committedSavings,
  } = params;

  const extras: string[] = [];
  if (cachingSavings > 0) extras.push("prompt caching");
  if (batchSavings > 0) extras.push("batch pricing");
  if (committedSavings > 0) extras.push("20% committed capacity");
  const extrasText = extras.length > 0 ? ` plus ${extras.join(", ")}` : "";

  if (strategy === "downgrade") {
    return `Switch from ${currentModel.name} to ${recommendedModel.name} for lower token rates${extrasText}.`;
  }
  if (strategy === "routing" && routedSmallModel) {
    return `Route ${Math.round(ROUTING_SMALL_SHARE * 100)}% of requests to ${routedSmallModel.name} while keeping ${Math.round(ROUTING_CURRENT_SHARE * 100)}% on ${currentModel.name}${extrasText}.`;
  }
  if (alreadyOnCheapestEligible) {
    return `${currentModel.name} is already the cheapest eligible model for this quality tier${extrasText}.`;
  }
  return `Keep ${currentModel.name}${extrasText}.`;
}

/**
 * Evaluates a single workload line using the strict 6-step deterministic lever order:
 * 1. Current monthly cost at list price
 * 2. Model downgrade (cheapest eligible model for task & quality requirement)
 * 3. Routing (70% to cheapest Tier 3 model, 30% on current; mutually exclusive with downgrade)
 * 4. Prompt caching (applied to the resulting model(s) after step 2/3)
 * 5. Batch pricing (applied to batchableShare on the resulting model(s) after caching)
 * 6. Committed capacity (flat 20% off final optimised list price)
 */
export function evaluateWorkloadLine(
  input: WorkloadLineInput
): WorkloadLineResult {
  const requestsPerMonth = nonNegative(input.requestsPerMonth);
  const avgInputTokens = nonNegative(input.avgInputTokens);
  const avgOutputTokens = nonNegative(input.avgOutputTokens);
  const repeatedPrefixShare = clamp01(input.repeatedPrefixShare);
  const batchableShare = clamp01(input.batchableShare);

  const currentModel = findModel(input.model);
  const currentTier = getModelTier(currentModel.id, input.taskType);
  const allowedMaxTier = maxAllowedTier(input.qualityRequirement);

  // Step 1: Current monthly cost at list price
  const currentCost = computeListCost(
    currentModel,
    requestsPerMonth,
    avgInputTokens,
    avgOutputTokens
  );

  // Step 2: Model downgrade — find all eligible models meeting quality requirement
  const eligibleModels = MODELS.map((m) => ({
    model: m,
    tier: getModelTier(m.id, input.taskType),
    monthlyCost: computeListCost(
      m,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens
    ),
  }))
    .filter((item) => item.tier <= allowedMaxTier)
    .sort((a, b) => {
      if (a.monthlyCost !== b.monthlyCost) return a.monthlyCost - b.monthlyCost;
      if (a.tier !== b.tier) return a.tier - b.tier;
      return a.model.id.localeCompare(b.model.id);
    });

  const topThreeOptions: ModelOptionSummary[] = eligibleModels
    .slice(0, 3)
    .map((item) => ({
      modelId: item.model.id,
      modelName: item.model.name,
      provider: item.model.provider,
      tier: item.tier,
      monthlyCost: item.monthlyCost,
      tradeOff: describeTradeOff(
        item.model,
        item.tier,
        currentModel,
        currentTier,
        item.monthlyCost,
        currentCost
      ),
    }));

  const bestDowngrade = eligibleModels[0];
  const alreadyOnCheapestEligible =
    bestDowngrade !== undefined && bestDowngrade.model.id === currentModel.id;

  const downgradeCost =
    bestDowngrade && bestDowngrade.monthlyCost < currentCost
      ? bestDowngrade.monthlyCost
      : currentCost;
  const potentialDowngradeSavings = Math.max(0, currentCost - downgradeCost);

  // Step 3: Routing — 70% to cheapest Tier 3 model for task, 30% on current model.
  // Disallowed when qualityRequirement is "frontier" so frontier-only traffic isn't routed to Tier 3.
  const tier3Candidates = MODELS.map((m) => ({
    model: m,
    tier: getModelTier(m.id, input.taskType),
    monthlyCost: computeListCost(
      m,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens
    ),
  }))
    .filter((item) => item.tier <= 3)
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const cheapestSmall = tier3Candidates[0]?.model;
  let routingCost = currentCost;
  if (
    input.qualityRequirement !== "frontier" &&
    cheapestSmall &&
    cheapestSmall.id !== currentModel.id
  ) {
    const smallLegCost = computeListCost(
      cheapestSmall,
      requestsPerMonth * ROUTING_SMALL_SHARE,
      avgInputTokens,
      avgOutputTokens
    );
    const currentLegCost = computeListCost(
      currentModel,
      requestsPerMonth * ROUTING_CURRENT_SHARE,
      avgInputTokens,
      avgOutputTokens
    );
    routingCost = Math.min(currentCost, smallLegCost + currentLegCost);
  }
  const potentialRoutingSavings = Math.max(0, currentCost - routingCost);

  // Downgrade and routing are alternatives; pick the better one, never both.
  let strategy: "downgrade" | "routing" | "none" = "none";
  let downgradeSavings = 0;
  let routingSavings = 0;
  let recommendedModel = currentModel;
  let routedSmallModel: Model | undefined;

  if (
    potentialDowngradeSavings > 0 &&
    potentialDowngradeSavings >= potentialRoutingSavings &&
    bestDowngrade
  ) {
    strategy = "downgrade";
    downgradeSavings = potentialDowngradeSavings;
    recommendedModel = bestDowngrade.model;
  } else if (potentialRoutingSavings > 0 && cheapestSmall) {
    strategy = "routing";
    routingSavings = potentialRoutingSavings;
    routedSmallModel = cheapestSmall;
  }

  const costAfterStep3 = currentCost - downgradeSavings - routingSavings;

  // Step 4: Prompt caching on the model(s) the line ends up on after step 2/3
  let cachingSavings = 0;
  if (strategy === "routing" && routedSmallModel) {
    cachingSavings =
      computeCachingSavingsForModel(
        routedSmallModel,
        requestsPerMonth * ROUTING_SMALL_SHARE,
        avgInputTokens,
        repeatedPrefixShare
      ) +
      computeCachingSavingsForModel(
        currentModel,
        requestsPerMonth * ROUTING_CURRENT_SHARE,
        avgInputTokens,
        repeatedPrefixShare
      );
  } else {
    cachingSavings = computeCachingSavingsForModel(
      recommendedModel,
      requestsPerMonth,
      avgInputTokens,
      repeatedPrefixShare
    );
  }
  cachingSavings = Math.min(costAfterStep3, Math.max(0, cachingSavings));
  const costAfterStep4 = costAfterStep3 - cachingSavings;

  // Step 5: Batch pricing on the batchableShare after caching
  let batchSavings = 0;
  if (strategy === "routing" && routedSmallModel) {
    batchSavings =
      computeBatchSavingsForModel(
        routedSmallModel,
        requestsPerMonth * ROUTING_SMALL_SHARE,
        avgInputTokens,
        avgOutputTokens,
        repeatedPrefixShare,
        batchableShare
      ) +
      computeBatchSavingsForModel(
        currentModel,
        requestsPerMonth * ROUTING_CURRENT_SHARE,
        avgInputTokens,
        avgOutputTokens,
        repeatedPrefixShare,
        batchableShare
      );
  } else {
    batchSavings = computeBatchSavingsForModel(
      recommendedModel,
      requestsPerMonth,
      avgInputTokens,
      avgOutputTokens,
      repeatedPrefixShare,
      batchableShare
    );
  }
  batchSavings = Math.min(costAfterStep4, Math.max(0, batchSavings));
  const costAfterStep5 = costAfterStep4 - batchSavings;

  // Step 6: Committed capacity (flat 20% off final optimised list price)
  const committedSavings = Math.max(0, costAfterStep5 * COMMITTED_DISCOUNT);
  const finalCost = Math.max(0, costAfterStep5 - committedSavings);

  const totalSavings =
    downgradeSavings +
    routingSavings +
    cachingSavings +
    batchSavings +
    committedSavings;

  return {
    id: input.id,
    label: input.label,
    currentModel,
    recommendedModel,
    strategy,
    routedSmallModel,
    currentCost,
    finalCost,
    savings: {
      downgrade: downgradeSavings,
      routing: routingSavings,
      caching: cachingSavings,
      batch: batchSavings,
      committed: committedSavings,
      total: totalSavings,
    },
    topThreeOptions,
    alreadyOnCheapestEligible,
    reason: buildLineReason({
      strategy,
      currentModel,
      recommendedModel,
      routedSmallModel,
      alreadyOnCheapestEligible,
      cachingSavings,
      batchSavings,
      committedSavings,
    }),
  };
}

/**
 * Evaluates a full multi-line LLM workload by summing per-line results.
 */
export function evaluateWorkload(
  lines: readonly WorkloadLineInput[]
): CostAnalysisResult {
  const lineResults = lines.map(evaluateWorkloadLine);

  const currentMonthlyCost = lineResults.reduce(
    (sum, line) => sum + line.currentCost,
    0
  );
  const optimisedMonthlyCost = lineResults.reduce(
    (sum, line) => sum + line.finalCost,
    0
  );
  const monthlySavings = Math.max(0, currentMonthlyCost - optimisedMonthlyCost);
  const annualSavings = monthlySavings * 12;

  return {
    currentMonthlyCost,
    optimisedMonthlyCost,
    monthlySavings,
    annualSavings,
    alreadyEfficient: monthlySavings < ALREADY_EFFICIENT_THRESHOLD_USD,
    lines: lineResults,
  };
}
