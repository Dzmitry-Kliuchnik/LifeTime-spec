# LifeTime Spec Constitution

<!--
Sync Impact Report
- Version change: N/A → 1.0.0
- Modified principles: [template placeholders] →
	1) Code Quality Discipline
	2) Testing Standards (NON-NEGOTIABLE)
	3) User Experience Consistency
	4) Performance and Efficiency
- Added sections: Filled Section 2 (Quality Gates), Filled Section 3 (Development Workflow and Review Process)
- Removed sections: Template Principle 5 (not required by user request)
- Templates requiring updates:
	✅ .specify/templates/plan-template.md (Constitution Check aligned)
	✅ .specify/templates/spec-template.md (success criteria prompts expanded)
	✅ .specify/templates/tasks-template.md (tests now REQUIRED)
	⚠ .specify/templates/commands/* — directory not present in repo (no action)
- Follow-up TODOs:
	• TODO(RATIFICATION_DATE): Original adoption date not recorded; maintainers to supply.
-->

## Core Principles

### I. Code Quality Discipline

- MUST enforce a single automated code style formatter for all supported languages.
- MUST pass linting with zero errors; new warnings require explicit, temporary allowlist entries
  with owner and expiration.
- SHOULD use static typing where the language/tooling supports it; public contracts MUST be typed.
- MUST avoid dead code and duplication; cyclomatic complexity > 10 or functions > 50 LOC require
  justification in the PR description.
- MUST document public modules/APIs with purpose and usage examples.

Rationale: Consistent, simple, and readable code lowers maintenance cost and defect rates.

### II. Testing Standards (NON-NEGOTIABLE)

- MUST include automated tests for every new behavior and for all bug fixes.
- Test pyramid: unit tests for logic, integration tests for cross-module behavior, and contract/E2E
  tests for external interfaces and primary user journeys.
- Coverage: ≥ 80% overall and ≥ 100% on critical paths; coverage MUST not drop on any change.
- Tests MUST be deterministic, isolated, and fast; no flaky tests allowed in main.
- Red-Green-Refactor is encouraged; at minimum, tests MUST be written in the same PR and executed in CI.

Rationale: Reliable, change-resistant systems require executable specifications and fast feedback.

### III. User Experience Consistency

- If a user interface exists, it MUST use shared design tokens/components and follow the repository’s
  UX copy and interaction guidelines to ensure consistent navigation and terminology.
- Accessibility: UI deliverables MUST meet WCAG 2.1 AA where applicable.
- Error messages MUST be actionable, consistent in tone, and include next steps.
- UX acceptance criteria MUST be present in specs and validated via review or automated checks where possible.

Rationale: Consistency and accessibility improve usability, reduce support, and build trust.

### IV. Performance and Efficiency

- Each feature MUST declare performance budgets during planning and validate them before completion.
- Default budgets (override in plan when domain-specific):
  - Service endpoints: p95 latency ≤ 300 ms under expected load.
  - Interactive UI actions: p95 input-to-render ≤ 100 ms; steady-state 60 fps.
  - Batch/CLI: complete typical runs within agreed SLA; provide progress for > 2 s tasks.
- Changes MUST include basic benchmarking or measurements relevant to the budget.
- Regressions beyond budget require either optimization in the PR or an owned follow-up with deadline.

Rationale: Performance is a feature; explicit budgets guide design trade-offs and prevent regressions.

## Quality Gates

The following gates are mandatory before merge and release:

1. Code Quality
   - Formatter applied; lint passes with zero errors and no new warnings without allowlist.
   - Complexity/duplication review performed; public APIs documented.
2. Testing
   - Tests exist for new/changed behavior; CI is green; coverage thresholds met.
   - No flaky tests permitted on default branch.
3. User Experience (if UI present)
   - Uses shared tokens/components; UX checklist completed; accessibility at WCAG 2.1 AA.
4. Performance
   - Budgets declared in plan; evidence (benchmarks/metrics) provided; no budget regressions.

## Development Workflow and Review Process

- All work begins with a plan/spec that includes UX acceptance and performance budgets where applicable.
- PRs MUST include: summary, scope of change, tests, and impact on performance/UX.
- At least one maintainer review is required; for risky changes, two approvals are recommended.
- CI MUST run format, lint, tests, and any defined performance checks.
- Definition of Done includes passing all Quality Gates above.

## Governance

- This Constitution supersedes conflicting practices in this repository.
- Amendments require a PR that:
  - Describes the governance change and rationale.
  - Updates this file with a new version per semantic rules and today’s amendment date.
  - Includes a Sync Impact Report and any required template updates.
- Versioning policy for this Constitution:
  - MAJOR: Principle removals/redefinitions that are backward incompatible.
  - MINOR: New principles/sections or materially expanded guidance.
  - PATCH: Clarifications or non-semantic refinements.
- Compliance: Reviewers MUST verify Constitution adherence; exceptions require explicit, time-bound
  waivers recorded in the PR.

**Version**: 1.0.0 | **Ratified**: 2025-10-19: Original adoption date not recorded | **Last Amended**: 2025-10-19
