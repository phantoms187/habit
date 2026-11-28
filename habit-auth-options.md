# Habit tracker — free-tier auth options

**Stack context:** Rails API on Render · React/Vite SPA on Vercel · few users · prefer free forever or generous free · low ops  
**Researched:** 2026-11-27 (America/Los_Angeles). Limits and prices change; verify vendor pages before committing.

Sources checked: [Auth0 pricing](https://auth0.com/pricing), [Clerk pricing](https://clerk.com/pricing), [Supabase pricing](https://supabase.com/pricing), [Firebase pricing](https://firebase.google.com/pricing) / [Firebase Auth](https://firebase.google.com/docs/auth/), [Keycloak](https://www.keycloak.org/) (Apache 2.0).

---

## Quick comparison

| Option | Free MAU / limit | Email/password? | Social logins | After free | Rails+React effort |
| --- | --- | --- | --- | --- | --- |
| **Auth0** | **25,000 MAU**/mo | Yes (DB connection) | Unlimited social (system limits) | B2C Essentials from **$35/mo** (500 MAU tier); Pro from **$240/mo** | **Med** — Universal Login + SPA SDK; Rails verifies Auth0 JWTs via JWKS. |
| **Clerk** | **50,000 MRU**/app (retained users; first day free) | Yes | Up to **3** on Hobby; unlimited on Pro | Pro **$25/mo** ($20/mo annual) + **$0.02**/extra MRU | **Low** — best React UI/SDK; Rails verifies Clerk session JWT (JWKS / backend API). |
| **Supabase Auth** | **50,000 MAU**/org | Yes | Many OAuth providers (Google, GitHub, etc.) | Pro from **$25/mo** (100k MAU then **$0.00325**/MAU) | **Med** — SPA `@supabase/supabase-js`; Rails verifies Supabase JWT. Free projects **pause after 1 week inactivity**. |
| **Firebase Auth** | **Classic Spark:** no MAU cap (ops quotas only). **With Identity Platform:** Spark **3,000 DAU**; Blaze **50k MAU** free then GCP rates | Yes | Google, GitHub, Apple, etc. | Phone SMS billed; Identity Platform overage ~**$0.0025–$0.0055**/MAU | **Med** — SPA Firebase SDK; Rails verifies Firebase ID tokens (JWKS / Admin). |
| **Keycloak (self-host)** | **Unlimited** (no license fee) | Yes | Identity brokering (Google, GitHub, …) | $0 license; you pay **hosting + ops** (JVM, DB, upgrades, HA) | **High** — run/patch Keycloak + OIDC client on SPA + JWT/resource-server on Rails. |
| **DIY OAuth2/OIDC** (Google and/or GitHub via OmniAuth / similar) | **No vendor MAU**; Google/GitHub free for typical personal apps | Only if you build it (or skip) | Google and/or GitHub (you wire each) | $0 auth SaaS; cost is **your code + secrets hygiene** | **Med–High** — social-only is med; email/password + secure sessions/JWT for SPA is high. |

**MRU vs MAU (Clerk):** a Monthly Retained User counts only if they return **≥24h after signup**. One-time tire-kickers are free. Other vendors’ MAU usually counts any auth/refresh in the billing period.

---

## Per-option notes

### Auth0
- **Free:** 25k MAU, password + passwordless + passkeys, unlimited social, 1 custom domain (card for domain), 5 orgs, community support.
- **Paid cliff:** Essentials starts at $35/mo for a **500 MAU** tier (then steps up by MAU), so paid pricing is aimed at products, not “just over free.”
- **Fit:** Excellent free ceiling; heavier product than a personal habit app needs.

### Clerk
- **Hobby (free):** 50k MRU/app, email/password, email codes/links, usernames, ≤3 social (enough for Google+GitHub+one more), custom domain, fixed **7-day** sessions, Clerk branding on prebuilt UI, no production MFA/passkeys on Hobby.
- **Paid:** Pro $25/mo for longer sessions, MFA, unlimited social, remove branding, etc.
- **Fit:** Strongest SPA DX; free tier vastly exceeds a few personal users.

### Supabase Auth
- **Free:** 50k Auth MAU, email/password + social, basic MFA.
- **Caveat for this stack:** Free projects **pause after ~1 week of inactivity**. Habit data lives on Render Postgres; if the Supabase project is Auth-only and goes quiet, login can break until unpaused. Two free projects max.
- **Fit:** Great if you already standardize on Supabase; awkward as Auth-only next to Render.

### Firebase Auth
- **Spark without Identity Platform:** email/password + social with **no MAU billing**; rate limits (e.g. account creation) still apply. Prefer this path for a tiny personal app.
- **Identity Platform upgrade:** adds enterprise features but introduces Spark DAU caps / Blaze MAU pricing — usually unnecessary here.
- **Fit:** True “free forever” managed auth if you stay on classic Auth and avoid phone SMS.

### Keycloak (self-host)
- Apache 2.0, full OIDC/SAML, email/password + social brokering, no MAU fees.
- Ops: JVM service, Postgres, backups, CVE/patch cadence, themes — ongoing work on Render or elsewhere.
- **Fit:** Wrong for “low ops” personal app; wins only if you already run IdP infra or need data residency.

### Minimal DIY (Google and/or GitHub)
- **Social-only:** OmniAuth (or raw OIDC) on Rails, SPA redirect/PKCE, issue your own session/JWT. Google Cloud / GitHub OAuth apps are free for normal personal use.
- **Doorkeeper:** use if *your* API becomes an OAuth *provider*; not required to *consume* Google/GitHub.
- **Email/password DIY:** bcrypt/argon2, reset mail, lockout, CSRF, refresh tokens — high ongoing security burden for little gain at this scale.
- **Fit:** Best “$0 forever, no auth SaaS” if social-only is enough; skip DIY passwords.

---

## Recommendation (small personal habit app)

**Prefer Clerk Hobby** for this Render + Vercel habit tracker: $0, ~50k MRU free (you will never approach it), email/password plus up to three social providers, minimal ops, and the lowest React SPA integration effort with JWTs verified on Rails.

**Close second: Firebase Auth on Spark without Identity Platform** if “free forever with no MAU meter” matters more than Clerk’s prebuilt UI — still low ops, email + social included.

**Avoid for this use case:** Keycloak (ops tax), DIY email/password (security tax), and Supabase Auth-only on Free (inactivity pause while the real app DB is on Render). Auth0’s free tier is fine but overkill; the paid jump is steep relative to a few users. DIY Google/GitHub-only is a solid third path if you want zero auth vendor and are fine building the SPA/Rails token flow yourself.
