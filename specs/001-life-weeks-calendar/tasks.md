---
description: "Task list for Life Weeks Calendar"
---

# Tasks: Life Weeks Calendar

**Input**: Design documents from `/specs/001-life-weeks-calendar/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are REQUIRED per the Constitution. Include unit, integration, and contract/E2E tests as applicable.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
- Single project: `src/`, `tests/` at repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Initialize Vite project (vanilla) and base structure per plan in src/, tests/, public/
- [x] T002 Create `src/app/styles.css` with CSS variables (design tokens) and layout scaffolding
- [x] T003 [P] Configure Prettier and ESLint; add npm scripts `lint`, `format`, and CI-friendly settings
- [x] T004 [P] Add Vitest config and jsdom; create `tests/unit/` and `tests/integration/` scaffolds
- [x] T005 Add `public/index.html` shell (title, root container, accessibility landmarks)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T006 Implement `src/domain/validation.js` with input validation rules (date format, expectancy range)
- [x] T007 [P] Unit tests for validation in `tests/unit/validation.spec.js` (invalid date, future date, range checks)
- [x] T008 Implement `src/domain/life.js` with pure functions: computeWeeks, classifyWeek, counts
- [x] T009 [P] Unit tests for life math in `tests/unit/life.spec.js` (leap years, week boundaries, current week)
- [x] T010 Setup SQLite WASM init in `src/app/storage.js` (lazy load, OPFS), with fallback to in-memory
- [x] T011 [P] Integration test skeleton `tests/integration/render.spec.js` ensuring app loads without DB
- [x] T012 Add Performance API helpers in `src/app/main.js` (mark/measure wrappers)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - See My Life in Weeks (Priority: P1) 🎯 MVP

**Goal**: Visualize the calendar of weeks with past/current/future distinctions

**Independent Test**: Provide birth date and expectancy → grid renders correctly with current week highlighted

### Tests for User Story 1 ⚠️ REQUIRED

- [x] T013 [P] [US1] Integration test to render grid for a fixed profile in `tests/integration/render.spec.js`
- [x] T014 [P] [US1] Unit tests for classifyWeek statuses in `tests/unit/life.spec.js`

### Implementation for User Story 1

- [x] T015 [P] [US1] Implement `src/app/view.js` to render grid and counters (no settings yet)
- [x] T016 [US1] Implement `src/app/main.js` bootstrap to compute and render using defaults
- [x] T017 [US1] Add styles for week cells and current week indicator in `src/app/styles.css`
- [x] T018 [US1] Performance measurement: record initial render; ensure ≤ 300 ms p95 locally
- [x] T019 [US1] Accessibility pass: keyboard nav for grid, focus states, ARIA roles where applicable

**Checkpoint**: User Story 1 independently testable and demoable

---

## Phase 4: User Story 2 - Configure My Details (Priority: P2)

**Goal**: Allow users to set/update birth date and life expectancy

**Independent Test**: Changing inputs updates grid and counts immediately

### Tests for User Story 2 ⚠️ REQUIRED

- [x] T020 [P] [US2] Unit tests for input validation feedback (invalid/future date) in `tests/unit/validation.spec.js`
- [x] T021 [P] [US2] Integration test for settings update → grid updates in `tests/integration/render.spec.js`

### Implementation for User Story 2

- [x] T022 [P] [US2] Add settings UI in `src/app/view.js` (inputs for date, expectancy)
- [x] T023 [US2] Wire settings to `main.js` to recompute and re-render on change
- [x] T024 [US2] Persist profile via `storage.js` (singleton row) and load on startup
- [x] T025 [US2] Performance: input-to-render measurement; ensure ≤ 100 ms p95
- [x] T026 [US2] Accessibility: labels, validation errors announced, focus management

**Checkpoint**: User Story 2 independently testable and demoable

---

## Phase 5: User Story 3 - Understand Counts at a Glance (Priority: P3)

**Goal**: Show numeric summaries (weeks lived, remaining, total)

**Independent Test**: Counters display correct values and update with date changes

### Tests for User Story 3 ⚠️ REQUIRED

- [x] T027 [P] [US3] Unit tests for count calculations in `tests/unit/life.spec.js`
- [x] T028 [P] [US3] Integration test for counters rendering in `tests/integration/render.spec.js`

### Implementation for User Story 3

- [x] T029 [US3] Implement counters in `src/app/view.js` and ensure live updates
- [x] T030 [US3] Add styles for counters and responsive layout in `src/app/styles.css`
- [x] T031 [US3] Final UX copy review for clarity and consistency

**Checkpoint**: User Story 3 independently testable and demoable

---

## Phase N: Polish & Cross-Cutting Concerns

- [x] T032 [P] Add README with feature overview and quickstart in repository root
- [x] T033 Code cleanup and refactoring; ensure complexity thresholds
- [x] T034 Performance optimization; verify budgets still met (initial and input-to-render)
- [x] T035 Accessibility audit (contrast ratios, keyboard-only usage, screen reader hints)
- [x] T036 [P] Additional unit tests to close coverage gaps in `tests/unit/`
- [x] T037 Run quickstart.md validation (manual steps + checklist)

---

## Dependencies & Execution Order

### Phase Dependencies
- Setup (Phase 1): No dependencies
- Foundational (Phase 2): Depends on Setup completion - BLOCKS all user stories
- User Stories (Phase 3+): Depend on Foundational completion; can run in parallel if staffed
- Polish (Final): Depends on desired user stories completion

### User Story Dependencies
- User Story 1 (P1): No dependency on other stories
- User Story 2 (P2): Depends on User Story 1 for base rendering
- User Story 3 (P3): Depends on User Story 1 domain math and rendering hooks

### Parallel Opportunities
- Setup: T003, T004 in parallel after T001 scaffold
- Foundational: T007, T009, T011 can run in parallel
- US1: T013-T015 parallelizable; T018-T019 after base render
- US2: T020-T022 in parallel; T024 after `storage.js`
- US3: T027-T028 in parallel; T029-T031 sequential

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Setup (Phase 1)
2. Complete Foundational (Phase 2)
3. Implement and validate User Story 1
4. Stop and demo

### Incremental Delivery
1. Add User Story 2 → test independently → demo
2. Add User Story 3 → test independently → demo

