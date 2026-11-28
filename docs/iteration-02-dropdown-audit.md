# Iteration 02 — Dropdown & default-data audit

Date: 29 Nov 2026. Scope: every dropdown / select / choice list in the outer device-preview shell and in the BijliBudget app screens, plus hard-coded default values that can go stale.

The reference recording never opens either menu, so every list below was read directly from source code, not inferred from the video.

## 1. In-app dropdowns and choice lists

| # | Location | Control | Current options | Default selection | Data source | Intentional sample? | Proposed correction |
|---|----------|---------|-----------------|-------------------|-------------|--------------------|---------------------|
| 1 | Setup → Set up your home (`SetupScreens.tsx`, HomeSetupScreen) | `<select>` "Electricity provider" | LESCO (Lahore), K-Electric (Karachi), IESCO (Islamabad), MEPCO (Multan), FESCO (Faisalabad), GEPCO (Gujranwala), PESCO (Peshawar), HESCO (Hyderabad), SEPCO (Sukkur), QESCO (Quetta) | `LESCO (Lahore)` (seed) | `PAKISTAN_PROVIDERS` in `src/data/seedData.ts` | Provider names are public DISCO names; the list itself is illustrative | Keep the list (stable, factual names), add an `Other (enter manually)` option that reveals a manual text input so no one is forced to pick a provider they don't use. Add a hint that the list is a demo list. |
| 2 | Setup → Choose your tariff (`SetupScreens.tsx`, TariffSetupScreen) | `<select>` "Plan type" | `Residential - sample`, `Protected slab - sample`, `Time-of-use - sample` | `Residential - sample` (seed) | Inline array in the screen | Yes — every option is already labelled "- sample", and an amber "Sample tariff only" notice sits beside the rate fields | No change. Rates are entered manually; no official tariff data is implied. |
| 3 | Budget → Monthly budget (`BudgetScreens.tsx`) | Pill radio group "Alert me when estimate reaches" | 70%, 80%, 90%, 100% | 80% (seed budget) | Inline `[70, 80, 90, 100]` | No — fixed percentages, not data | No change. Matches the approved flow sheet. |
| 4 | Insights → Usage insights (`InsightsScreens.tsx`) | Period tabs | 3M / 6M / 12M | 6M | Inline | No | No change. |
| 5 | Appliances → Choose appliance (`AppliancesScreens.tsx`) | Card grid of appliance types | ac, fan, fridge, washer (+ meta defaults) | — (explicit user choice) | `APPLIANCE_META` in the screen | Yes — demo defaults (kW, hours) | No change for this iteration; values are labelled sample in copy. |
| 6 | Setup → Enter meter reading (`SetupScreens.tsx`, SetupMeterScreen) | Text/date inputs prefilled with 12450 / 12618, 1 Oct → 28 Oct 2026 | — | Hard-coded sample period | Inline | Yes — guided setup demo of the two-field flow | No change (this is the onboarding walkthrough, not a user data entry point). Noted for transparency. |

## 2. Outer device-preview shell dropdowns

| # | Location | Control | Current options | Default selection | Data source | Intentional sample? | Proposed correction |
|---|----------|---------|-----------------|-------------------|-------------|--------------------|---------------------|
| 7 | Preview toolbar → per-device selector (`DevicePreview.tsx`) | `<select>` "Device size" | `Compact (360 × 800)`, `iPhone (393 × 852)`, `Android (412 × 915)` | First mockup starts at `iPhone (393 × 852)` in code; new mockups via "+ Add device" start at `Android (412 × 915)` | Inline `PRESETS` array | Presentation shell only | Replace with stable size classes: `Compact · 360 × 800`, `Standard · 393 × 852`, `Large · 412 × 915`, plus `Custom size…` with W/H inputs. Make the initial mockup default `Compact` explicitly so the selector always matches the visible frame. |
| 8 | Preview toolbar → `+ Add device` (`DevicePreview.tsx`) | Button that appends a mockup immediately | — (no choice offered; always adds an Android 412×915 frame) | — | Inline | Presentation shell only | Turn into a preset picker: opens a menu of the available profiles (already-open profiles disabled), caps the workspace at two side-by-side devices, no accidental duplicates or crowding. |

## 3. Stale defaults and duplicated fixture data

| Location | Problem | Root cause |
|----------|---------|-----------|
| `src/features/readings/ReadingsScreens.tsx:112–121` (ReadingDetailsScreen, "NEW READING") | New Reading prefills current reading `12790` and date `2026-11-28` — the previous entry's values. Saving it creates a second reading for 28 Nov 2026 (172 kWh ≈ PKR 4,923 next to the seed's 168 kWh ≈ PKR 4,820), which is exactly the duplicated history seen at 21–29 s in the recording. | Hard-coded stale prefill strings in the form's `useState` initialisers and `isDirty` check. |
| `src/features/readings/ReadingsScreens.tsx:104–105` | Fallback previous reading `12450` / `2026-10-01` hard-coded for the no-readings case. | Hard-coded fallbacks; will be replaced by an explicit "first reading" state. |
| `src/features/readings/ReadingsScreens.tsx` (UsageHistoryScreen chart) and `src/features/insights/InsightsScreens.tsx` (UsageInsightsScreen chart) | Latest bar label is always the literal `'Nov'` regardless of the latest reading's actual date. | Hard-coded chart label; will be derived from the latest reading's date. |
| `src/data/seedData.ts` | Checked for duplicate dates: the three seed readings (30 Sep, 31 Oct, 28 Nov 2026) are unique. **The seed is not the source of the duplicates in the recording** — those were created at runtime by the New Reading prefill bug and persisted to `localStorage`. | Behavior bug, not fixture bug. |
| `src/state/AppContext.tsx` (`loadState`) | Previously saved `localStorage` state (including any duplicate-date readings from the old bug) is loaded verbatim, so stale duplicates survive code fixes. | No dedupe/migration on load. |
| `validateMeterReading` (`src/data/calculators.ts`) | Validates value ranges but has no knowledge of existing readings: duplicate dates, duplicate meter values, and dates earlier than the previous reading are accepted. | Missing context checks. |

## 4. Real-world data policy

- Provider names are the public names of Pakistani distribution companies and are stable; they are kept as a demo picker with an `Other (enter manually)` escape hatch.
- Tariff numbers remain explicitly sample (`- sample` labels + amber notice). No official tariff tables are introduced in this iteration.
- All demo-only controls (monitor discovery, save-error simulation) remain inside the prototype UI and labelled as demo.
