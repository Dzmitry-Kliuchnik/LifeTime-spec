# Quickstart: Life Weeks Calendar

**Date**: 2025-10-19

## Goals
- Run locally with Vite
- Validate UX and performance budgets
- Verify local persistence with SQLite WASM + OPFS

## Prerequisites
- Node.js LTS
- Modern browser with OPFS and WASM support

## Run

```powershell
# install deps
npm install

# start dev server
npm run dev
```

## Test

```powershell
npm test
```

## Verify
- Set birth date and life expectancy; grid shows past/current/future weeks.
- Check Accessibility (WCAG 2.1 AA): contrast, keyboard nav, focus visible.
- Performance: initial render ≤ 300 ms p95; input-to-render ≤ 100 ms p95.
- Data persists across refresh (if OPFS supported). If not, app still functions with session defaults.
