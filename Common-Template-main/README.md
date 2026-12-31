# CompareX — Government Scheme & Service Comparison Application

**App ID:** `299`  
**App Name:** `CompareX`  
**Category:** Government Scheme & Service Comparison Application  

---

## App Description

Citizens need simpler access to accurate details about government schemes and services. **CompareX** provides a focused digital guide with organized scheme information, eligibility requirements, recognized documents, and clear next-step guidance. Users can enter relevant details, examine calculated and side-by-side results, and make a better-informed choice.

---

## Key Features

- **Welcome & Onboarding:** Clean Black & Gold welcome screen with custom scheme comparison illustration.
- **Home Dashboard:** Welcome banner, instant search, primary **CompareX Schemes** CTA, Quick Actions, Featured Schemes, and **Recommended For You** matches.
- **Citizen Profile & Personal Info Form:** Collects and validates Name, Age, Gender, Occupation, Annual Income, State, District, Social Category, and Area, with **Edit / Save Changes / Cancel** support.
- **7 Scheme Categories:** Education, Agriculture, Women Welfare, Employment, Health, Housing, and Financial Assistance.
- **Keyword & Name Search:** Search across scheme names, short names, categories, ministries, and keywords with live result counts and empty-state handling.
- **Live Eligibility Checking:** Evaluates user details against scheme rules and displays `Eligible`, `Not Eligible`, or `Needs Verification` with clear reasons.
- **Side-by-Side Comparison Table & Results:** Mobile-friendly comparison table covering Name, Eligibility, Benefits, Financial Assistance, Documentation, and Application Procedure, plus factual Comparison Results.
- **Recognized Documents Checklist:** Interactive per-scheme document checklist saved locally.
- **Next-Step Application Guidance:** Verified official portal links, where/how to apply, and important DBT instructions.
- **Notifications & Reminders:** Saved scheme updates and application reminders with Mark Read, Dismiss, and Clear All actions.
- **Local Data Storage:** Persists Citizen Profile, Saved Schemes, Comparison Selection, and Document Checklists in `localStorage`.

---

## End-User Benefits

- **Clarity:** Eliminates confusion by presenting government schemes in plain, structured cards.
- **Time-Saving:** Side-by-side comparison and instant eligibility checks reduce manual research.
- **Actionable:** Step-by-step guidance and document checklists prepare citizens before they apply.
- **Accessible:** High-contrast Black, Gold, and Light Background mobile-first UI designed for all citizens.

---

## Technology Used

- **Frontend:** React 18, TypeScript, Vite 6
- **Styling & Icons:** Tailwind CSS, Lucide React (`lucide-react`)
- **State & Persistence:** React Hooks (`useState`, `useEffect`) + Browser `localStorage`

---

## Technical Flow Diagram

```mermaid
flowchart TD
    A[Welcome Screen] -->|Get Started| B[Home Dashboard]
    B --> C[Bottom Navigation]
    C --> D[Schemes Listing & Search]
    C --> E[Compare Schemes]
    C --> F[Saved Schemes]
    C --> G[Citizen Profile & Form]
    B -->|Bell Icon| H[Notifications & Reminders]

    G -->|Age, Income, Gender, Location| I[Eligibility Engine]
    I -->|Eligible / Not Eligible / Needs Verification| D
    I -->|Match Reasons| B

    D -->|View Details| J[Scheme Details Screen]
    J --> K[Recognized Docs Checklist]
    J --> L[Next-Step Guidance & Official Portal]
    D -->|Select 2+ Schemes| E
    E --> M[Side-by-Side Table & Factual Results]
```

---

## 25-Prompt Development Summary

- **Phase 1 (Project Setup & Design):** Prompts 1–5 — App setup (App ID 299), Black/Gold/Light theme, Welcome Screen, Home Screen, 5-tab Bottom Navigation.
- **Phase 2 (User Details & Scheme Info):** Prompts 6–10 — Citizen Profile, Personal Info Form with validation, Scheme Listing, 7 Categories, Scheme Details Page.
- **Phase 3 (Main Compare Functionality):** Prompts 11–15 — Scheme Search, Eligibility Checking, Scheme Selection, Side-by-Side Comparison Table, Factual Comparison Results.
- **Phase 4 (App Features):** Prompts 16–20 — Recommended Schemes, Save/Favourite with `localStorage`, Recognized Docs Checklist, Application Guidance, Notifications & Reminders.
- **Phase 5 (Finalization & GitHub):** Prompts 21–25 — Profile Editing (Save/Cancel), Local Data Storage, Design & Android Responsiveness, Build & Error Verification, Final `README.md` & Release.

---

## Installation & Execution

```bash
# 1. Clone the repository
git clone https://github.com/swetha25bscit-a11y/comparex_ap.git
cd comparex_ap/Common-Template-main

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Build for production
npm run build
```
