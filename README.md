# Predator (`predator.qzz.io`) — Websites, Automation, AI SEO & Performance Growth

Built with **React 19 + TypeScript + Vite + Tailwind CSS v4** using strict multi-entry bundle isolation (`index.html`, `contact.html`, `admin.html`).

## Architecture (Main Website + Strictly Two Unlisted Subdomains)

- **Main Website (`index.html` / `predator.qzz.io`)** — Clean, deduplicated public site presenting the 4 core services (`Website Development`, `Email & WhatsApp Automation`, `Performance Marketing`, and `Google Map SEO & Business Profile Management` including `"Rank It"`). Clicking **Website Development** expands the **Basic**, **Standard**, and **Advanced** plans below (`Simple SEO` & `Custom Domain` included across all plans, `Charge: 0` placeholder). Non-web-dev services expand concise explanations. Includes AI-SEO metadata/JSON-LD, direct Gmail/WhatsApp inquiry channels (no email required for WhatsApp, optional Name defaulting to `unknown`), and inline client feedback (`"Give feedback, and you'll receive a 1–2% offer."`). Neither `contact` nor `admin` subdomain details appear on the Main Website.
- **Contact & Support Team Subdomain (`contact.html` / `contact.predator.qzz.io`)** — Dedicated internal desk receiving real-time notifications whenever a visitor submits an inquiry via Website Email or WhatsApp (with `unknown` name fallback and extracted AI-SEO & Simple-SEO keywords), enabling team verification, reply notes, and status reporting into CRM.
- **Operator Admin Subdomain (`admin.html` / `admin.predator.qzz.io`)** — Isolated operator console managing CRM Leads, Contact Team Notifications, Photo Banner Cropper & 5–10s Timed Video Ads, AI-SEO & Simple-SEO Keyword Analytics, Per-Channel Email & WhatsApp config, DigitalPlat DNS records, Email Auto-Reply logs, Google Sheets sync, and multi-sheet `.xls` export.

## Scripts

```bash
npm install
npm run dev      # Local dev server
npm run lint     # oxlint check
npm run build    # Type-check & isolated multi-entry production build into dist/
```
