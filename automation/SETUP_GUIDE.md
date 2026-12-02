# Predator — Domain, Subdomain & Backend Automation Guide

## 1. DigitalPlat FreeDomain Setup (`predator.qzz.io`)

Supported extensions from [DigitalPlatDev/FreeDomain](https://github.com/DigitalPlatDev/FreeDomain):
- `.qzz.io` (selected primary: `predator.qzz.io`)
- `.dpdns.org`
- `.us.kg`
- `.xx.kg`
- `.qd.je`

Strictly **2 Subdomains** alongside the Main Website (both unlisted from the Main Website UI):
1. `predator.qzz.io` -> `index.html` (Public Main Website — zero subdomain/CRM/admin exposure)
2. `contact.predator.qzz.io` -> `contact.html` (Dedicated Customer Support & Contact Team Desk receiving real-time Email/WhatsApp notifications and reporting status to CRM)
3. `admin.predator.qzz.io` -> `admin.html` (Isolated Operator Admin Console with CRM, Team Alerts, Photo Banner Cropper + 5–10s Video Ads, AI-SEO & Simple-SEO keywords, Domains, and Excel/Sheets sync)

---

## 2. Google Sheets & Auto-Reply Setup (`Code.gs`)

1. Open Google Sheets under your operator inbox and select **Extensions → Apps Script**.
2. Paste [`automation/google-apps-script/Code.gs`](./google-apps-script/Code.gs) and save.
3. Run `installSheetsAndEmailTriggers()` once to initialize tabs (`CRM_Telemetry`, `Reviews`, `Leads`, `Team_Notifications`, `Website_Ads_Events`, `Email_AutoResponder_Log`) and activate the 5-minute automated email reply trigger.
4. Deploy as a **Web App** (`Execute as: Me`, `Who has access: Anyone`).
5. Open your isolated Admin subdomain (`admin.predator.qzz.io` / `admin.html`), sign in (configure passcode via `VITE_ADMIN_PASSCODE` or `adminDefaults.ts`), and paste your Web App URL + routing email + WhatsApp numbers.

---

## 3. Optional Self-Hosted Node.js Backend (`backend/server.mjs`)

```bash
cd backend
cp .env.example .env
npm install
npm start
```
