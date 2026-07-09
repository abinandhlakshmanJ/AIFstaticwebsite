# Aionion MSF — Hosting Plan

> Status: **running locally only** right now (no hosting needed to demo the
> skeleton). This document is the plan for when we go live. For an Indian
> SEBI-regulated fund handling Aadhaar/PAN/ITR/selfies, **data residency in India
> and strong access control are effectively mandatory** — that constrains the
> choices below.

---

## What needs hosting (the moving parts)

| # | Component | Why |
|---|---|---|
| 1 | **Web app** (Next.js) | Public site + investor portal + back-office |
| 2 | **PostgreSQL** | All investor/KYC/payment/units data |
| 3 | **Object storage** | KYC documents & signed agreements (encrypted) |
| 4 | **Background worker + Redis** | KYC callbacks, webhooks, valuation recompute, email/SMS |
| 5 | **Domain + SSL + CDN** | `aionionmsf.in` (TBD), HTTPS, fast static delivery |
| 6 | **Secrets management** | API keys for KYC/Leegality/payments — never in code |
| 7 | **Email + SMS** | OTP, notifications |
| 8 | **Backups, monitoring, logging** | Compliance, uptime, audit |

External SaaS (not "hosting" but live dependencies): **KYC provider**, **Leegality**,
**payment gateway**, **DigiLocker**.

---

## Three realistic options

### Option A — AWS Mumbai (ap-south-1) — *recommended for production*
Everything in one India region, audit-friendly, scales with the fund.

- App: **AWS Amplify Hosting** or **ECS Fargate** (container)
- DB: **RDS PostgreSQL** (Multi-AZ for HA)
- Storage: **S3** + **KMS** encryption, private + signed URLs
- Jobs: **ElastiCache (Redis)** + a small Fargate worker
- Secrets: **AWS Secrets Manager**; CDN: **CloudFront**; Email: **SES**
- **Pros:** India residency, compliance-grade controls, room to grow.
- **Cons:** more setup/ops; needs someone comfortable with AWS.
- **Indicative cost:** ~**₹15k–40k/month** at low volume (scales up with HA, traffic, backups).

### Option B — Managed PaaS (Render / Railway) + managed Postgres
Fastest to ship; good for a pilot.

- App + worker + Redis + Postgres all managed with minimal ops.
- **Pros:** very fast, cheap to start (~**₹5k–15k/month**), low ops burden.
- **Cons:** **verify the region is in India** before storing real PII — several
  PaaS default to US/EU. May be fine for a **pilot with test data**, but production
  with real Aadhaar likely needs Option A.

### Option C — Vercel (app) + Neon/Supabase (Postgres) + S3
Best-in-class Next.js hosting.

- **Pros:** excellent DX, instant deploys, great performance/CDN.
- **Cons:** compute is **not India-region** on standard plans; managed Postgres
  region must be checked. Cleanest for the **public marketing site**, riskier for
  the PII-heavy portal unless we split (public on Vercel, portal+data in India).

> **Recommendation:** **Option B for the pilot** (test data only, India region if
> available) → **Option A (AWS Mumbai) for production** with real investor data.
> Optionally serve the **public site** via Vercel/CloudFront and keep the
> **portal + database in AWS Mumbai**.

---

## Environments

`local` (now) → `staging` (test data, mirrors prod) → `production` (real PII, India region, restricted access).
No real investor data ever leaves production.

---

## Go-live checklist (high level)

- [ ] Register **domain** + email (MX) + DNS
- [ ] Provision DB, storage, Redis, app, worker (chosen option)
- [ ] Wire secrets; enable encryption at rest (KMS) + TLS
- [ ] Connect live KYC provider, Leegality, payment gateway, SMS/email
- [ ] Backups + point-in-time recovery; monitoring/alerts; centralized logs
- [ ] Security review / pen-test; DPDP data-handling review
- [ ] DR runbook; access roles (least privilege) + MFA for staff

---

## ❓ Questions for you (drives the hosting choice)

1. **Cloud preference / existing accounts** — do you already use AWS, GCP, Azure, or
   a particular vendor we should stay within?
2. **Who operates it** — in-house dev/devops, an agency, or should we lean on the
   most managed (least-ops) option?
3. **Budget band** — rough monthly hosting budget you're comfortable with?
4. **Timeline** — pilot-with-test-data first, or straight to production with real
   investors?
5. **Expected scale year 1** — ~how many investors / documents? (sizes DB & storage)
6. **Domain** — is `aionionmsf.in` (or what exact name) available/owned? Registrar?
7. **Email** — use Google Workspace / Microsoft 365 for `@aionionmsf.in`, or SES only?
8. **Data residency confirmation** — confirm requirement that all PII stays in India
   (assumed yes — it shapes everything above).
