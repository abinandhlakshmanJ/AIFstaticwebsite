# Aionion MSF — Flow Walkthrough (Skeleton)

> Purpose: a screen-by-screen map of the **whole flow** so we can walk through it
> together and agree on it before building the rest. This is a **skeleton/demo**:
> every external integration is **simulated** with a clearly-labelled screen so we
> can show each branch live (e.g. KYC mismatch → routed to admin). Real vendors get
> plugged into the same points later without changing the flow.
>
> Legend:
> `✅ built` · `🔜 to build (this phase)` · `🔌 [INTEGRATION]` simulated point ·
> `🔀 branch` decision point

---

## 0. Who uses it (roles)

| Role | Lands on | Can do |
|---|---|---|
| **Prospect / Investor** | Public site → Onboarding → Dashboard | Apply, complete KYC, pay, e-sign, view portfolio, raise tickets |
| **KYC Agent** | Back-office → Review queue | Work flagged KYC cases, request re-upload, approve/escalate |
| **Ops** | Back-office | Approvals, unit allocation, manage investors |
| **Finance** | Back-office | Payments & reconciliation, cheque exceptions |
| **Admin** | Back-office (all) | Everything + valuation sign-off, audit |

> Demo aid 🔜: a **"Demo persona" switcher** (top bar, dev-only) to jump between
> Investor / Agent / Ops / Admin without logging in each time.

---

## 1. Public website ✅ built

Marketing site, editorial-luxury design, logo integrated.

- `/` Home — hero, philosophy, 4-step onboarding overview
- `/about` — fund philosophy + snapshot (min ₹1cr, fee ₹2L, quarterly valuation)
- `/team` — investment team
- `/portfolio` — invested companies (live from DB)
- `/contact` — enquiry form
- Persistent **security notice**: "upload documents only here".
- CTAs everywhere: **Apply to Invest** / **Investor Login**.

---

## 2. Onboarding wizard 🔜 `/onboarding/apply`

A multi-step, save-and-resume wizard. Progress is persisted per investor.

| Step | Screen | Notes |
|---|---|---|
| 1 | **Your details** | Name, phone, email. 🔌 [INTEGRATION: OTP] simulated — verify email & phone with a code shown on screen. Creates the investor record. |
| 2 | **Documents** | Upload PAN, Aadhaar, ITR. 🔌 [INTEGRATION: DigiLocker] simulated Aadhaar fetch. Repeated "do not share elsewhere" notice. |
| 3 | **Selfie (liveness)** | Mandatory selfie capture. 🔌 [INTEGRATION: Liveness] simulated. |
| 4 | **Review & consent** | Summary + DPDP consent checkboxes (logged with timestamp). |
| 5 | **KYC processing** | 🔌 [INTEGRATION: KYC Provider] screen with **Simulate clean pass** / **Simulate mismatch** buttons → drives the branch below. |

### 🔀 Branch A — KYC outcome (the key branch to demo)

```
        ┌─ clean → status KYC_APPROVED → continue to Step 6 (Payment)
KYC ────┤
        └─ mismatch / low-confidence → status FLAGGED
                 → case routed to KYC AGENT queue (back-office)
                 → investor sees "Under review — our team will follow up"
                 → agent works it (request re-upload / approve / escalate)
                 → on agent approve → KYC_APPROVED → investor resumes at Payment
```

> Per requirement: **the system never auto-rejects.** Any problem becomes a human
> review task. (Decision logic is already built & unit-tested.)

| Step | Screen | Notes |
|---|---|---|
| 6 | **Commitment & bank** | Enter commitment (validated **≥ ₹1 crore**). 🔌 [INTEGRATION: Penny-drop] simulated bank verification. |
| 7 | **Payment — ₹2 lakh fee** | 🔌 [INTEGRATION: Payment gateway] screen, **net-banking default**. **Simulate success / failure**. |
| 8 | **Contribution Agreement** | 🔌 [INTEGRATION: Leegality e-sign] screen, **Simulate signed**. |
| 9 | **Done** | "You're onboarded" → go to dashboard. |

### 🔀 Branch B — Payment mode

```
Payment ─┬─ Net-banking (default) → Simulate success → continue
         │                        └ Simulate failure → retry
         └─ Cheque (exception)   → marked "awaiting clearance"
                                   → Finance confirms in back-office (with reason)
```

### 🔀 Branch C — Onboarding completes only when **both** are true
`fee received` **AND** `agreement signed` → investor status becomes **ACTIVE** and
units can be allotted.

---

## 3. Investor dashboard 🔜 `/dashboard`

Shown after onboarding (skeleton shows it populated with demo data).

- **Overview**: committed amount, contributed, **units allotted**, **current valuation** (units × latest NAV), gain/loss.
- **Recommendations**: shortlisted companies, **investment split**, **tenure**, **expected return**. ⚙️ **Decision: STATIC demo data** for the skeleton — seed a few `Recommendation` rows per demo investor; no rules engine yet. (Field stays investor-specific so a rules engine can replace the seed later.)
- **Holdings / split**: allocation across companies.
- **Documents**: signed agreement, payment receipt, statements.
- **Support**: raise a ticket (complaint / escalation / **termination** / **transfer**).
- **Onboarding status banner** if not yet ACTIVE (e.g. "KYC under review").

---

## 4. Back-office — KYC Agent 🔜 `/admin/kyc`

- **Review queue**: all `FLAGGED` cases (this is where Branch A lands).
- **Case detail**: the specific failed checks highlighted, documents, investor info.
- Actions: **Request re-upload**, **Add note**, **Approve**, **Escalate**.
- Every action is **audit-logged**.

---

## 5. Back-office — Ops / Finance / Admin 🔜 `/admin`

- **Investors**: directory + status, full onboarding timeline per investor.
- **Approvals**: KYC approvals, onboarding sign-offs.
- **Payments**: list, reconcile, **confirm cheque exceptions** (Finance).
- **Unit allocation**: allot units against contribution at the current NAV.
- **Valuation** 🔜 `/admin/valuation`:
  - Enter quarterly per-company valuations (unlisted).
  - **Maker-checker**: one enters, another approves.
  - On approval → recompute fund NAV → investor dashboards reflect new valuation.
- **Audit log**: immutable trail of privileged actions.

---

## 6. Client resolution 🔜 `/admin/tickets` + investor side

Ticketing for **escalation / complaint / termination / transfer**.

```
Investor raises ticket ─→ OPEN ─→ assigned to owner ─→ IN_PROGRESS
   ↕ threaded messages (investor ↔ staff)
   → AWAITING_INVESTOR (need info) → … → RESOLVED → CLOSED
Termination / Transfer tickets link to the investor's commitment & units.
```

⚙️ **Decision: termination & transfer are TICKET STUBS only** for the skeleton —
they are just two `TicketType` values that flow through the same ticket lifecycle
above. **No special business logic** (no unit unwinding, payout, or transfer of
units) until the business rules are defined in a later workshop.

---

## 7. What's real vs simulated in the skeleton

| Real (already works) | Simulated 🔌 (one screen, swap later) |
|---|---|
| Postgres persistence (all data) | KYC provider (Signzy/HyperVerge/IDfy/Digio) |
| Auth + roles + sessions | Aadhaar / DigiLocker fetch |
| KYC decision logic (tested) | Liveness / face match |
| Units & NAV math (tested) | Payment gateway (Razorpay/PayU) |
| Money guards ₹1cr / ₹2L (tested) | Leegality e-sign |
| Audit + consent logging | OTP delivery (code shown on screen), penny-drop |

---

## 8. State machine (investor)

```
DRAFT → KYC_SUBMITTED → ┬ (clean)    → KYC_APPROVED ┐
                        └ (mismatch) → KYC_IN_REVIEW ┘→ KYC_APPROVED
   → ONBOARDING_PAYMENT → ONBOARDING_AGREEMENT → ACTIVE
   (REJECTED only ever by a human; TERMINATED via resolution flow)
```

---

## ✅ Build checklist (what "proceed" means)

- [ ] Demo persona switcher (dev bar)
- [ ] Onboarding wizard steps 1–4 (details, docs, selfie, review/consent)
- [ ] 🔌 Simulated KYC screen with pass/mismatch + 🔀 branch to agent queue
- [ ] Commitment + 🔌 penny-drop + ₹2L 🔌 payment (success/fail + cheque exception)
- [ ] 🔌 Leegality e-sign screen → ACTIVE
- [ ] Investor dashboard (units, valuation, recommendations, docs, support)
- [ ] KYC agent review queue + case actions
- [ ] Ops/Admin: investors, approvals, payments, unit allocation
- [ ] Valuation (maker-checker) → NAV recompute
- [ ] Resolution ticketing (both sides)
- [ ] Seed rich demo data so every screen looks populated

---

## ⚙️ Decisions (locked — build to these)

1. **Integration screens** — each `[INTEGRATION]` step is a labelled screen with
   **manual *Simulate pass / Simulate fail*** buttons (so branches demo live).
2. **Recommendations** — **STATIC seed data** per demo investor (no rules engine).
3. **Termination & transfer** — **ticket stubs only**, no special business logic.
4. **Demo content** — **keep placeholder** team / portfolio / company names.
5. **Data** — keep **local Postgres** (already built); seed rich demo data.
6. **Run target** — **local only**; no hosting work in this phase.
7. **Design** — editorial-luxury system already in place; reuse it (see guide below).

---

## 🛠️ Execution guide (for the implementing model)

> This repo is partly built. **Read these first**, then work the build checklist
> above top-to-bottom. Do **not** rebuild what exists.

### Read before coding
- `aionion-platform/AGENTS.md` — **Next.js 16 has breaking changes**; the App
  Router docs are bundled at `node_modules/next/dist/docs/01-app/`. `cookies()`,
  `headers()`, `params`, `searchParams` are **async** (await them).
- `prisma/schema.prisma` — the full data model already exists (Investor, KycCase,
  KycReview, Document, ConsentRecord, Commitment, Payment, Agreement, UnitHolding,
  NavSnapshot, PortfolioCompany, InstrumentValuation, Recommendation,
  ResolutionTicket, TicketMessage, AuditLog, User/OtpCode). Extend via
  `npx prisma migrate dev`; **stay on Prisma v6** (do not upgrade to v7).

### Already built — reuse, don't recreate
| Concern | Location |
|---|---|
| DB client (singleton) | `src/lib/db/client.ts` (`prisma`) |
| Auth: OTP + JWT session | `src/lib/auth/otp.ts`, `src/lib/auth/session.ts` |
| RBAC guards | `src/lib/rbac/index.ts` (`requireInvestor`, `requireStaff`, `requireRole`) |
| Audit log helper | `src/lib/audit/index.ts` (`audit(...)`) — call on every privileged action |
| Consent logging | `src/lib/consent/index.ts` (`recordConsent`, `POLICY_VERSION`) |
| **KYC decision engine** (tested) | `src/lib/core/kyc/decision-engine.ts` (`evaluateKyc` → `AUTO_PASSED`/`FLAGGED`, never rejects) |
| Units & NAV math (tested) | `src/lib/core/units/index.ts`, `src/lib/core/valuation/index.ts` |
| **Money = integer paise (BigInt)** | `src/lib/money.ts` (`MIN_COMMITMENT_PAISE`, `ONBOARDING_FEE_PAISE`, `formatINR`, `meetsMinimumCommitment`) — never use floats |
| Integration adapters (mock impls) | `src/lib/integrations/{kyc,payments,leegality,comms,storage}/` behind `types.ts` |
| Design system | `src/app/globals.css` tokens + `src/components/ui/primitives.tsx` (`Container, Section, Microlabel, Button, Card, Badge`) |
| Site chrome | `src/components/site/{Navbar,Footer,Logo}.tsx`; logo at `public/logo.png` |
| Content (CMS-ready) | `src/content/site.ts` (team, portfolio fallback, copy) |

### Conventions
- **Mutations** = server actions (`"use server"`) with an RBAC check inside every
  one (they're public POST endpoints). Persist via `prisma`, then `audit(...)`.
- **Simulated integration screens**: a route under `/onboarding/...` that renders
  the labelled `[INTEGRATION: X]` card + two buttons calling a server action that
  writes the chosen outcome (e.g. KYC → call `evaluateKyc` on mock checks, set
  `KycCase.status`, branch). Keep the adapter interface in `src/lib/integrations`
  as the seam for the real vendor later.
- **Money**: store/compare in paise (BigInt); format with `formatINR`.
- **Styling**: serif headings via `font-display`; tokens `paper/ink/gold/muted/line`;
  `Microlabel` for section eyebrows. Match existing pages.
- **Demo persona switcher**: dev-only top bar that sets a session for a seeded
  Investor/Agent/Ops/Admin user (reuse `createSession`) so reviewers skip OTP.

### Seed (extend `prisma/seed.mjs`)
Add: 3–4 demo investors at different states (ACTIVE with units+valuation+static
recommendations; one KYC_IN_REVIEW to populate the agent queue; one mid-onboarding),
plus `InstrumentValuation` rows so the valuation screen and dashboard NAV are
populated. Run `npm run db:seed`.

### Verify each slice
`npm run build` · `npm run lint` · `npm test` must stay green. Then run
`npm run dev` and click the flow (esp. the KYC pass **and** mismatch branches).

### Routes to create (suggested)
`/onboarding/apply` (wizard) · `/onboarding/apply/kyc` (sim) ·
`/onboarding/apply/payment` (sim) · `/onboarding/apply/agreement` (sim) ·
`/dashboard` (build out) · `/admin` (overview) · `/admin/kyc` (queue) ·
`/admin/kyc/[id]` (case) · `/admin/payments` · `/admin/allocation` ·
`/admin/valuation` · `/admin/tickets` + investor `/dashboard/support`.
