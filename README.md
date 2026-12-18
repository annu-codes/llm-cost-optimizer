# LLM Cost Optimizer

A free web app that helps engineering teams and founders analyze their LLM API workloads, compare models across providers, and uncover deterministic savings from model downgrades, prompt caching, batch pricing, and routing.

## Quick Start

1. Copy `.env.example` to `.env.local` and fill in any required keys:

   ```bash
   cp .env.example .env.local
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production bundle
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run Vitest unit tests
