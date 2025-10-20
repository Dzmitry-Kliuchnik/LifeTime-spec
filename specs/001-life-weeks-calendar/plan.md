# Implementation Plan: Life Weeks Calendar

**Branch**: `001-life-weeks-calendar` | **Date**: 2025-10-19 | **Spec**: C:\DK\ITREX_OTHER\LifeTime-spec\specs\001-life-weeks-calendar\spec.md
**Input**: Feature specification from `/specs/001-life-weeks-calendar/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a lightweight web app that visualizes life in weeks from birth to expected lifespan and shows
weeks lived, remaining, and total. Use Vite with vanilla HTML/CSS/JS and the fewest libraries.
Persist only user metadata (birth date, life expectancy, week start preference) locally using SQLite
via WebAssembly (OPFS) in the browser.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: HTML5, CSS3, JavaScript (ES2022+); Node.js LTS for tooling  
**Primary Dependencies**: Vite (dev/build). Optional dev-only: Vitest (unit tests).  
**Storage**: SQLite via official sqlite3 WASM with OPFS (browser local file system)  
**Testing**: Vitest for unit; minimal DOM tests using jsdom; manual UX checklist; optional Playwright later  
**Target Platform**: Modern desktop/mobile browsers supporting OPFS and WebAssembly
**Project Type**: Single-page web app (single project)  
**Performance Goals**: Initial render ≤ 300 ms p95; input-to-render ≤ 100 ms p95; 60 fps steady-state  
**Constraints**: Minimal dependencies; WCAG 2.1 AA; offline-capable; local-only data; no image uploads  
**Scale/Scope**: Single user; local device only; one primary screen + settings drawer

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The plan MUST declare how it satisfies the Constitution Quality Gates:

- Code Quality: Use Prettier and ESLint with standard rules; keep modules small; complexity < 10 per fn.
- Testing: Vitest unit tests for week math and boundaries; coverage ≥ 80% overall, 100% critical paths.
- User Experience: Vanilla components with a shared CSS variables file (design tokens); WCAG 2.1 AA.
- Performance: Budgets set above; measure using Performance API + lightweight benchmarks.

Gate Evaluation (pre-design): PASS — no violations anticipated.

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```
src/
├── app/
│   ├── main.js           # bootstrap + state
│   ├── view.js           # render grid, counters
│   ├── styles.css        # tokens + layout
│   └── storage.js        # sqlite wasm init + CRUD for preferences
├── domain/
│   ├── life.js           # week calculations (pure functions)
│   └── validation.js     # input validation rules
public/
└── sqlite3.wasm          # sqlite wasm asset (if required by distro)

tests/
├── unit/
│   ├── life.spec.js
│   └── validation.spec.js
└── integration/
  └── render.spec.js    # jsdom-based render tests (fast)
```

**Structure Decision**: Single web project with Vite. Domain logic isolated in `src/domain` for testability.
WASM asset in `public/` if the chosen SQLite build requires it.

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |

## Phase 0: Outline & Research

Unknowns and research topics:
- Browser SQLite strategy: official sqlite3 WASM + OPFS capabilities and fallbacks.
- Week calculations: ISO-8601 (week starts Monday) vs locale-based; choose consistent rule.
- Accessibility specifics: color contrast, focus management, keyboard navigation.
- Performance measurement: approach for input-to-render and initial render p95 locally.

Planned research tasks:
- Research SQLite WASM with OPFS for local-only persistence.
- Find best practices for date/week math without heavy libraries.
- Validate WCAG 2.1 AA checklist items applicable to this UI.
- Define lightweight benchmarking using Performance API.

Deliverable: `research.md` with decisions, rationale, alternatives.

## Phase 1: Design & Contracts

Prerequisite: `research.md` complete.

Artifacts to produce:
- `data-model.md` with `UserProfile` and any derived structures used by the grid.
- Contracts (`/contracts/openapi.yaml`) for local-controller API parity (future-proof testing).
- `quickstart.md` describing how to run, test, and verify budgets & UX checks.

Re-evaluate Constitution Gates post-design (target PASS).

