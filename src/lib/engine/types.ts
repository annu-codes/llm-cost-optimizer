import type { Model, ProviderId } from "@/data/pricing";
import type { QualityTier, TaskType } from "@/data/tiers";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

export interface WorkloadLineInput {
  id?: string;
  label?: string;
  provider: ProviderId;
  model: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** Share of input tokens that is a repeated prefix (0 to 1). */
  repeatedPrefixShare: number;
  /** Share of requests that can wait up to 24 hours for batch pricing (0 to 1). */
  batchableShare: number;
}

export interface ModelOptionSummary {
  modelId: string;
  modelName: string;
  provider: ProviderId;
  tier: QualityTier;
  monthlyCost: number;
  tradeOff: string;
}

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  committed: number;
  total: number;
}

export interface WorkloadLineResult {
  id?: string;
  label?: string;
  currentModel: Model;
  recommendedModel: Model;
  strategy: "downgrade" | "routing" | "none";
  routedSmallModel?: Model;
  currentCost: number;
  finalCost: number;
  savings: LeverSavings;
  topThreeOptions: ModelOptionSummary[];
  alreadyOnCheapestEligible: boolean;
  reason: string;
}

export interface CostAnalysisResult {
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  alreadyEfficient: boolean;
  lines: WorkloadLineResult[];
}
