export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek";

export type ModelTier = "flagship" | "mid-tier" | "smallest";

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  pricingUrl: string;
}

export interface Model {
  id: string;
  name: string;
  provider: ProviderId;
  tier: ModelTier;
  /** Standard input price in USD per 1M tokens. */
  inputPricePer1M: number;
  /** Standard output price in USD per 1M tokens. */
  outputPricePer1M: number;
  /** Prompt cache write price in USD per 1M tokens, or null if not supported / no separate write fee. */
  cacheWritePricePer1M: number | null;
  /** Prompt cache read (hit) price in USD per 1M tokens, or null if not supported. */
  cacheReadPricePer1M: number | null;
  /** Batch API discount percentage (e.g. 50 for 50% off), or null if not supported. */
  batchDiscountPercent: number | null;
  /** Optional short note on pricing conditions (e.g. off-peak rate, context threshold). */
  notes?: string;
  sourceUrl: string;
  checkedOn: string;
}

export const PROVIDERS: readonly ProviderInfo[] = [
  {
    id: "openai",
    name: "OpenAI",
    pricingUrl: "https://developers.openai.com/api/docs/pricing",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    pricingUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
  },
  {
    id: "google",
    name: "Google (Gemini)",
    pricingUrl: "https://aistudio.google.com/docs/pricing",
  },
  {
    id: "mistral",
    name: "Mistral",
    pricingUrl: "https://docs.mistral.ai/inference/pricing",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    pricingUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
  },
] as const;

export const MODELS: readonly Model[] = [
  // OpenAI
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    tier: "flagship",
    inputPricePer1M: 8.0,
    outputPricePer1M: 40.0,
    cacheWritePricePer1M: 10.0,
    cacheReadPricePer1M: 0.4,
    batchDiscountPercent: 50,
    notes: "Short context (<=272k input tokens); 30m cache write rate.",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    tier: "mid-tier",
    inputPricePer1M: 2.0,
    outputPricePer1M: 10.0,
    cacheWritePricePer1M: 2.5,
    cacheReadPricePer1M: 0.1,
    batchDiscountPercent: 50,
    notes: "Short context (<=272k input tokens); 30m cache write rate.",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    tier: "smallest",
    inputPricePer1M: 0.1,
    outputPricePer1M: 0.5,
    cacheWritePricePer1M: 0.125,
    cacheReadPricePer1M: 0.01,
    batchDiscountPercent: 50,
    notes: "Short context (<=272k input tokens); 30m cache write rate.",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-18",
  },

  // Anthropic
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "anthropic",
    tier: "flagship",
    inputPricePer1M: 8.0,
    outputPricePer1M: 40.0,
    cacheWritePricePer1M: 10.0,
    cacheReadPricePer1M: 0.2,
    batchDiscountPercent: 50,
    notes: "5-minute cache write rate (1h write is $16.00/1M).",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "anthropic",
    tier: "flagship",
    inputPricePer1M: 4.0,
    outputPricePer1M: 20.0,
    cacheWritePricePer1M: 5.0,
    cacheReadPricePer1M: 0.2,
    batchDiscountPercent: 50,
    notes: "5-minute cache write rate (1h write is $8.00/1M).",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "anthropic",
    tier: "mid-tier",
    inputPricePer1M: 2.0,
    outputPricePer1M: 10.0,
    cacheWritePricePer1M: 2.5,
    cacheReadPricePer1M: 0.1,
    batchDiscountPercent: 50,
    notes: "5-minute cache write rate (1h write is $4.00/1M).",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    tier: "smallest",
    inputPricePer1M: 0.1,
    outputPricePer1M: 0.5,
    cacheWritePricePer1M: 0.125,
    cacheReadPricePer1M: 0.01,
    batchDiscountPercent: 50,
    notes: "Prompts up to 100k tokens; 5-minute cache write rate.",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedOn: "2026-12-18",
  },

  // Google (Gemini)
  {
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    provider: "google",
    tier: "flagship",
    inputPricePer1M: 4.0,
    outputPricePer1M: 20.0,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.2,
    batchDiscountPercent: 50,
    notes: "Implicit context caching only (explicit caching not supported).",
    sourceUrl: "https://aistudio.google.com/docs/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "google",
    tier: "mid-tier",
    inputPricePer1M: 1.5,
    outputPricePer1M: 7.5,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.075,
    batchDiscountPercent: 50,
    notes: "Implicit context caching only (explicit caching not supported).",
    sourceUrl: "https://aistudio.google.com/docs/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "google",
    tier: "smallest",
    inputPricePer1M: 0.3,
    outputPricePer1M: 2.5,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.03,
    batchDiscountPercent: 50,
    notes: "Context caching also bills $1.00/1M tokens/hour storage.",
    sourceUrl: "https://aistudio.google.com/docs/pricing",
    checkedOn: "2026-12-18",
  },

  // Mistral
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    tier: "flagship",
    inputPricePer1M: 0.7,
    outputPricePer1M: 2.1,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.07,
    batchDiscountPercent: 50,
    notes: "Batch 50% discount per Mistral pricing FAQ.",
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "mistral-5-flash",
    name: "Mistral 5 Flash",
    provider: "mistral",
    tier: "mid-tier",
    inputPricePer1M: 0.21,
    outputPricePer1M: 0.6,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.025,
    batchDiscountPercent: 50,
    notes: "Batch 50% discount per Mistral pricing FAQ.",
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedOn: "2026-12-18",
  },
  {
    id: "mistral-5-nano",
    name: "Mistral 5 Nano",
    provider: "mistral",
    tier: "smallest",
    inputPricePer1M: 0.105,
    outputPricePer1M: 0.3,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.0125,
    batchDiscountPercent: 50,
    notes: "Batch 50% discount per Mistral pricing FAQ.",
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedOn: "2026-12-18",
  },

  // DeepSeek
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    tier: "flagship",
    inputPricePer1M: 0.66,
    outputPricePer1M: 1.98,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.022,
    batchDiscountPercent: null,
    notes: "Off-peak rates shown (peak hours are 2x: $1.32 in / $3.96 out / $0.044 cache hit).",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedOn: "2026-12-18",
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    tier: "smallest",
    inputPricePer1M: 0.15,
    outputPricePer1M: 0.6,
    cacheWritePricePer1M: null,
    cacheReadPricePer1M: 0.003,
    batchDiscountPercent: null,
    notes: "Off-peak rates shown (peak hours are 2x: $0.30 in / $1.20 out / $0.006 cache hit).",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedOn: "2026-12-18",
  },
] as const;
