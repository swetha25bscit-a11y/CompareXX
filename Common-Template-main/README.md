# Safora — Enterprise Safety Management System (EHS)

A modern, responsive **Environment, Health & Safety (EHS)** web application built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, **Lucide Icons**, and **Recharts**.

---

## Features & Modules

| Module | Description |
| --- | --- |
| **Command Center** | Live Safety Readiness Ring, TRIR & audit KPIs, 3M/6M/12M trend area chart, classification donut chart, site compliance bar chart with 95% benchmark, and priority CAPA queue. |
| **Live Safety Monitoring** | Auto-refreshing environmental, noise, gas (LEL), temperature, and arc-flash sensor feeds with Normal/Caution/Alert states, acknowledge, and one-click escalate to Incident. |
| **Incidents & Near-Misses** | Report modal, clickable 4-stage tracking strip (`Open` → `Investigating` → `Pending CAPA` → `Closed`), search/filter/sort, slide-over drawer with root cause editor, one-click CAPA escalation, and CSV export. |
| **Safety Inspections** | Standardized template library with live-scoring checklist runner, automatic CAPA generation for failed findings, searchable/sortable audit history, and finding detail modal. |
| **Permit to Work (PTW)** | Request and manage high-risk work permits (`Hot Work`, `Confined Space`, `Working at Height`, `Electrical LOTO`, `Excavation`) with PPE/gas-test badges and Admin approval controls. |
| **Hazard & Risk Register** | Interactive 5×5 Likelihood × Severity risk matrix heatmap, quick hazard templates, search & hierarchy-of-controls filtering, and inherent-to-residual tracking. |
| **Risk Assessment** | Automated `L × S` scoring with `P1 Urgent`–`P4 Low` priority tiers, response SLAs, live assessment modal, and one-click CAPA escalation. |
| **CAPA Actions** | Toggleable Kanban Board and Table views with stage advancement (`Open` → `In Progress` → `Verification` → `Closed`). |
| **Project Management** | Multi-member team rosters, interactive milestone checklists with assignees & due dates, team workload breakdown, and live `%` completion. |
| **Readiness Scores & Checklists** | 5-domain readiness score tracker with historical trend chart (`90%` threshold) plus interactive PSSR, ISO 45001, and Turnaround checklists. |
| **Follow-Up Checklist** | Personalized preparation checklist dynamically generated from your role, site scope, and live open risks/incidents/permits/training gaps. |
| **Action Plans & Deadlines** | Task lifecycle tracking (`Pending`, `Ongoing`, `Overdue`, `Completed`), inline priorities, team assignments, status workflow, and segmented distribution bar. |
| **Training & Certifications** | Workforce certification KPIs, progress bars, expiry filters, and one-click 12-month renewal. |
| **Safety Assets** | Track fire extinguishers, gas detectors, AEDs, fall harnesses, spill carts, and forklifts with inspection logging. |
| **Emergency Response & Resources** | 24/7 dispatch directory, radio channels, first aid awareness guides, emergency playbooks, muster points, and interactive evacuation route check. |
| **Reports & Access Control (Admin)** | Downloadable OSHA 300, ISO 45001, Hazard, and Training CSV exports plus Admin/User RBAC console. |

---

## Security & Authentication

- **PBKDF2-SHA256 Password Hashing** via Web Crypto API (`crypto.subtle`) with per-user 16-byte random salt and 100,000 iterations.
- **Constant-Time Verification** and brute-force lockout protection (5 failed attempts → 60s cooldown).
- **Expiring Session Tokens** (`8h` sessionStorage / `7d` localStorage when "Keep me signed in" is checked).
- **Role-Based Access Control (RBAC)** separating **Admin** and **User** privileges across modules and actions.

### Seeded Demo Accounts

| Access Level | Email | Password |
| --- | --- | --- |
| **Admin** | `elena.vance@safora.io` | `Safora@2026` |
| **User** | `alex.rivera@safora.io` | `User@2026` |

---

## Quick Start

### Prerequisites
- **Node.js** 18+ (tested with Node 26)
- **npm** 9+

### Installation & Development
```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```
Open `http://localhost:5173` in your browser.

### Production Build
```bash
# Type-check with TypeScript and build optimized chunks
npm run build

# Preview the production bundle locally
npm run preview
```

---

## GitHub Integration & Automation Scripts

- **CI Workflow:** `.github/workflows/ci.yml` runs TypeScript type-checking and Vite production builds on every push or pull request to `main`.
- **Auto-Commit Helper:** `scripts/auto-commit.ps1 -Message "feat: your message"` builds the app and commits project files safely.
- **Push Helper:** `scripts/push-main.ps1` verifies the build and pushes commits to `origin main` (no force-push).

---

## Tech Stack

- **UI Framework:** React 18 + TypeScript
- **Build Tool:** Vite 6 (with vendor chunk splitting)
- **Styling:** Tailwind CSS 3 (Light & Dark themes)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Persistence:** Browser `localStorage` / `sessionStorage`
