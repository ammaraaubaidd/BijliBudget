# BijliBudget — staged build prompt for Antigravity

## Recommended setup

Open the extracted handoff folder as the Antigravity workspace. Select **Gemini 4 Hydrogen** (choose a higher thinking level if available). Keep the four reference images/documents and the approved logo in the workspace so the agent can inspect them.

Recommended prototype stack: **React + TypeScript + Vite**, React Router, CSS Modules with shared CSS variables, Lucide React rounded icons, inline SVG charts/illustrations, and localStorage-backed sample data. This suits a mobile-first, client-only HCI prototype; it does not need a production backend.

---

## Prompt to paste into Antigravity

```text
Build the BijliBudget HCI project prototype in this workspace. Follow the three phases below in order: ANALYZE → PLAN → DEVELOP. Complete all three phases in this run. The screens and requirements have already been approved, so after documenting your analysis and plan, continue into implementation without pausing for approval. Ask me only if a missing decision makes implementation genuinely impossible; otherwise make a reasonable, documented assumption.

REFERENCE FILES
Inspect all available reference files before making design decisions:
- bijlibudget-approved-flow-01-onboarding-and-setup.png
- bijlibudget-approved-flow-02-appliances-and-insights.png
- bijlibudget-logo.svg
- BijliBudget_Project_Proposal.pdf
- Heuristic_Evaluation_Workbook.pdf

The two PNG sheets define the approved screen order, sample content, visual direction, and primary routes. The SVG is the approved logo. The proposal and evaluation workbook provide project context and academic requirements. If filenames differ slightly, locate the corresponding file in the workspace. Do not treat assignment wording as permission to invent unrelated product features. If references conflict, preserve the user-approved 26-screen flow and explain the discrepancy in the analysis notes.

========================
PHASE 1 — ANALYZE
========================
Before editing app code:
1. Inspect the repository, package files, and available assets. Reuse a suitable app setup if one exists. If no app exists, prepare to create a React + TypeScript + Vite client-only prototype.
2. Read the project proposal, the heuristic workbook, both flow sheets, and the approved logo. Extract the product purpose, users, core tasks, constraints, required states, visual language, and academic deliverables.
3. Distinguish source facts from assumptions. Note missing details without blocking. Use clearly labelled sample values where the project does not define real tariff or device data.
4. Trace the main routes and error/recovery paths. Check that manual tracking remains available for every device and that connected-device readings are distinguished from estimates.
5. Identify how the UI can demonstrate Nielsen’s heuristics, Norman’s feedback/affordances/mapping, Shneiderman’s rules, and the course screen-layout principles (grouping, ordering, alignment, whitespace, decoration).
6. Save a concise, readable analysis in `docs/01-project-analysis.md`. Include assumptions, open questions that do not block the prototype, design risks, and a screen-to-requirement traceability table.

========================
PHASE 2 — PLAN
========================
Before implementation:
1. Create `docs/02-implementation-plan.md` with the proposed architecture, screen/component breakdown, route map, state/data model, animation plan, responsive behavior, accessibility approach, and milestone order.
2. Map the three 3D-style onboarding illustrations and logo reveal to the screens where they appear.
3. List the dialogs, validation, empty, progress, success, failure, and recovery states that will be implemented.
4. Keep the plan proportionate to a student prototype: no backend, authentication, actual utility billing API, or real appliance integrations.
5. After saving the plan, continue to Phase 3 in this run.

========================
PHASE 3 — DEVELOP
========================
Implement the complete clickable, mobile-first responsive prototype. Do not stop at static mockups or a plan.

TECH STACK
- React + TypeScript + Vite.
- React Router for meaningful URLs, browser back, and screen navigation.
- CSS Modules plus shared CSS variables for colors, typography, spacing, radii, borders, and shadows. Avoid a generic UI kit.
- Lucide React for one consistent rounded outline icon family. Use consistent rounded stroke styling, size, and weight; no emoji or mixed icon packs.
- Inline SVG for compact charts and custom onboarding illustrations. Avoid adding a chart dependency for these few charts.
- Local sample data and localStorage only. Never require API keys or external service credentials.

PRODUCT AND DATA RULES
- BijliBudget helps households understand electricity use, estimate costs, track appliances, set a monthly budget, and explore possible usage changes.
- Manual meter and appliance calculations are always labelled “Estimated.” The simulated smart-device route can show “Measured” only as a clearly identified demo state.
- All tariff and bill values are examples. Show “Sample tariff” and “Estimate only; final bill may differ.” Do not present any result as an official utility bill.
- Use Pakistani context and PKR. Use realistic sample values from the flow sheets.
- Calculate meter consumption as current reading minus previous reading. Validate blank, nonnumeric, repeated, lower-than-previous, and implausibly high values with a specific recovery message.
- Estimate appliance kWh from entered kW × hours/day × days/month. Show the inputs used and label the output as an estimate.
- Pairing/discovery is simulated. There is no real appliance or monitor connection.

APPROVED SCREEN REGISTRY — KEEP THESE IDS
01 Animated BijliBudget logo reveal.
02 Onboarding: understand household electricity use.
03 Onboarding: appliance tracking, manual or compatible smart device.
04 Onboarding: budget, alerts, and what-if planning.
05 Household setup.
06 Tariff profile and estimate explanation.
07 Choose manual meter tracking or a compatible whole-home monitor.
08 Enter a meter reading.
09 Review calculated usage.
10 Find/select a compatible monitor.
11 Pairing progress.
12 Estimate breakdown.
13 Overview dashboard.
14 Reading history.
15 Add/edit meter reading.
16 Appliance list.
17 Choose appliance: AC, fan, refrigerator, or washing machine.
18 Choose manual or compatible smart tracking.
19 Enter manual appliance details.
20 Pair a compatible appliance (simulated).
21 Appliance details.
22 Set monthly budget and alert threshold.
23 Notification preferences.
24 Notification inbox.
25 What-if usage scenario.
26 Usage insights.

NAVIGATION
- First launch: 01 → 02 → 03 → 04 → 05. Provide Skip on onboarding and remember completion in localStorage; returning users go to Overview.
- Setup: 05 → 06 → 07. Manual route: 08 → 09 → 12. Monitor route: 10 → 11 → 12. Continue to 13.
- Main app has a persistent rounded pill navigation bar: Overview, Readings, Appliances, Insights. Budget is reachable from Overview. Notifications open from a bell; show a badge only for unread items.
- From 13, users can reach 14/15, 16–21, and 22–26. Ensure the navigation makes each screen reachable and browser back behaves naturally.

VISUAL DESIGN
- Match the supplied sheets: white cards, pale cool-blue background, blue primary actions, navy text, muted secondary copy, fine cool-gray borders, generous whitespace, rounded cards and controls.
- Use starting tokens: blue `#2F63F2`, navy `#17243C`, pale blue `#EEF4FF`, background `#F4F7FC`, muted `#718096`, teal `#258D76` for positive states, amber `#AB6A0A` for estimate notices.
- Preserve one spacing scale and one corner-radius system. Keep touch targets comfortable and text legible on 360–430 px wide screens; adapt tablet/desktop layouts without stretching phone screens.
- Create three coordinated soft 3D-style SVG onboarding illustrations: (1) home and meter, (2) grouped AC/fan/fridge/washer, (3) budget meter and savings cue. Use rounded geometry, consistent perspective, soft blue-tinted shading, and restrained shadows.
- Use the approved logo file. Animate the meter arc drawing, then the bolt appearing, then the wordmark fading in. Keep this short, skippable, and non-blocking. Under `prefers-reduced-motion`, show the static logo and suppress spatial movement.
- Use purposeful, brief transitions for onboarding progress, sheet/dialog appearance, and state changes. Avoid decorative motion on frequently used tabs or data charts. Respect reduced motion everywhere.

REQUIRED INTERACTION AND STATE COVERAGE
- Functional onboarding controls, back/skip behavior, forms, validation, saving/editing, tabs, notifications, budget threshold selection, what-if control, chart period selection, and dismissible feedback.
- Meter invalid/repeated reading messages, unsaved-changes confirmation, and successful save feedback.
- Device discovery and pairing progress, cancel, timeout, retry, no compatible device, connection loss, and manual fallback.
- Empty history guidance; delete confirmation with Undo; notification preference feedback; saved what-if result; and save failure/retry feedback.
- Use inline field errors where a specific field needs correction; use dialogs only for decisions that need confirmation. Provide clear progress indicators and success/error messages.
- Persist household, readings, appliances, budget, preferences, and onboarding state in localStorage. Seed useful sample data on first launch and clearly identify it as demo data.

HCI AND ACCESSIBILITY
- Implement visible system status, familiar language, clear affordances, consistent controls, user control/undo, error prevention and recovery, recognition rather than recall, and uncluttered screens.
- Make design choices defensible: add `docs/03-hci-design-rationale.md` mapping concrete UI decisions to Nielsen’s heuristics, Norman’s principles, Shneiderman’s rules, and the course’s layout principles. Reference specific screens and states rather than giving generic definitions.
- Include semantic labels, keyboard access and focus states, readable contrast, non-color status cues, reduced-motion behavior, and accessible form feedback.
- Do not fill in the official heuristic workbook as part of this build; keep the prototype’s states and rationale ready for a later structured evaluation.

DELIVERY
- Deliver a coherent implementation for all 26 screens and the important states above.
- Keep files organized by feature with reusable components and shared design tokens.
- Create `README.md` with install/run instructions, a screen map, and a clear note that data, tariff, and device connections are simulated.
- When finished, report the commands to run the prototype, summarize the completed paths, and list any behavior that remains unimplemented. Do not claim a real connection or official bill calculation.
```

## Attach these files

Attach the two flow PNGs, the approved logo SVG, and both PDFs with this prompt. The PDFs are particularly useful during the analysis phase; the PNG sheets should remain the visual source of truth during implementation.
