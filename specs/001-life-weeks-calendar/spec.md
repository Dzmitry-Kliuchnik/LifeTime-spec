# Feature Specification: Life Weeks Calendar

**Feature Branch**: `001-life-weeks-calendar`  
**Created**: 2025-10-19  
**Status**: Draft  
**Input**: User description: "Build an app that will show how many week have been passed since my birthday. Additionally that calendar should show my future life expected, also in weeks."

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - See My Life in Weeks (Priority: P1)

As a person tracking my life, I want to view a calendar of weeks since my birth and weeks remaining based on an expected lifespan so that I can understand how much time has passed and visualize what remains.

**Why this priority**: This is the core value proposition and provides an immediate, visual, and motivational representation of time.

**Independent Test**: Providing a birth date and life expectancy displays a grid of week cells, with past weeks clearly distinguished from future weeks.

**Acceptance Scenarios**:

1. Given a valid birth date and life expectancy in years, When I open the calendar, Then I see a grid of week cells where past weeks are visually distinct from future weeks.
2. Given today’s date is within the life expectancy range, When I view the grid, Then the current week is clearly indicated.

---

### User Story 2 - Configure My Details (Priority: P2)

As a user, I want to set or change my birth date and expected lifespan, so the calendar accurately reflects my unique timeline.

**Why this priority**: Personalization is required for accuracy and ongoing relevance.

**Independent Test**: Updating birth date or expectancy updates the grid and counts accordingly.

**Acceptance Scenarios**:

1. Given I open Settings, When I change my birth date and save, Then the past-week count and grid update immediately.
2. Given I set an expected lifespan (in years), When I increase or decrease it, Then total future weeks and grid size adjust accordingly.

---

### User Story 3 - Understand Counts at a Glance (Priority: P3)

As a user, I want to see numeric summaries (weeks lived, weeks remaining, and total expected weeks) so I can quickly interpret the visualization.

**Why this priority**: Numeric context complements the visual grid and supports quick comprehension.

**Independent Test**: Counters display correct values based on the configured inputs and current date.

**Acceptance Scenarios**:

1. Given my birth date and life expectancy are set, When I view the app, Then it shows weeks lived, weeks remaining, and total expected weeks.
2. Given today advances to a new week, When I revisit the app, Then the weeks lived increases by one and weeks remaining decreases by one.

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- Birth date in the future: Do not allow; show clear validation error.
- Life expectancy too small or too large (e.g., < 1 year or > 130 years): Show validation and clamp to supported range with explanation.
- Leap years and week boundaries: Use calendar-aware date math; document rule for defining the “current week”.
- Timezone differences: Calculations based on user’s local time; explicitly define “week starts on” assumption in UI copy.
- No access to local storage or preferences not saved: App works with session defaults; saving is optional.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST display a week-based calendar from birth to expected lifespan, distinguishing past, current, and future weeks.
- **FR-002**: System MUST allow users to input and update birth date (YYYY-MM-DD) and life expectancy (years).
- **FR-003**: System MUST compute and display weeks lived, weeks remaining, and total expected weeks.
- **FR-004**: System MUST validate inputs and provide clear error messages for invalid dates or unrealistic expectancy ranges.
- **FR-005**: System SHOULD remember user inputs locally for convenience; operation MUST NOT depend on persistence.
- **FR-006**: System MUST define and apply a consistent rule for “current week” (e.g., week starts on Monday; configurable later).

### Non-Functional Requirements (Constitution-Aligned)

- **NFR-001 (Code Quality)**: Code MUST pass formatting and linting with zero errors; new warnings documented.
- **NFR-002 (Testing)**: Add unit/integration/contract tests; keep coverage ≥ 80% overall; 100% on critical paths.
- **NFR-003 (UX Consistency)**: If UI, use shared design tokens/components; meet WCAG 2.1 AA; consistent copy.
- **NFR-004 (Performance)**: Declare budgets (e.g., p95 latency ≤ 300 ms; UI input-to-render ≤ 100 ms) and
  define how they will be measured.

*Example of marking unclear requirements:*

- **FR-006**: System MUST authenticate users via [NEEDS CLARIFICATION: auth method not specified - email/password, SSO, OAuth?]
- **FR-007**: System MUST retain user data for [NEEDS CLARIFICATION: retention period not specified]

### Key Entities *(include if feature involves data)*

- **UserProfile (local-only)**: birthDate (date), lifeExpectancyYears (integer), weekStartDay (enum; default Monday).
- **LifeWeek**: index (int), dateRange (start/end), status (past/current/future).

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001 (UX)**: 90% of new users can set birth date and expectancy and view the calendar without assistance.
- **SC-002 (Performance)**: UI input-to-render for changing inputs ≤ 100 ms p95; initial render ≤ 300 ms p95.
- **SC-003 (Quality)**: No lint errors; public-facing logic documented; complexity thresholds respected.
- **SC-004 (Testing)**: Automated tests cover ≥ 80% overall; critical calculations covered 100%; no flaky tests.

## Assumptions

- Birth date and life expectancy are provided by the user and need not be verified externally.
- Life expectancy default: 90 years if not specified.
- Week starts on Monday by default; current week includes today.
- Local preferences may be stored in local storage or equivalent; feature functions without storage.

