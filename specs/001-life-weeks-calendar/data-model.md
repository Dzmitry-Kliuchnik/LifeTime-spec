# Data Model: Life Weeks Calendar

**Date**: 2025-10-19
**Feature**: C:\DK\ITREX_OTHER\LifeTime-spec\specs\001-life-weeks-calendar\spec.md

## Entities

### UserProfile
- birthDate: DATE (YYYY-MM-DD)
- lifeExpectancyYears: INTEGER (range 1..130; default 90)
- weekStartDay: TEXT (enum: Monday, Sunday) default Monday

Validation:
- birthDate must be a valid past date.
- lifeExpectancyYears within range; clamp and explain on UI.

### LifeWeek (derived)
- index: INTEGER (0-based)
- startDate: DATE
- endDate: DATE
- status: TEXT (past | current | future)

Derived; not persisted.

## Relationships
- UserProfile 1→N LifeWeek (computed on the fly for display)

## SQLite Schema (browser via WASM)

```sql
CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  birth_date TEXT NOT NULL,
  life_expectancy_years INTEGER NOT NULL CHECK (life_expectancy_years BETWEEN 1 AND 130),
  week_start_day TEXT NOT NULL CHECK (week_start_day IN ('Monday','Sunday'))
);

-- Singleton row (id=1)
```

## State Transitions
- Setting profile creates/updates singleton row.
- Viewing app computes LifeWeek grid based on profile and current date.
