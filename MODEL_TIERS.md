# Model Quality Tiers

Tiers:
- **Tier 1**: Frontier (flagship capability)
- **Tier 2**: Strong mid-tier (intelligence/cost balance)
- **Tier 3**: Good-enough / cheap (high-volume, cost-sensitive)

## chat

| Model | Tier | Source | Note |
| :--- | :---: | :--- | :--- |
| `gpt-6.3-astra` | 1 | https://developers.openai.com/api/docs/models | OpenAI flagship model for hardest projects and complex reasoning. |
| `gpt-6.2-sol` | 2 | https://developers.openai.com/api/docs/models | OpenAI go-to model for everyday work balancing intelligence and cost. |
| `gpt-6-luna` | 3 | https://developers.openai.com/api/docs/models | OpenAI most efficient model for cost-sensitive, high-volume workloads. |
| `claude-fable-5-2` | 1 | https://platform.claude.com/docs/en/models/overview | Anthropic top-tier model for demanding reasoning. |
| `claude-opus-5-5` | 1 | https://platform.claude.com/docs/en/models/overview | Anthropic default recommendation for most workloads and knowledge work. |
| `claude-sonnet-5-5` | 2 | https://platform.claude.com/docs/en/models/overview | Anthropic mid-tier balancing speed and intelligence. |
| `claude-haiku-5-5` | 3 | https://platform.claude.com/docs/en/models/overview | Anthropic fastest, lowest-cost model for high-volume tasks. |
| `gemini-4-carbon` | 1 | https://aistudio.google.com/docs/pricing | Google most capable reasoning model. |
| `gemini-4-hydrogen` | 2 | https://aistudio.google.com/docs/pricing | Google mid-tier model bringing speed and efficiency for everyday work. |
| `gemini-3.5-flash-lite` | 3 | https://aistudio.google.com/docs/pricing | Google cost-efficient model for high-volume tasks. |
| `mistral-large-4` | 1 | https://docs.mistral.ai/models | Mistral most capable flagship model. |
| `mistral-5-flash` | 2 | https://docs.mistral.ai/models | Mistral mid-tier balancing frontier intelligence, speed, and cost. |
| `mistral-5-nano` | 3 | https://docs.mistral.ai/models | Mistral compact model for cost-sensitive, high-volume workloads. |
| `deepseek-v4-pro` | 1 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Priced and positioned as DeepSeek's higher-tier Pro model; no public chat benchmark opened. |
| `deepseek-flash` | 3 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Priced as DeepSeek's low-cost Flash tier ($0.15/$0.60 off-peak); no public chat benchmark opened. |

## classification/extraction

| Model | Tier | Source | Note |
| :--- | :---: | :--- | :--- |
| `gpt-6.3-astra` | 1 | https://developers.openai.com/api/docs/models | **JUDGMENT**: Flagship capability tier; OpenAI docs do not list classification-specific benchmarks. |
| `gpt-6.2-sol` | 2 | https://developers.openai.com/api/docs/models | **JUDGMENT**: Mid-tier everyday model; OpenAI docs do not list classification-specific benchmarks. |
| `gpt-6-luna` | 3 | https://developers.openai.com/api/docs/models | OpenAI most efficient model for focused, high-volume tasks. |
| `claude-fable-5-2` | 1 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Flagship reasoning model; Anthropic recommends Haiku 5.5 for classification/extraction. |
| `claude-opus-5-5` | 1 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Flagship model; Anthropic docs highlight it for coding/knowledge work rather than classification. |
| `claude-sonnet-5-5` | 2 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Mid-tier speed/intelligence balance; no classification benchmark listed in overview. |
| `claude-haiku-5-5` | 3 | https://platform.claude.com/docs/en/models/overview | Anthropic docs explicitly recommend Haiku 5.5 for classification, extraction, and routing. |
| `gemini-4-carbon` | 1 | https://aistudio.google.com/docs/pricing | **JUDGMENT**: Flagship reasoning tier; no classification-specific benchmark in pricing docs. |
| `gemini-4-hydrogen` | 2 | https://aistudio.google.com/docs/pricing | **JUDGMENT**: Mid-tier efficiency model; no classification-specific benchmark in pricing docs. |
| `gemini-3.5-flash-lite` | 3 | https://aistudio.google.com/docs/pricing | Google docs describe it as cost-efficient for simple data processing and high-volume tasks. |
| `mistral-large-4` | 1 | https://docs.mistral.ai/models | **JUDGMENT**: Flagship model; Mistral docs highlight coding/cybersecurity rather than classification. |
| `mistral-5-flash` | 2 | https://docs.mistral.ai/models | **JUDGMENT**: Mid-tier model; Mistral docs highlight agentic/coding workloads. |
| `mistral-5-nano` | 3 | https://docs.mistral.ai/models | Mistral compact model built for high-volume, latency- and cost-sensitive tasks. |
| `deepseek-v4-pro` | 1 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Flagship Pro tier; no classification benchmark opened. |
| `deepseek-flash` | 3 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Low-cost Flash tier; no classification benchmark opened. |

## summarisation

| Model | Tier | Source | Note |
| :--- | :---: | :--- | :--- |
| `gpt-6.3-astra` | 1 | https://developers.openai.com/api/docs/models | **JUDGMENT**: Flagship 1.05M context model; no summarisation-specific benchmark in docs. |
| `gpt-6.2-sol` | 2 | https://developers.openai.com/api/docs/models | **JUDGMENT**: Mid-tier everyday model with 1.05M context; no summarisation benchmark in docs. |
| `gpt-6-luna` | 3 | https://developers.openai.com/api/docs/models | **JUDGMENT**: Cost-efficient high-volume model with 1.05M context; no summarisation benchmark in docs. |
| `claude-fable-5-2` | 1 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Flagship 1M context model; no summarisation-specific benchmark in overview. |
| `claude-opus-5-5` | 1 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Flagship knowledge-work model with 1M context; no summarisation benchmark in overview. |
| `claude-sonnet-5-5` | 2 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Mid-tier 1M context model; no summarisation benchmark in overview. |
| `claude-haiku-5-5` | 3 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Lowest-cost Claude model; no summarisation benchmark in overview. |
| `gemini-4-carbon` | 1 | https://aistudio.google.com/docs/pricing | **JUDGMENT**: Flagship 1M context model; no summarisation benchmark in pricing docs. |
| `gemini-4-hydrogen` | 2 | https://aistudio.google.com/docs/pricing | **JUDGMENT**: Mid-tier 1M context model; no summarisation benchmark in pricing docs. |
| `gemini-3.5-flash-lite` | 3 | https://aistudio.google.com/docs/pricing | **JUDGMENT**: Cost-efficient Flash-Lite tier; no summarisation benchmark in pricing docs. |
| `mistral-large-4` | 1 | https://docs.mistral.ai/models | **JUDGMENT**: Flagship Mistral tier; no summarisation benchmark in docs. |
| `mistral-5-flash` | 2 | https://docs.mistral.ai/models | **JUDGMENT**: Mid-tier Mistral model; no summarisation benchmark in docs. |
| `mistral-5-nano` | 3 | https://docs.mistral.ai/models | **JUDGMENT**: Compact cost-sensitive Mistral model; no summarisation benchmark in docs. |
| `deepseek-v4-pro` | 1 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Flagship 1M context Pro tier; no summarisation benchmark opened. |
| `deepseek-flash` | 3 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Low-cost 1M context Flash tier; no summarisation benchmark opened. |

## code generation

| Model | Tier | Source | Note |
| :--- | :---: | :--- | :--- |
| `gpt-6.3-astra` | 1 | https://developers.openai.com/api/docs/models | OpenAI flagship model explicitly recommended for complex reasoning and coding. |
| `gpt-6.2-sol` | 2 | https://developers.openai.com/api/docs/models | OpenAI go-to mid-tier model explicitly positioned for everyday coding. |
| `gpt-6-luna` | 3 | https://developers.openai.com/api/docs/models | **JUDGMENT**: Positioned as efficient high-volume model; coding quality not benchmarked in overview. |
| `claude-fable-5-2` | 1 | https://platform.claude.com/docs/en/models/overview | Anthropic flagship model for demanding reasoning when Opus 5.5 evals fall short. |
| `claude-opus-5-5` | 1 | https://platform.claude.com/docs/en/models/overview | Anthropic docs explicitly position Opus 5.5 for long-running agentic coding. |
| `claude-sonnet-5-5` | 2 | https://platform.claude.com/docs/en/models/overview | Anthropic mid-tier balancing speed and intelligence. |
| `claude-haiku-5-5` | 3 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Lowest-cost Claude tier; docs position it for classification/routing rather than coding. |
| `gemini-4-carbon` | 1 | https://aistudio.google.com/docs/pricing | Google docs explicitly position Carbon for complex software engineering. |
| `gemini-4-hydrogen` | 2 | https://aistudio.google.com/docs/pricing | Google docs explicitly position Hydrogen for everyday coding workflows. |
| `gemini-3.5-flash-lite` | 3 | https://aistudio.google.com/docs/pricing | **JUDGMENT**: Cost-efficient tier; docs highlight translation and simple data processing rather than coding. |
| `mistral-large-4` | 1 | https://docs.mistral.ai/models | Mistral docs explicitly call Large 4 its most capable model for agentic coding. |
| `mistral-5-flash` | 2 | https://docs.mistral.ai/models | Mistral docs explicitly position Flash for agentic and coding workloads. |
| `mistral-5-nano` | 3 | https://docs.mistral.ai/models | **JUDGMENT**: Compact cost-sensitive model; docs do not highlight coding. |
| `deepseek-v4-pro` | 1 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Flagship Pro tier; no coding benchmark opened. |
| `deepseek-flash` | 3 | https://api-docs.deepseek.com/ | **JUDGMENT**: Low-cost Flash tier; DeepSeek docs highlight agent capabilities, not coding benchmarks. |

## RAG/Q&A

| Model | Tier | Source | Note |
| :--- | :---: | :--- | :--- |
| `gpt-6.3-astra` | 1 | https://developers.openai.com/api/docs/models | **JUDGMENT**: Flagship 1.05M context with File search tool; no RAG-specific benchmark in docs. |
| `gpt-6.2-sol` | 2 | https://developers.openai.com/api/docs/models | **JUDGMENT**: Mid-tier 1.05M context with File search tool; no RAG-specific benchmark in docs. |
| `gpt-6-luna` | 3 | https://developers.openai.com/api/docs/models | **JUDGMENT**: High-volume 1.05M context with File search tool; no RAG-specific benchmark in docs. |
| `claude-fable-5-2` | 1 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Flagship 1M context model; no RAG-specific benchmark in overview. |
| `claude-opus-5-5` | 1 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Flagship knowledge-work model with 1M context; no RAG benchmark in overview. |
| `claude-sonnet-5-5` | 2 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Mid-tier 1M context model; no RAG benchmark in overview. |
| `claude-haiku-5-5` | 3 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Lowest-cost Claude tier; no RAG benchmark in overview. |
| `gemini-4-carbon` | 1 | https://aistudio.google.com/docs/pricing | Google docs highlight high factual accuracy and 1M context with grounding. |
| `gemini-4-hydrogen` | 2 | https://aistudio.google.com/docs/pricing | **JUDGMENT**: Mid-tier 1M context model; no RAG-specific benchmark in pricing docs. |
| `gemini-3.5-flash-lite` | 3 | https://aistudio.google.com/docs/pricing | **JUDGMENT**: Cost-efficient tier; no RAG-specific benchmark in pricing docs. |
| `mistral-large-4` | 1 | https://docs.mistral.ai/models | **JUDGMENT**: Flagship Mistral tier; no RAG-specific benchmark in docs. |
| `mistral-5-flash` | 2 | https://docs.mistral.ai/models | **JUDGMENT**: Mid-tier Mistral model; no RAG-specific benchmark in docs. |
| `mistral-5-nano` | 3 | https://docs.mistral.ai/models | **JUDGMENT**: Compact cost-sensitive Mistral model; no RAG-specific benchmark in docs. |
| `deepseek-v4-pro` | 1 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Flagship 1M context Pro tier; no RAG benchmark opened. |
| `deepseek-flash` | 3 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Low-cost 1M context Flash tier; no RAG benchmark opened. |

## agentic/multi-step

| Model | Tier | Source | Note |
| :--- | :---: | :--- | :--- |
| `gpt-6.3-astra` | 1 | https://developers.openai.com/api/docs/models | OpenAI flagship model for hardest projects with Functions and Computer use. |
| `gpt-6.2-sol` | 2 | https://developers.openai.com/api/docs/models | OpenAI docs explicitly position Sol for powering agents at scale. |
| `gpt-6-luna` | 3 | https://developers.openai.com/api/docs/models | **JUDGMENT**: High-volume tier with tool support; docs do not position it for complex multi-step agents. |
| `claude-fable-5-2` | 1 | https://platform.claude.com/docs/en/models/overview | Anthropic docs explicitly position Fable 5.2 for long-horizon agentic work. |
| `claude-opus-5-5` | 1 | https://platform.claude.com/docs/en/models/overview | Anthropic docs explicitly position Opus 5.5 for long-running agentic coding and knowledge work. |
| `claude-sonnet-5-5` | 2 | https://platform.claude.com/docs/en/models/overview | Anthropic mid-tier with adaptive thinking and tool use. |
| `claude-haiku-5-5` | 3 | https://platform.claude.com/docs/en/models/overview | **JUDGMENT**: Lowest-cost Claude tier; docs position it for latency-sensitive routing/classification. |
| `gemini-4-carbon` | 1 | https://aistudio.google.com/docs/pricing | Google docs explicitly position Carbon for autonomous multi-step agents. |
| `gemini-4-hydrogen` | 2 | https://aistudio.google.com/docs/pricing | Google docs explicitly position Hydrogen for everyday agentic workflows. |
| `gemini-3.5-flash-lite` | 3 | https://aistudio.google.com/docs/pricing | Google docs explicitly describe it as cost-efficient for high-volume agentic tasks. |
| `mistral-large-4` | 1 | https://docs.mistral.ai/models | Mistral docs explicitly position Large 4 as its most capable model for agentic coding. |
| `mistral-5-flash` | 2 | https://docs.mistral.ai/models | Mistral docs explicitly position Flash for agentic and coding workloads. |
| `mistral-5-nano` | 3 | https://docs.mistral.ai/models | Mistral docs explicitly position Nano for high-volume, cost-sensitive agentic tasks. |
| `deepseek-v4-pro` | 1 | https://api-docs.deepseek.com/quick_start/pricing/ | **JUDGMENT**: Flagship Pro tier; no public agentic benchmark opened. |
| `deepseek-flash` | 3 | https://api-docs.deepseek.com/ | DeepSeek docs highlight V4.1-Flash-1214 agent capabilities for long-horizon tasks at Flash pricing. |

## Where I used judgment

- **Summarisation (all 15 models)**: None of the five providers' official model overview pages list summarisation-specific benchmarks or explicitly rank their models for summarisation. Each model was placed in Tier 1, 2, or 3 based on its official flagship/mid-tier/compact positioning and context window.
- **RAG/Q&A (14 of 15 models, all except `gemini-4-carbon`)**: Only `gemini-4-carbon` explicitly calls out high factual accuracy in the official docs we opened; the remaining 14 models were placed by their official capability tier and context window/tool support.
- **Classification/extraction (11 of 15 models, all except `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `mistral-5-nano`)**: Only those four cost-efficient models explicitly mention classification, extraction, routing, or simple data processing in provider docs; the Tier 1 and Tier 2 models plus `deepseek-flash` were placed by their general capability tier.
- **Code generation (`gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `mistral-5-nano`, `deepseek-v4-pro`, `deepseek-flash`)**: The four Tier 3 compact models do not highlight coding in provider docs, and DeepSeek docs do not publish coding benchmarks on the pages opened.
- **Agentic/multi-step (`gpt-6-luna`, `claude-haiku-5-5`, `deepseek-v4-pro`)**: `gpt-6-luna` and `claude-haiku-5-5` are positioned for high-volume/routing rather than multi-step agency, and `deepseek-v4-pro` has no agentic benchmark on the pages opened.
- **Chat (`deepseek-v4-pro`, `deepseek-flash`)**: DeepSeek's official docs list pricing and specs without a chat leaderboard placement, so `deepseek-v4-pro` (Tier 1) and `deepseek-flash` (Tier 3) were placed by their Pro vs. Flash pricing/positioning.
