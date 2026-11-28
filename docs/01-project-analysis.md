# 01 — Project Analysis: BijliBudget

## 1. Repository & Asset Inspection

At analysis time (`d:\Bijli`), no application source code (`package.json`, `src/`, etc.) exists yet. The workspace contains the approved design and academic handoff assets:

| Asset | Purpose & Role |
| :--- | :--- |
| `bijlibudget-approved-flow-01-onboarding-and-setup.png` | Visual & flow source of truth for Screens 01–13 (logo reveal, onboarding, setup, meter/monitor, estimate, overview). |
| `bijlibudget-approved-flow-02-appliances-and-insights.png` | Visual & flow source of truth for Screens 14–26 (readings, appliances, budget, alerts, notifications, what-if, insights). |
| `bijlibudget-logo.svg` | Approved vector logo: meter arc (`#17243C`) with tick marks, lightning bolt (`#2F63F2`) masked cleanly over the arc, and `BijliBudget` wordmark. |
| `BijliBudget_Project_Proposal.pdf` | Academic Phase 1 proposal defining problem statement, Pakistani context, user groups, core features, and prototype scope. |
| `Heuristic_Evaluation_Workbook.pdf` | NN/g 10 Usability Heuristics evaluation workbook (left unfilled by this build, used to ensure every heuristic is verifiable). |

Because no existing app setup is present, we will scaffold a **React + TypeScript + Vite** client-only prototype with React Router, CSS Modules + shared CSS variables, Lucide React rounded icons, inline SVG charts/illustrations, and `localStorage`-backed sample data.

---

## 2. Product Purpose, Users & Context

### Purpose
BijliBudget helps Pakistani households understand electricity usage before the utility bill arrives, estimate monthly costs in PKR using a configurable sample tariff, track appliances (manually or via simulated smart-device pairing), set a monthly budget with threshold alerts, and test "what-if" usage changes.

### Target User Groups (from Proposal)
1. **Pakistani households / families** managing monthly utility budgets.
2. **Students & people living independently** (including shared accommodation) on tight budgets.
3. **Tenants** monitoring electricity costs tied to their residence.
4. *(Deferred in proposal)* Small household-based businesses.

### Core Constraints & Scope Boundaries
- **Client-only HCI prototype**: No backend, authentication, live utility API (LESCO/KE/IESCO), payment processing, or real smart-meter/appliance hardware integration.
- **Estimates vs. Official Bills**: All tariff and bill calculations are illustrative examples. Every bill/cost output must display `"Sample tariff"` and `"Estimate only; final bill may differ."`
- **Measured vs. Estimated**: Manual meter readings and manual appliance entries are always labelled **Estimated**. Simulated smart-device routes may display **Measured** only as a clearly identified demo state.
- **Manual Fallback Guarantee**: Manual tracking remains available for every whole-home meter and every individual appliance, even when a simulated smart device is selected, fails, or disconnects.

---

## 3. Source Facts vs. Assumptions & Discrepancies

### Source Facts
- **Color Palette & Tokens**: Primary Blue `#2F63F2`, Navy `#17243C`, Pale Blue `#EEF4FF`, Background `#F4F7FC`, Muted `#718096`, Teal `#258D76` (positive/savings/measured), Amber `#AB6A0A` (estimate notices).
- **Sample Values from Flow Sheets**:
  - Home name: `My home`, Household size: `4 people`
  - Sample tariff: `Residential - sample`, Rate: `PKR 28.50 / kWh`, Fixed charges: `PKR 350 / month`
  - Sample meter readings: Previous `12,450 units` (`1 Oct 2026`), Current `12,618 units` (`28 Oct 2026`), Period usage `168 kWh`, Estimated bill `PKR 4,820` (`Energy charges PKR 3,760` + `Fixed charges PKR 350` + `Taxes & adjustments PKR 710`).
  - Sample budget: `PKR 6,000` target, `80%` alert threshold (`PKR 4,800` projected use), `PKR 1,180 left of PKR 6,000`.
  - Sample appliances: Air conditioner (`42 kWh`, Estimated), Ceiling fan (`26 kWh`, Estimated), Refrigerator (`31 kWh`, Measured), Washing machine (`12 kWh`, Estimated).
  - Sample What-If: Reduce AC use by `2 hours a day` → Current `PKR 4,820`, With this change `PKR 4,020`, Potential difference `PKR 800`.

### Discrepancies Between References (Resolved in Favor of Approved 26-Screen Flow)
1. **Screen Count**: The Proposal (Section 10) groups the prototype into 8 primary areas, whereas the approved PNG flow sheets expand these into **26 distinct screens** (adding animated logo reveal, 3-step onboarding, 3-step setup, simulated monitor/appliance discovery & pairing, notification preferences, and notification inbox). **Resolution**: Implement all 26 approved screens.
2. **Smart Device Simulation**: The Proposal states the first version does not depend on smart-meter hardware, while the approved flow sheets include simulated compatible monitor (Screens 10–11) and smart appliance (Screen 20) pairing alongside manual entry. **Resolution**: Implement both routes with clear "Simulated / Sample device" labels and always-available manual fallback.
3. **Urdu & Adjustable Text Size**: Mentioned in Proposal Section 6 & 9 as exploratory ("may be explored"). Not present in the approved 26-screen English UI. **Resolution**: Keep the UI in clear, plain English with Pakistani cultural context (`Assalam-o-Alaikum!`, `PKR`, local DISCO names) as shown in the approved PNGs, while ensuring clean CSS typography and browser zoom/accessibility compliance.

### Documented Assumptions
- **Tariff Math**: In Screen 12, `168 kWh` yields `PKR 4,820` total (`PKR 3,760` energy + `PKR 350` fixed + `PKR 710` taxes/adjustments). Note that `168 × 28.50 = 4,788`, whereas `3,760 + 350 + 710 = 4,820` (where `3,760` reflects tiered/slab sample energy charges and `710` reflects ~17.3% sample taxes/adjustments). We will support the configurable rate (`PKR 28.50 / kWh` default) and fixed charge (`PKR 350`) in our estimator formula, computing energy charges + fixed charges + proportional sample taxes/adjustments (~17%) so that user edits to readings or rates update the breakdown dynamically while matching the seeded `168 kWh → PKR 4,820` example cleanly.
- **Appliance kWh Formula**: Prompt specifies `kW × hours/day × days/month`. Screen 19 shows `1.5 kW`, `6 hours`, `7 days` (Days per week) with `270 kWh · approx. PKR 1,260` (a sample display). We will compute `kW × hours/day × days/month` (allowing the user to enter `days/month` directly or pick `days/week` which maps to `days/month`, e.g., `7 days/week = 30 days/month` or direct `1–31` days/month) and clearly display the exact inputs used and the resulting `Estimated` kWh and PKR impact.
- **Non-blocking Open Questions**: Exact DISCO slab rates (LESCO, KE, IESCO, MEPCO, etc.) are intentionally abstracted behind the configurable `Residential - sample` tariff model.

---

## 4. Core Routes, Error & Recovery Paths

### Primary Flows
- **First Launch**: `01 (Logo)` → `02` → `03` → `04` → `05 (Home Setup)` → `06 (Tariff)` → `07 (Tracking Choice)` → [`08 → 09` Manual OR `10 → 11` Monitor] → `12 (Estimate Breakdown)` → `13 (Overview)`.
  - `Skip` on `01` skips animation to `02`; `Skip` on `02–04` jumps to `05`.
  - Returning users (onboarding completed in `localStorage`) land directly on `13 (Overview)`.
- **Main App Navigation (Bottom Pill Bar)**: `Overview (13)`, `Readings (14)`, `Appliances (16)`, `Insights (26)`.
  - From `13`: Quick actions to `Add reading (15)`, `Add appliance (17)`, `Monthly budget (22)`, `Notifications (24 via Bell)`.
  - From `14`: Tap reading or Add → `15 (Reading details / Add-Edit)`.
  - From `16`: Tap appliance → `21 (Appliance details)`; Add → `17 (Choose)` → `18 (Method)` → `19 (Manual)` or `20 (Smart pair)` → `21`.
  - From `22`: Link to `23 (Alert preferences)`.
  - From `26`: Period selector (`3M / 6M / 12M`), Appliance breakdown, link to `25 (What-if)`.

### Error, Validation & Recovery Paths
- **Meter Reading Validation (`08`, `15`)**: Blank, non-numeric, negative, repeated (`current === previous`), lower-than-previous (`current < previous`), or implausibly high (`> 5,000 kWh` in one period) triggers specific inline error/warning messages with corrective guidance.
- **Unsaved Changes (`05`, `06`, `08`, `15`, `19`, `22`, `23`)**: Navigating back with dirty form state prompts an unsaved-changes confirmation dialog.
- **Device Discovery & Pairing (`10`, `11`, `20`)**: Supports simulated `Searching → Found`, `Cancel connection` (returns to choice/manual), `Timeout / No compatible device` with `Retry` and `Continue with manual entry` fallback, and `Connection loss` recovery.
- **Delete with Undo (`14/15`, `21`)**: Deleting a reading or appliance shows a confirmation dialog, then removes the item and displays a dismissible toast with an **Undo** action.
- **Empty States (`14`, `16`, `24`)**: Clear empty-state guidance with primary CTA (e.g., "Add your first reading", "Add your first appliance", "You're all caught up").
- **Save Failure / Retry**: Simulated storage/save error toggle or recovery banner with `Retry` action.

---

## 5. HCI Principles Mapping Summary

- **Nielsen's 10 Heuristics**:
  1. *Visibility of system status*: Step pills (`STEP 1 OF 3`), pairing progress checklist, unread notification badge, budget progress bar, save confirmation toasts.
  2. *Match between system & real world*: Pakistani context (`Assalam-o-Alaikum!`, `PKR`, `kWh / units`, familiar appliances: AC, Ceiling fan, Fridge, Washing machine).
  3. *User control & freedom*: `Skip` onboarding, `Cancel connection`, `Edit` links, `Undo` after delete, unsaved-changes guard, manual fallback always available.
  4. *Consistency & standards*: Single Lucide rounded icon family, consistent top header + pill badge + bottom nav bar, uniform button hierarchy.
  5. *Error prevention*: Numeric input constraints, reading consistency check (`09`), delete confirmation dialogs, what-if disclaimer.
  6. *Recognition rather than recall*: Previous reading & date shown right below current reading (`15`), formula inputs shown alongside estimate (`19`), budget threshold PKR preview (`22`).
  7. *Flexibility & efficiency*: Returning users bypass onboarding; quick-action buttons on Overview (`13`); keyboard navigation & shortcuts.
  8. *Aesthetic & minimalist design*: Generous `#F4F7FC` canvas whitespace, focused white cards with `1px` cool-gray borders, no clutter.
  9. *Help users recognize, diagnose, and recover from errors*: Plain-language inline validation (e.g., "Current reading cannot be lower than previous 12,450 units") and pairing failure recovery to manual entry.
  10. *Help & documentation*: Contextual info pills ("Sample tariff only", "Manual tracking stays available") and tariff assumption explanations.
- **Norman**: Clear button/card affordances, natural mapping (slider for hours reduced → PKR saved; 6-month bar chart left-to-right), immediate visual feedback.
- **Shneiderman**: Strive for consistency, informative feedback, dialogs yielding closure (Save → Toast + Summary), prevent errors, permit easy reversal of actions (Undo, Cancel, Edit).
- **Layout Principles**: Card-based grouping, clear visual hierarchy (primary PKR figure → status pill → breakdown), consistent 8px/16px/24px spacing, disciplined whitespace, restrained decoration.

---

## 6. Design Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| Users mistaking sample PKR estimates for official DISCO bills | Persistent `"Sample tariff"` pills and `"Estimate only; final bill may differ."` notices on `06`, `12`, `13`, `25`. |
| Users confusing simulated smart-device data with real hardware | Label pairing screens `"Compatible sample device"` and distinguish `Measured` (demo) vs `Estimated` badges. |
| Mobile layout breaking on 360px viewports or stretching on desktop | Constrain app shell to mobile-first `max-width: 430px` centered frame on tablet/desktop with responsive card padding. |
| Motion sickness / accessibility issues on logo reveal | Honor `prefers-reduced-motion: reduce` (static logo, instant transitions) and provide `Skip animation`. |

---

## 7. Screen-to-Requirement Traceability Table

| ID | Screen Name | Route | Core Requirement / Feature | Primary States Covered |
| :--- | :--- | :--- | :--- | :--- |
| `01` | BijliBudget Logo Reveal | `/welcome` | Brand intro, arc→bolt→wordmark animation | Animated, Reduced-motion static, Skip |
| `02` | Onboarding: Household Use | `/onboarding/1` | Explain bill forecasting & estimates | Step 1/3, Continue, Skip to 05 |
| `03` | Onboarding: Track Appliances | `/onboarding/2` | Explain manual vs smart tracking | Step 2/3, Continue, Skip to 05 |
| `04` | Onboarding: Budget & What-If | `/onboarding/3` | Explain budgeting & what-if planning | Step 3/3, Continue / Get started |
| `05` | Set Up Your Home | `/setup/home` | Home name, provider, household size | Validation, Unsaved changes guard |
| `06` | Choose Your Tariff | `/setup/tariff` | Sample tariff config & disclaimer | Sample tariff notice, validation |
| `07` | Choose How to Track | `/setup/tracking` | Manual meter vs whole-home monitor | Selection, manual fallback note |
| `08` | Enter Meter Reading | `/setup/meter` | Previous & current meter entry | Inline validation (blank, low, high, repeat) |
| `09` | Review Your Usage | `/setup/review` | Calculated kWh & consistency check | Consistent check, Edit link, Save |
| `10` | Find a Monitor | `/setup/monitor` | Simulated whole-home monitor discovery | Searching, Found, No-device fallback |
| `11` | Pairing Progress | `/setup/pairing` | 3-step simulated connection | Progress, Cancel, Timeout/Retry |
| `12` | Estimate Breakdown | `/setup/estimate` | PKR bill breakdown & disclaimer | Energy/Fixed/Taxes, Save & view home |
| `13` | Overview Dashboard | `/` | Bill summary, budget, weekly chart | Unread bell badge, Quick actions |
| `14` | Usage History | `/readings` | 6-month bar chart & recent readings | Empty history, Click to edit, Delete/Undo |
| `15` | Reading Details | `/readings/new`, `/readings/:id` | Add or edit meter reading | Validation, Unsaved guard, Save/Retry |
| `16` | Your Appliances | `/appliances` | List tracked appliances (Est/Meas) | Empty state, Tap for details, Add |
| `17` | Choose Appliance | `/appliances/add` | Pick AC, Fan, Fridge, or Washer | Category selection |
| `18` | Track Appliance Method | `/appliances/add/:type/method` | Choose Manual vs Smart tracking | Manual always available note |
| `19` | Manual Appliance Details | `/appliances/add/:type/manual`, `/appliances/:id/edit` | Enter kW, hrs/day, days/month | Live kWh & PKR calc, validation |
| `20` | Connect Smart Appliance | `/appliances/add/:type/connect` | Simulated smart appliance pairing | Searching, Found, Timeout, Loss, Manual fallback |
| `21` | Appliance Details | `/appliances/:id` | Usage summary, method, edit/delete | Estimated vs Measured badge, Delete+Undo |
| `22` | Monthly Budget | `/budget` | Target PKR & alert threshold (70–100%) | Live threshold PKR preview, Save |
| `23` | Alert Preferences | `/alerts` | Toggle 4 notification types | Toggle feedback, Save preferences |
| `24` | Notifications | `/notifications` | Unread alerts & history | Unread badge, Mark read, Empty state |
| `25` | What If I Use Less? | `/insights/what-if` | Slider to reduce AC hours/day | Live PKR savings, Save scenario |
| `26` | Usage Insights | `/insights` | Period chart & appliance breakdown | Period tabs (3M/6M/12M), Breakdown bars |
