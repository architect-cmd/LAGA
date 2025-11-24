# Repository Guidelines

## Project Structure & Module Organization
- App Router code sits in `src/app/`; `layout.tsx` defines global chrome while `page.tsx` and `ClientBody.tsx` orchestrate feature views.
- UI primitives stay in `src/components/ui/`; Kimi-specific dashboards, queues, and upload flows live in `src/components/kimi/`.
- Domain logic is split across `src/lib/analysis`, `src/lib/audio`, `src/lib/legal`, `src/lib/reports`, `src/lib/transcription`, and `src/lib/workflow`; shared helpers live in `src/lib/utils.ts`.
- Global state is implemented with Zustand in `src/store/legal-store.ts`; share contracts in `src/types/`, and co-locate assets with their owning feature.

## Build, Test, and Development Commands
- `npm install` or `bun install` syncs dependencies; stick with one tool per branch to avoid lock-file churn.
- `npm run dev` launches the Turbopack dev server on port 3000.
- `npm run build` compiles the production bundle; `npm run start` serves that build for smoke tests.
- `npm run lint` runs Biome linting with auto-fix plus `tsc --noEmit`; resolve issues before committing.
- `npm run format` runs Biome formatting so diffs stay reviewable.

## Coding Style & Naming Conventions
- Prefer TypeScript function components with named exports; reserve default exports for single-purpose modules.
- Biome enforces two-space indentation, double quotes, and ordered imports—run the formatter instead of hand-tuning whitespace.
- Use kebab-case file names for React components (`audio-uploader.tsx`), camelCase for utilities, and PascalCase for component symbols.
- Tailwind tokens live in `globals.css` and `tailwind.config.ts`; favor utilities before writing custom CSS.

## Testing Guidelines
- This snapshot ships without an automated harness; include a test plan in every PR and add Jest + React Testing Library coverage under `src/__tests__/` or `*.test.tsx` files when introducing executable tests.
- Until automated coverage exists, document manual QA (browsers, screen sizes, accessibility checks) and update `package.json` if you add new test commands.

## Commit & Pull Request Guidelines
- Git history is absent in this export, so follow Conventional Commit prefixes (e.g., `feat: add transcript summarizer`) to keep future history searchable.
- Squash commits unless a reviewer asks otherwise, summarize scope and risk in the PR description, and link tracking issues.
- Attach screenshots or clips for UI changes, list regression checks performed, flag required environment variables, and confirm `npm run lint` succeeded before requesting review.
