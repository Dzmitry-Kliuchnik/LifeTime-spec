# Research: Life Weeks Calendar

**Date**: 2025-10-19
**Feature**: C:\DK\ITREX_OTHER\LifeTime-spec\specs\001-life-weeks-calendar\spec.md

## Decisions

1. SQLite in Browser
- Decision: Use official SQLite3 WASM with OPFS for local persistence of preferences (birth date, life expectancy, week start).
- Rationale: Meets “local only” requirement, durable across sessions, no server.
- Alternatives: IndexedDB (simpler, no SQL), LocalStorage (key-value only), WebSQL (deprecated).

2. Week Calculation Rule
- Decision: Use ISO-8601 week rule (week starts Monday); current week includes today.
- Rationale: Predictable, aligns with many locales; matches spec assumptions.
- Alternatives: Locale-dependent start day; configurable setting (deferred).

3. Accessibility
- Decision: Target WCAG 2.1 AA; tokens for contrast; keyboard navigation for grid and settings.
- Rationale: Constitution gate; ensures consistent UX.
- Alternatives: Visual-only cues (rejected), AA without tokens (harder to enforce consistency).

4. Performance Measurement
- Decision: Use Performance API marks/measure for initial render and input-to-render; sample locally and document p95.
- Rationale: Lightweight, no extra libs; aligns with budgets.
- Alternatives: External profilers (overkill), synthetic lab-only (less representative).

## Best Practices

- Date math: Prefer native Date and Intl APIs; avoid heavy libraries; keep pure functions in domain.
- WASM: Lazy-load WASM and init DB after first render; keep UI functional without DB.
- Testing: Unit test week math and validation; exercise rendering with jsdom; measure perf in integration harness.

## Alternatives Considered

- No DB (LocalStorage only): Simpler, but no structured query and migration model; acceptable fallback if OPFS unsupported.
- Adding UI frameworks: Rejected to honor minimal dependency principle.
- Allowing image uploads: Out of scope per spec; retained as non-goal.
