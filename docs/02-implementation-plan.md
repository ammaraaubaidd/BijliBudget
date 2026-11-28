# 02 — Implementation Plan: BijliBudget

## 1. Architecture Overview

BijliBudget will be built as a **client-only React + TypeScript + Vite** single-page application structured by feature, backed by a centralized `localStorage` state store with seeded realistic Pakistani household demo data.

```
src/
├── assets/                  # Approved bijlibudget-logo.svg
├── styles/
│   ├── tokens.css           # Shared CSS custom properties (colors, spacing, radii, typography, shadows)
│   └── global.css           # Reset, focus-visible rings, reduced-motion rules, app shell frame
├── types/
│   └── energy.ts            # TypeScript interfaces for Household, Tariff, Reading, Appliance, Budget, Alert, Scenario
├── data/
│   ├── seedData.ts          # Initial demo data matching the approved flow sheets (PKR, 168 kWh, 4 appliances, etc.)
│   └── calculators.ts       # Pure functions: meter usage, bill breakdown, appliance kWh/PKR, what-if savings, validators
├── state/
│   └── AppContext.tsx       # React Context + localStorage persistence, Undo stack, Toast/Feedback queue, Demo error toggle
├── components/
│   ├── ui/                  # Button, Card, Input, Select, PillBadge, NoticeBox, Toggle, Dialog, Toast, ProgressBar
│   ├── layout/              # AppShell (mobile-first 430px frame), TopHeader (back, step/title, bell), BottomNav (4 pills)
│   ├── charts/              # Inline SVG BarChart (weekly/monthly) & HorizontalBar (appliance breakdown)
│   └── illustrations/       # AnimatedLogo (01) + 3 coordinated soft-3D SVG onboarding illustrations (02, 03, 04)
├── features/
│   ├── onboarding/          # Screens 01–04
│   ├── setup/               # Screens 05–12
│   ├── overview/            # Screen 13
│   ├── readings/            # Screens 14–15
│   ├── appliances/          # Screens 16–21
│   ├── budget/              # Screens 22–24 (Budget, Alert Preferences, Notifications)
│   └── insights/            # Screens 25–26 (What-If, Usage Insights)
├── App.tsx                  # React Router configuration & first-launch redirect guard
└── main.tsx                 # Entry point
```

---

## 2. Route Map (All 26 Approved Screens)

| Screen ID | Route Path | Component | Nav Bar |
| :--- | :--- | :--- | :--- |
| `01` | `/welcome` | `LogoRevealScreen` | Hidden |
| `02` | `/onboarding/1` | `OnboardingScreen` (step 1) | Hidden |
| `03` | `/onboarding/2` | `OnboardingScreen` (step 2) | Hidden |
| `04` | `/onboarding/3` | `OnboardingScreen` (step 3) | Hidden |
| `05` | `/setup/home` | `HomeSetupScreen` | Hidden |
| `06` | `/setup/tariff` | `TariffSetupScreen` | Hidden |
| `07` | `/setup/tracking` | `TrackingChoiceScreen` | Hidden |
| `08` | `/setup/meter` | `SetupMeterScreen` | Hidden |
| `09` | `/setup/review` | `ReviewUsageScreen` | Hidden |
| `10` | `/setup/monitor` | `FindMonitorScreen` | Hidden |
| `11` | `/setup/pairing` | `PairingProgressScreen` | Hidden |
| `12` | `/setup/estimate` | `EstimateBreakdownScreen` | Hidden |
| `13` | `/` | `OverviewScreen` | Overview |
| `14` | `/readings` | `UsageHistoryScreen` | Readings |
| `15` | `/readings/new`, `/readings/:id` | `ReadingDetailsScreen` | Readings |
| `16` | `/appliances` | `ApplianceListScreen` | Appliances |
| `17` | `/appliances/add` | `ChooseApplianceScreen` | Appliances |
| `18` | `/appliances/add/:type/method` | `ApplianceMethodScreen` | Appliances |
| `19` | `/appliances/add/:type/manual`, `/appliances/:id/edit` | `ManualApplianceScreen` | Appliances |
| `20` | `/appliances/add/:type/connect` | `ConnectSmartApplianceScreen` | Appliances |
| `21` | `/appliances/:id` | `ApplianceDetailsScreen` | Appliances |
| `22` | `/budget` | `MonthlyBudgetScreen` | Hidden (Back to Overview) |
| `23` | `/alerts` | `AlertPreferencesScreen` | Hidden (Back) |
| `24` | `/notifications` | `NotificationsScreen` | Hidden (Back) |
| `25` | `/insights/what-if` | `WhatIfScreen` | Insights |
| `26` | `/insights` | `UsageInsightsScreen` | Insights |

**First-launch guard**: If `onboardingCompleted === false` in `localStorage`, `/` redirects to `/welcome`. Returning users land directly on `/` (`13 Overview`). Users can also replay onboarding or reset demo data from a subtle footer/settings link if desired.

---

## 3. Illustrations & Logo Animation Plan

1. **Screen 01 — Animated `bijlibudget-logo.svg` Reveal**:
   - **Sequence**:
     1. Meter arc (`stroke-dashoffset`) draws smoothly (`0ms–550ms`).
     2. Tick marks fade in (`450ms–650ms`).
     3. Blue lightning bolt scales/fades into place (`550ms–800ms`).
     4. `BijliBudget` wordmark & `"Energy, made clear."` subtitle fade in (`750ms–1050ms`).
   - **Controls**: `"Skip animation"` button always visible and keyboard-focusable; auto-advances to `/onboarding/1` after ~2.2s (or immediately on Skip/Enter).
   - **Reduced Motion**: Under `@media (prefers-reduced-motion: reduce)`, render the static logo immediately with no spatial/stroke animation.
2. **Screen 02 — Soft 3D-Style SVG: Home & Meter**:
   - Rounded house silhouette with soft cool-blue roof gradient, subtle drop shadow, and an attached meter dial with lightning badge.
3. **Screen 03 — Soft 3D-Style SVG: Grouped Appliances**:
   - Coordinated perspective composition of a ceiling/pedestal fan, rounded refrigerator, and washing machine/AC unit in soft `#EEF4FF` / `#2F63F2` / `#17243C` tones.
4. **Screen 04 — Soft 3D-Style SVG: Budget Meter & Savings Cue**:
   - Rounded circular gauge with `#2F63F2` progress arc, `PKR` pill badge, and `+` savings cue.

---

## 4. State, Data Model & Persistence (`localStorage`)

All state is stored under `bijlibudget_state_v1` in `localStorage`:
- `onboardingCompleted: boolean`
- `household`: `{ name, provider, size }`
- `tariff`: `{ planType, ratePerKwh, fixedCharges }`
- `trackingMode`: `'manual' | 'monitor'` (`monitorConnected: boolean`)
- `readings`: Array of `{ id, date, previousReading, currentReading, kwh, estimatedBill, source: 'manual' | 'monitor', createdAt }`
- `appliances`: Array of `{ id, type, name, trackingMethod: 'manual' | 'smart', powerKw, hoursPerDay, daysPerMonth, monthlyKwh, connected?: boolean }`
- `budget`: `{ monthlyTargetPkr, alertThresholdPct }`
- `alertPreferences`: `{ budgetNearing, readingReminder, deviceDisconnected, weeklySummary }`
- `notifications`: Array of `{ id, type, title, message, timestamp, read }`
- `savedScenarios`: Array of `{ id, applianceId, hoursReduced, monthlySavingsPkr, createdAt }`

---

## 5. Required Dialogs, Validation & Feedback States

- **Inline Field Validation**:
  - Meter reading (`08`, `15`): blank, non-numeric, `< 0`, `=== previousReading` ("Repeated reading: current reading matches previous 12,450 units"), `< previousReading` ("Current reading cannot be lower than previous 12,450 units"), `> previousReading + 5000` ("Unusually high jump (> 5,000 kWh). Please double-check your meter digits.").
  - Home setup (`05`), Tariff (`06`), Appliance (`19`), Budget (`22`): required fields, positive numeric bounds.
- **Confirmation Dialogs**:
  - Unsaved changes confirmation (`Discard changes` / `Keep editing`) when navigating away from dirty forms.
  - Delete confirmation (`Delete` / `Cancel`) for readings and appliances, followed by a toast with **Undo** (`5s` window).
- **Progress, Failure & Recovery States**:
  - Monitor (`10–11`) & Smart Appliance (`20`) discovery: `Searching...` → `Found` (with option in UI to simulate `No compatible device`, `Pairing timeout`, or `Connection lost` so evaluators can test every recovery path!).
  - Cancel connection returns cleanly to tracking choice / manual entry.
  - Save failure simulation / retry banner if storage write fails.
- **Empty States**:
  - Empty reading history (`14`), empty appliance list (`16`), empty notifications (`24`) with clear guidance and primary action button.

---

## 6. Responsive & Accessibility Approach

- **Mobile-first**: Designed for `360px–430px` viewports; on tablet/desktop (`> 480px`), centered in a clean `430px` elevated mobile frame on `#F4F7FC` canvas so phone proportions are never awkwardly stretched.
- **Accessibility**:
  - Semantic HTML (`<main>`, `<nav>`, `<header>`, `<button>`, `<label htmlFor>`).
  - Visible `2px solid #2F63F2` `:focus-visible` outlines.
  - `aria-live="polite"` for toasts, validation alerts, and pairing status.
  - Non-color status cues (icons + text badges `Estimated`, `Measured`, `FOUND`, `Sample tariff`).
  - `prefers-reduced-motion: reduce` disables transitions and logo reveal motion.

---

## 7. Milestone Order (Proceeding Directly to Phase 3)

1. Scaffold Vite + React + TypeScript + React Router + `lucide-react`.
2. Create `tokens.css`, `global.css`, `types/energy.ts`, `calculators.ts`, `seedData.ts`, and `AppContext.tsx`.
3. Build reusable `ui/`, `layout/`, `charts/`, and `illustrations/` components.
4. Implement Onboarding (`01–04`) and Setup (`05–12`).
5. Implement Main App (`13–26`) with all validation, dialogs, undo, and simulated device states.
6. Write `docs/03-hci-design-rationale.md` and `README.md`.
7. Run `npm run build` and verify all routes, TypeScript types, and interactive flows.
