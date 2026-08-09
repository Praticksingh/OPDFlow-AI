# OPDFlow AI - Government Hospital OPD Queue Command Center

**OPDFlow AI** is an intelligent, priority-aware OPD queue management system designed for busy government clinics. It streamlines patient flow using AI-assisted preliminary triage, deterministic priority queues, secure QR check-in/check-out tokens, and wall-mounted waiting room TV screens.

---

## 🌟 Technology Stack & Design System

- **Frontend Core:** React 19 + TypeScript + Vite
- **Styling & Theme:** Tailwind CSS v3 (Custom healthcare palette)
- **Icons:** Lucide React
- **Routing:** React Router Dom v6
- **Database Connection Layer:** Supabase / PostgreSQL (Mocked fallback config in place)

### 🎨 Visual & Spacing Direction
- **Trustworthy Color Scheme:** Calming medical Teal primary brand theme (`#0f766e`) with slate secondary.
- **Triage Level Coding:** Strict color coding paired with descriptive texts (e.g., Rose bg for *P1 Critical*, Orange for *P2 High*, Amber for *P3 Moderate*, Emerald for *P4 Routine*).
- **Large Touch Targets:** Primary buttons and interactive widgets are designed with a minimum 44px hit-area for accessibility.
- **Clean Structure:** 8px grid logic, subtle premium border-shadows (`shadow-premium`), and glassmorphism panels.

---

## 🏗️ Phase 0: Foundation & App Shell

Phase 0 establishes the core responsive application shell, navigation routing, mock layouts, and Postgres database blueprint specs.

### 📁 Key Project Components Created:
1. **Public Landing Screen (`/`):** Unified access point highlighting product features, active counters, and clear panels for Patients, Staff, Admin, and Waiting rooms.
2. **Patient Portal (`/patient`):** User dashboard showing active token tickets, demographic profiles, medical disclaimers, and previous visit logs.
3. **Staff Station (`/staff`):** High-contrast control panel with statistics (Waiting, Serving, Room Capacity), treatment call triggers, pause queue buttons, and a webcam intake standby panel.
4. **Hospital Admin Portal (`/admin`):** Congestion Command Center showing status charts, department occupancy meters, supervisor staff assignment, and administrative audit trails.
5. **Public Queue Display (`/public-display`):** Anonymized, large-scale TV screen showing called tokens and proceeding rooms. Incorporates browser **Speech Synthesis (Voice announcements)** for auditory calls.
6. **Supabase Client Connection (`src/supabase/config.ts`):** Environment config bootstrap with automated fallback mock to prevent layout crashes.
7. **Postgres Schema Design (`docs/data-models.md`):** Comprehensive table documentation for `User`, `PatientProfile`, `Department`, `StaffProfile`, `SymptomAssessment`, `TriageResult`, `Visit`, `QueueEntry`, `QRSession`, and `AuditEvent`.

---

## 🚀 Running the Project

### Prerequisites:
Make sure you have Node.js (version 18 or above) installed.

### 1. Install Dependencies:
```bash
npm install
```

### 2. Copy Environment Example:
```bash
cp .env.example .env.local
```

### 3. Run Development Server:
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

### 4. Build for Production:
```bash
npm run build
```
Creates an optimized production bundle inside the `dist` folder.
