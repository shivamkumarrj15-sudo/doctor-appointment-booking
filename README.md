# Predator Digital Systems (`predator.qzz.io`)

Production multi-entry React 19 + TypeScript + Vite + Tailwind CSS v4 platform providing Websites, Performance Marketing (10-Day / 20-Day / 1-Month), Google Map Rank It SEO (`1,000` one-time), Email & WhatsApp Automation, Direct Email Routing, and isolated authenticated team/admin operations consoles.

## Isolated Multi-Entry Architecture & Security

- **Main Website (`index.html`):** Public client platform displaying all service categories and plan deliverables (timelines, revisions, domain/hosting ownership, billing clarity), Company Overview, 4-Step Delivery Process, Case Architectures, Neutral Reviews with 2–3 line anti-gibberish validation, FAQ, Privacy/Terms, and direct WhatsApp + Instant Email inquiry routing.
- **Contact & Support Team Portal (`contact.html`):** Protected behind Team Authentication (`VITE_TEAM_PASSCODE` / default `predator-team-2026`). Features Search, Date, Status, and Assigned Member filters plus mandatory handler/requirement/solution validation before closing cases.
- **Admin Operations Console (`admin.html`):** Protected behind Admin Authentication (`VITE_ADMIN_PASSCODE` / default `predator-admin-2026`). Provides Company & Team Accountability overview, Client/Complaint ledger, 3 Contact Team Owner + 1 Support Email configuration, Gemini AI & Visual Ads Studio (`front`/`bottom` placements + 1-min popup), SEO Analytics, Google Sheets webhook sync, and Excel `.xls` export.
- **Database Security (`supabase/schema.sql`):** Enforces Row Level Security (RLS) across all tables — anonymous visitors can only submit new leads/reviews and view verified reviews / active ads, while CRM telemetry and lead management require authenticated operator access.

## Commands

```bash
npm install
npm run lint     # oxlint check
npm run build    # Type-check & isolated multi-entry build into dist/
npm run preview  # Serve dist/ locally
```
