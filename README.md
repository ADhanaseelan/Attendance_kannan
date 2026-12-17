# Kannan Group PeopleOS — Responsive HRMS Frontend

React + TypeScript + Tailwind CSS interactive frontend prototype inspired by two reference screenshots. This repo is an **interface-only demo**; it does not connect to eSSL LAN biometric hardware, a database, OTP authentication or production HR/payroll services.

## Run

```bash
npm install
npm run dev
```

Build: `npm run build`.

Includes overview dashboard with charts, company selector (six companies), attendance directory with filters, mobile-friendly cards, employee directory and add-demo-employee modal, shifts, leave approvals, payroll preview, reports with CSV export, settings and responsive navigation. All data is fictional and changes reset on refresh.

Confirmed requirements for future stages: six group companies; 100–500 employees; eSSL LAN biometric only; offline queue and cloud sync; SMS OTP login; 10-minute grace; department-based lunch; flexible/rotational/night shifts; existing data import and fresh employee creation. **Do not use the demo as a real attendance or payroll system.**
