# Kannan People — Workforce Management (UI v2)

A redesigned enterprise HRMS frontend for the Kannan group. The original reference images informed the attendance workflow and analytics layout; this is a visually distinct interface with its own dark navy / indigo design, Inter typography, responsive table/card layouts and subtle animations.

## Start on Windows or macOS

Install Node.js 20.19+ or 22.12+, then run:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (typically http://localhost:5173). To view the development UI on a phone connected to the same Wi-Fi, run `npm run dev -- --host 0.0.0.0`, allow the required local firewall access and open the PC's LAN IP at port 5173. Avoid exposing the development server to the internet.

## Production build and UI tests

```bash
npm run build
npm run preview
```

To run the browser smoke suite after building:

```bash
npx playwright install chromium
npm run test:ui
```

Use a free port 5173. Screenshots from the suite are written to `test-results/` (ignored by git). Tests use fresh browser context and fictional data.

## Working frontend interactions

- Ten separate navigable pages with browser history and direct hash links.
- Six-company selector, date control, and 328 generated fictional staff profiles.
- Computed daily headcount, status counts, weekly/15-day attendance chart, breakdown, department performance and sample biometric activity.
- Daily attendance search, company/status/department filtering, pagination, export, employee detail drawer and monthly muster.
- Employee directory and creating local demo profiles; data remains in the browser when refreshed.
- Shift creation/editing, leave approvals, sample payroll inputs, downloadable CSV reports, company overview, simulated eSSL device synchronization, and configurable grace period.
- Global employee search (Ctrl/Cmd+K), responsive sidebar drawer, notifications and local demo reset.
- Mobile/tablet attendance cards, responsive chart layouts, independently scrollable monthly register, reduced-motion support.

## Confirmed requirements for later implementation

Six group companies, 100–500 employees, eSSL LAN biometric only, offline attendance synchronization, SMS OTP, general shift approximately 9:30 AM–6:00 PM, afternoon half-day approximately 1:00 PM–6:00 PM, 10-minute default grace, department-based lunch, flexible/fixed/rotating/night/split shifts, fresh entry and migration.

## Boundaries

**UI-only prototype; all personnel names, staff counts and punch data are generated samples.** Company names beyond previously identified businesses are illustrative. The device status is simulated; there is no physical biometric integration, actual SMS OTP, cloud storage, multi-tenant backend authorization, audit trail or real payroll processing. Local data is not an authoritative attendance register. Department break settings and business rules are examples. Rules require HR sign-off before payroll or live deployment.

V2 uses React/TypeScript, Tailwind CSS, Recharts, Lucide icons, local Inter fonts and Vite. The local demo is intentionally backend-free.
