# Cost Engine Notes

This document explains the deterministic lever order, constants, and provider-specific assumptions in `src/lib/engine/cost-engine.ts`.

## Lever Order (and Why)

Each workload line is evaluated in this exact sequence so levers never double-count:

1. **Current monthly cost (list price)**: Baseline monthly spend on the user's current model (`requestsPerMonth * avgInputTokens * inputPricePer1M / 1e6 + requestsPerMonth * avgOutputTokens * outputPricePer1M / 1e6`).
2. **Model downgrade**: Finds the cheapest model whose quality tier for `taskType` meets `qualityRequirement` (`frontier` -> Tier 1, `good_enough` -> Tier <= 2, `cheapest` -> Tier <= 3). Also returns the top 3 eligible options.
3. **Routing (`70%` / `30%` split)**: Evaluates sending `ROUTING_SMALL_SHARE = 0.7` (70%) of requests to the cheapest Tier 3 model for the task and keeping `ROUTING_CURRENT_SHARE = 0.3` (30%) on the current model. Disabled when `qualityRequirement === "frontier"` so frontier-only workloads are not downgraded to Tier 3. **Downgrade and routing are mutually exclusive alternatives** for the same traffic; we pick whichever yields lower list cost and set the other lever's savings to `0`.
4. **Prompt caching**: Applied to the model(s) the line ends up on *after* Step 2/3, never on a replaced model. Uses `CACHE_WRITE_REFRESH_SHARE = 0.05` (5% cache writes) and `CACHE_READ_HIT_SHARE = 0.95` (95% cache hits) on the repeated prefix (`repeatedPrefixShare`) to account for periodic cache TTL refreshes (e.g. 5-minute TTL on Anthropic, 30-minute TTL on OpenAI). If a provider/model has no cache read pricing or `requestsPerMonth <= 1`, caching savings are `0`.
5. **Batch pricing**: Applied to `batchableShare` on the model(s) the line ends up on *after* caching.
6. **Committed capacity (`COMMITTED_DISCOUNT = 0.2`)**: A flat 20% discount applied last to the final optimised list price after all token-level and API-level levers.

Because each step computes `costAfter = costBefore - leverSavings`, the lever amounts telescope and sum **exactly** to `currentCost - finalCost`.

## Batch + Caching Interaction by Provider

- **OpenAI** (`https://developers.openai.com/api/docs/pricing`): Batch pricing table lists 50% off both standard and cached token rates. **Stacks with caching.**
- **Anthropic** (`https://platform.claude.com/docs/en/about-claude/pricing`): Explicitly states prompt caching multipliers stack with the 50% Batch API discount. **Stacks with caching.**
- **Google Gemini** (`https://aistudio.google.com/docs/pricing`): Batch API provides 50% off standard rates and supports context caching. **Stacks with caching.**
- **Mistral** (`https://mistral.ai/pricing/`): Batch API reduces list price by 50% and cached input reduces input cost by up to 90%, but official docs do not confirm whether both stack. **Assumed NOT to stack**; on the `batchableShare`, the engine takes the cheaper of keeping prompt caching vs. applying the 50% batch discount to list price.
- **DeepSeek** (`https://api-docs.deepseek.com/quick_start/pricing/`): No Batch API is listed on the official pricing page, so batch savings are `0`.
