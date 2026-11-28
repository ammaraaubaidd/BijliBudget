# 03 — HCI Design Rationale: BijliBudget

This document maps concrete UI decisions in the BijliBudget prototype to **Nielsen’s 10 Usability Heuristics**, **Norman’s Interaction Principles**, **Shneiderman’s 8 Golden Rules**, and **Screen-Layout Principles** so the prototype is ready for structured heuristic evaluation.

---

## 1. Nielsen’s 10 Usability Heuristics

| # | Heuristic | Concrete Implementation in BijliBudget |
| :- | :--- | :--- |
| 1 | **Visibility of System Status** | • Onboarding and setup show `STEP 1 OF 3`–`STEP 3 OF 3` pill badges and progress dots (`02–07`).<br>• Pairing (`11`, `20`) displays a live percentage progress bar and a 3-step checklist (`Device selected` → `Joining secure connection` → `Checking first reading`).<br>• Overview (`13`) displays a bell badge only when unread notifications exist (`3 NEW`), and a budget progress bar showing exact PKR remaining.<br>• Every save, update, delete, and preference change triggers an `aria-live` toast notification. |
| 2 | **Match Between System and the Real World** | • Uses Pakistani household terminology: `Assalam-o-Alaikum!`, `PKR`, `units` alongside `kWh`, and local DISCOs (`LESCO`, `K-Electric`, `IESCO`, `MEPCO`, etc.) on `05` and `13`.<br>• Familiar appliance categories (`Air conditioner`, `Ceiling fan`, `Refrigerator`, `Washing machine`) on `16–17`.<br>• Plain-language explanations (`"Copy digits from your meter"` on `08`, `"Estimate only. Final bill may differ."` on `12`). |
| 3 | **User Control and Freedom** | • `Skip animation` on `01` and `Skip` on `02–04` let users jump past intro screens.<br>• `Cancel connection` on `11` and `No monitor? Continue with a meter reading.` on `10` provide immediate exits.<br>• `Manual entry stays available` (`07`, `18`) ensures users are never locked into smart hardware.<br>• Deleting a reading (`15`) or appliance (`21`) provides a 5.5-second **Undo** action in the toast.<br>• Browser back and top-left back buttons work across all nested routes; dirty forms (`05`, `15`, `19`) guard against accidental loss. |
| 4 | **Consistency and Standards** | • One rounded outline icon family (`lucide-react` at `strokeWidth={2}`) across all 26 screens.<br>• Consistent color semantics: `#2F63F2` for primary actions, `#258D76` for positive/measured/savings states, `#AB6A0A` for estimate/tariff notices, `#C53030` for validation/delete.<br>• Persistent 4-pill bottom navigation (`Overview`, `Readings`, `Appliances`, `Insights`) on main tabs (`13`, `14`, `16`, `25`, `26`). |
| 5 | **Error Prevention** | • Numeric `inputMode="numeric"` and bounds on meter and appliance inputs (`08`, `15`, `19`).<br>• `Review your usage` (`09`) acts as a confirmation checkpoint showing `Reading looks consistent` (or an amber high-usage warning) before saving.<br>• Destructive deletes (`15`, `21`) and unsaved-form exits (`05`, `15`, `19`) require explicit confirmation dialogs. |
| 6 | **Recognition Rather Than Recall** | • `Reading details` (`15`) displays `"Last saved reading: 12,450 units · 1 Oct 2026"` directly below the input so users do not have to memorize prior digits.<br>• `Manual appliance details` (`19`) echoes the exact formula inputs (`1.5 kW × 6 hours/day × 30 days`) beside the calculated kWh and PKR.<br>• `Monthly budget` (`22`) dynamically previews `"You'll get a heads-up near PKR 4,800 projected use."` as thresholds (`70%–100%`) are tapped. |
| 7 | **Flexibility and Efficiency of Use** | • Returning users bypass `01–12` automatically via `localStorage` and land directly on `Overview (13)`.<br>• `Overview (13)` surfaces one-tap quick actions (`Add a reading`, `Add appliance`, `What if I use less?`) and clickable budget/notification cards.<br>• Full keyboard navigation and `:focus-visible` outlines support rapid desktop/keyboard testing. |
| 8 | **Aesthetic and Minimalist Design** | • Each screen focuses on one primary task (e.g., `17` only picks appliance type; `18` only picks tracking method).<br>• Generous whitespace on `#F4F7FC` canvas with clean `#FFFFFF` cards and `1px` cool-gray borders (`#E2E8F0`) avoids visual noise. |
| 9 | **Help Users Recognize, Diagnose, and Recover from Errors** | • Specific, plain-language inline errors on `08` and `15`: distinguishes blank, non-numeric, repeated (`"matches your previous reading"`), lower-than-previous (`"cannot be lower than previous 12,450 units"`), and implausibly high (`"> 5,000 kWh"`).<br>• Pairing timeout, no-device, and connection-loss states (`10`, `11`, `20`) provide `Retry` and direct fallback to manual entry.<br>• Simulated save failure (`15`) surfaces a `Retry` action in the toast. |
| 10 | **Help and Documentation** | • Contextual notice boxes explain tariff assumptions (`06`, `12`), manual-vs-measured differences (`03`, `18`), and illustrative what-if disclaimers (`25`) right where decisions happen. |

---

## 2. Norman’s Principles (Feedback, Affordances & Mapping)

- **Affordances**: Interactive cards (`07`, `14`, `16`, `17`, `18`, `24`) pair subtle hover borders with directional `ArrowRight` or `ChevronRight` icons; toggles (`23`) use standard pill switches; budget thresholds (`22`) use radio-grouped pill buttons.
- **Feedback**: Every form submission, toggle, slider adjustment (`25`), and threshold selection (`22`) updates derived PKR/kWh numbers immediately or presents a toast confirmation.
- **Natural Mapping**:
  - Bar charts (`13`, `14`, `26`) map chronological time left-to-right with height proportional to kWh.
  - The What-If slider (`25`) maps dragging right (more hours reduced) directly to lower projected PKR and higher green savings.

---

## 3. Shneiderman’s 8 Golden Rules

1. **Strive for consistency**: Identical header structure, pill badges, card padding (`16px`), and button hierarchy across all 26 screens.
2. **Seek universal usability**: `46–48px` touch targets, `prefers-reduced-motion` support, non-color status badges (`Estimated`, `Measured`, `FOUND`), and clear contrast (`#17243C` on `#FFFFFF`).
3. **Offer informative feedback**: Immediate live kWh/PKR previews (`19`, `22`, `25`) and toast confirmations.
4. **Design dialogs to yield closure**: Setup flows (`05–12`) conclude at `Estimate breakdown (12)` with `"Save and view home"` transitioning to `Overview (13)`.
5. **Prevent errors**: Inline validation + `Review your usage (09)` + confirmation dialogs on destructive actions.
6. **Permit easy reversal of actions**: `Undo` on delete, `Cancel` on forms and pairing, `Edit` on `09` and `21`.
7. **Keep users in control**: Manual tracking is never blocked by smart-device flows; onboarding and demo state can be replayed or reset anytime.
8. **Reduce short-term memory load**: Previous readings, tariff assumptions, and formula inputs remain visible alongside inputs.

---

## 4. Screen-Layout Principles

- **Grouping**: Related metrics are enclosed in distinct white cards (e.g., `13` separates Estimated Bill, Monthly Budget, Usage This Week, and Quick Actions).
- **Ordering**: Top-to-bottom priority follows user intent: primary KPI (`PKR 4,820`) → status/disclaimer → breakdown/chart → primary action button.
- **Alignment**: Consistent `20px` horizontal shell padding and `16px` card padding keep labels, values, and inputs aligned on a clean vertical grid.
- **Whitespace**: `16px` vertical gaps between cards and `360–430px` mobile-first framing prevent crowding on small screens while staying centered on desktop.
- **Restrained Decoration**: Soft `#EEF4FF` icon containers and three coordinated 3D-style onboarding SVGs (`02–04`) add warmth without distracting from data.
