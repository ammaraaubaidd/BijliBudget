# BijliBudget — HCI Prototype

<div align="center">
  <img src="public/bijlibudget-banner.svg" alt="BijliBudget — Energy, made clear." width="100%" />
</div>

A mobile-first, client-only HCI prototype helping Pakistani households understand electricity usage, estimate monthly bills in PKR, track appliances (manually or via simulated smart-device pairing), manage a monthly budget, and test "what-if" usage changes.

> **Simulation & Estimate Notice:** All tariff rates, meter readings, bill breakdowns, and smart-device discovery/pairing flows in this prototype are **simulated sample data** stored locally in `localStorage`. Estimates are illustrative only and are **not** official utility bills.

---

## Install & Run

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

---

## 26-Screen Map

| ID | Screen | Route | Notes |
| :- | :--- | :--- | :--- |
| `01` | BijliBudget Logo Reveal | `/welcome` | Staged SVG arc → bolt → wordmark animation; skippable & reduced-motion aware |
| `02` | Onboarding: Household Use | `/onboarding/1` | Soft 3D home & meter illustration, Skip to `05` |
| `03` | Onboarding: Track Appliances | `/onboarding/2` | Soft 3D grouped appliances illustration, Skip to `05` |
| `04` | Onboarding: Budget & What-If | `/onboarding/3` | Soft 3D budget gauge illustration, Get started |
| `05` | Set Up Your Home | `/setup/home` | Home name, Pakistani DISCO provider, household size |
| `06` | Choose Your Tariff | `/setup/tariff` | Sample tariff rate & fixed charges with disclaimer |
| `07` | Choose How to Track | `/setup/tracking` | Manual meter reading vs whole-home monitor |
| `08` | Enter Meter Reading | `/setup/meter` | Previous/current digits with inline validation |
| `09` | Review Your Usage | `/setup/review` | Calculated kWh & consistency check |
| `10` | Find a Monitor | `/setup/monitor` | Simulated discovery + no-device manual fallback |
| `11` | Pairing Progress | `/setup/pairing` | 3-step simulated pairing + cancel & timeout recovery |
| `12` | Estimate Breakdown | `/setup/estimate` | Energy, fixed, taxes breakdown + `"Estimate only"` |
| `13` | Overview Dashboard | `/` | Estimated bill, budget progress, weekly chart, bell badge |
| `14` | Usage History | `/readings` | 6-month bar chart, recent readings, empty state |
| `15` | Reading Details | `/readings/new`, `/readings/:id` | Add/edit reading, validation, delete + Undo, simulated save error |
| `16` | Your Appliances | `/appliances` | Tracked devices (`Estimated` vs `Measured (demo)`) |
| `17` | Choose Appliance | `/appliances/add` | AC, Fan, Refrigerator, Washing machine |
| `18` | Track Appliance Method | `/appliances/add/:type/method` | Manual vs simulated smart tracking |
| `19` | Manual Appliance Details | `/appliances/add/:type/manual`, `/appliances/:id/edit` | `kW × hours/day × days/month` live estimate |
| `20` | Connect Smart Appliance | `/appliances/add/:type/connect` | Simulated pairing, no-device & connection-loss recovery |
| `21` | Appliance Details | `/appliances/:id` | Usage summary, edit, change tracking, delete + Undo |
| `22` | Monthly Budget | `/budget` | Target PKR & threshold (`70%–100%`) heads-up preview |
| `23` | Alert Preferences | `/alerts` | 4 reminder toggles with save feedback |
| `24` | Notifications | `/notifications` | Unread badge, mark read / mark all read, empty state |
| `25` | What If I Use Less? | `/insights/what-if` | Interactive AC hour-reduction slider & savings preview |
| `26` | Usage Insights | `/insights` | `3M / 6M / 12M` chart & appliance breakdown bars |

---

## Documentation

- [docs/01-project-analysis.md](docs/01-project-analysis.md)
- [docs/02-implementation-plan.md](docs/02-implementation-plan.md)
- [docs/03-hci-design-rationale.md](docs/03-hci-design-rationale.md)
- [docs/iteration-02-dropdown-audit.md](docs/iteration-02-dropdown-audit.md) — audit of every dropdown, default, and data source
- [docs/iteration-02-plan.md](docs/iteration-02-plan.md) — reading-flow and preview-shell correction plan
