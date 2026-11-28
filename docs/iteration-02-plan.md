# Iteration 02 — Implementation plan

Companion to `docs/iteration-02-dropdown-audit.md`. Scoped to the issues in the brief; no rebuild, no new real-world data claims.

## Files to update

| File | Change |
|------|--------|
| `src/features/readings/ReadingsScreens.tsx` | Rebuild New/Edit Reading form state and validation (details below). |
| `src/data/calculators.ts` | Add `localTodayISO()` helper; keep `validateMeterReading` for value checks (record-context checks live in the screen where the readings list is available). |
| `src/state/AppContext.tsx` | `loadState()` migration: dedupe readings by date (keep latest `createdAt`), sort newest first — heals `localStorage` polluted by the old prefill bug. |
| `src/features/readings/ReadingsScreens.tsx` (history chart) and `src/features/insights/InsightsScreens.tsx` | Derive the latest bar's label from the latest reading's date instead of the literal `'Nov'`. |
| `src/features/setup/SetupScreens.tsx` | Provider select gains `Other (enter manually)` + manual input + demo-list hint. |
| `src/components/preview/DevicePreview.tsx` | Stable preset classes, `Custom size…`, explicit default, preset-picker Add device, 2-device cap. |
| `src/components/preview/preview.module.css` | Styles for the add-device menu, custom-size inputs, disabled states, wrapping gallery. |

## New Reading vs Edit Reading (`ReadingDetailsScreen`)

- **New Reading (`/readings/new`)**
  - Current-reading input starts **blank** — no prefill of the last saved value.
  - Reading date defaults to the user's **local current date** (`localTodayISO()`, computed once per mount).
  - Latest saved reading is shown as **read-only context** in the existing blue notice (`Last saved reading: X units · date`); it is used as `previousReading` when saving.
  - First-reading case (empty history): the notice is replaced by "This will be your first saved reading…" and `previousReading` saves as `0`.
  - `isDirty` = input non-empty or date ≠ today, so back/cancel still guard correctly.
- **Edit Reading (`/readings/:id`)**
  - Prefills **only** the selected record's current reading and date; header stays `EDIT READING`; previous-reading context shows that record's own `previousReading` (with the date of the reading preceding it, when one exists).
- **Validation (inline, beside the field)**
  - Duplicate date (any other reading already saved on that date) → error under the date field: names the date and the conflicting record.
  - Duplicate meter value (same current reading saved on another date) → error under the reading field.
  - Date earlier than (or equal to) the previous saved reading's date → error under the date field, showing the previous reading's date.
  - Existing value checks from `validateMeterReading` (empty, non-numeric, repeated/lower value, implausible jump) remain under the reading field.

## History integrity

- `AppContext.saveReading` already sorts newest-first; the `loadState` migration additionally dedupes by date so a stale store cannot show two conflicting entries for one date.
- Seed data stays as-is (three unique dates) and remains explicitly demo data.

## Device preview shell

- Presets become stable size classes: `Compact · 360 × 800`, `Standard · 393 × 852`, `Large · 412 × 915`, `Custom size…`.
- Initial workspace: exactly one `Compact` mockup — selector label always matches the visible frame.
- `+ Add device` opens a preset menu: the three profiles (profiles already open are shown as disabled/added) plus `Custom size`. Selecting one appends that profile. At two devices the button is disabled with a tooltip; no further frames can crowd the workspace.
- Custom size renders two small W/H number inputs (280–600 × 600–1024 px) in that mockup's control row; the frame resizes live.
- Switching presets only changes viewport dimensions — the shared app tree keeps its route and data (all mockups render the same live app, so state is inherently shared).
- All controls stay in `DevicePreview.tsx` / the shell; nothing enters the app UI.

## Verification

1. `npm run dev`, open Overview, History, New Reading, Edit Reading in the preview.
2. New Reading: blank value, today's date, last-saved context; save → single new history entry, no duplicate date.
3. Duplicate-date and lower-value attempts show inline errors.
4. Edit Reading loads only the selected record.
5. Device selector switches sizes without losing route/data; Add device menu prevents duplicates and caps at two.
6. `npm run build` passes.
