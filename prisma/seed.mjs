// Seed script (plain ESM so it runs without a TS loader): `npm run db:seed`.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // --- Demo staff users ---
  const staffUsers = [
    { email: "admin@aionionmsf.in", role: "ADMIN", phone: "+910000000001" },
    { email: "ops@aionionmsf.in", role: "OPS", phone: "+910000000002" },
    { email: "agent@aionionmsf.in", role: "KYC_AGENT", phone: "+910000000003" },
    { email: "finance@aionionmsf.in", role: "FINANCE", phone: "+910000000004" },
  ];
  const staffMap = {};
  for (const u of staffUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { role: u.role },
      create: { ...u, emailVerified: true, phoneVerified: true },
    });
    staffMap[u.email] = user;
  }

  // --- Portfolio companies ---
  const companies = [
    { name: "Helios Energy", sector: "Clean Energy", isListed: false, sortOrder: 1,
      description: "Utility-scale solar and storage platform expanding across South India." },
    { name: "Meridian Health", sector: "Healthcare", isListed: false, sortOrder: 2,
      description: "Multi-specialty hospital chain with a fast-growing diagnostics arm." },
    { name: "Northwind Logistics", sector: "Supply Chain", isListed: false, sortOrder: 3,
      description: "Tech-enabled B2B logistics and warehousing network." },
    { name: "Aperture AI", sector: "Enterprise Software", isListed: false, sortOrder: 4,
      description: "Document-intelligence platform serving banks and insurers." },
    { name: "Veridian Foods", sector: "Consumer", isListed: true, sortOrder: 5,
      description: "Listed packaged-foods brand with premium D2C distribution." },
  ];
  const companyMap = {};
  for (const c of companies) {
    const existing = await prisma.portfolioCompany.findFirst({ where: { name: c.name } });
    let company;
    if (existing) {
      company = await prisma.portfolioCompany.update({ where: { id: existing.id }, data: c });
    } else {
      company = await prisma.portfolioCompany.create({ data: c });
    }
    companyMap[c.name] = company;
  }

  // --- NAV snapshots ---
  await prisma.navSnapshot.upsert({
    where: { quarter: "2026-Q2" },
    update: { navPerUnit: 1000, approved: true },
    create: {
      quarter: "2026-Q2",
      asOfDate: new Date("2026-06-30"),
      navPerUnit: 1000,
      source: "seed",
      approved: true,
      approvedById: staffMap["admin@aionionmsf.in"].id,
    },
  });
  // Q3 snapshot at ₹12/unit = 1200 paise (shows 20% appreciation for Priya)
  await prisma.navSnapshot.upsert({
    where: { quarter: "2026-Q3" },
    update: { navPerUnit: 1200, approved: true },
    create: {
      quarter: "2026-Q3",
      asOfDate: new Date("2026-09-30"),
      navPerUnit: 1200,
      source: "seed",
      approved: true,
      approvedById: staffMap["admin@aionionmsf.in"].id,
    },
  });

  // --- Instrument valuations for Q3-2026 ---
  const valuations = [
    { name: "Helios Energy", valuePaise: 80_00_00_000n },      // ₹80cr
    { name: "Meridian Health", valuePaise: 60_00_00_000n },    // ₹60cr
    { name: "Northwind Logistics", valuePaise: 40_00_00_000n },// ₹40cr
    { name: "Aperture AI", valuePaise: 50_00_00_000n },        // ₹50cr
    { name: "Veridian Foods", valuePaise: 20_00_00_000n },     // ₹20cr
  ];
  for (const v of valuations) {
    const company = companyMap[v.name];
    if (!company) continue;
    const existing = await prisma.instrumentValuation.findFirst({
      where: { companyId: company.id, quarter: "2026-Q3" },
    });
    if (!existing) {
      await prisma.instrumentValuation.create({
        data: {
          companyId: company.id,
          asOfDate: new Date("2026-09-30"),
          quarter: "2026-Q3",
          valuePaise: v.valuePaise,
          source: "management_estimate",
          enteredById: staffMap["ops@aionionmsf.in"].id,
          approvedById: staffMap["admin@aionionmsf.in"].id,
          approved: true,
        },
      });
    }
  }

  // --- Demo investor 1: Client A — ACTIVE (fully onboarded, units allotted) ---
  const priyaUser = await prisma.user.upsert({
    where: { email: "client.active@example.com" },
    update: { role: "INVESTOR" },
    create: {
      email: "client.active@example.com",
      phone: "+919800000011",
      role: "INVESTOR",
      emailVerified: true,
      phoneVerified: true,
    },
  });
  let priya = await prisma.investor.findFirst({ where: { userId: priyaUser.id } });
  if (!priya) {
    priya = await prisma.investor.create({
      data: {
        userId: priyaUser.id,
        fullName: "Client A",
        phone: "+919800000011",
        email: "client.active@example.com",
        pan: "ABCPN1234E",
        panVerified: true,
        aadhaarLast4: "7821",
        aadhaarVerified: true,
        addressLine: "12, Koramangala 3rd Block",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560034",
        investorCategory: "Individual HNI",
        itrIncomeBand: "Above ₹50L",
        riskProfile: "Moderate-Aggressive",
        status: "ACTIVE",
      },
    });
  } else {
    priya = await prisma.investor.update({
      where: { id: priya.id },
      data: { status: "ACTIVE", fullName: "Client A" },
    });
  }
  await prisma.onboardingProgress.upsert({
    where: { investorId: priya.id },
    update: { currentStep: "done" },
    create: { investorId: priya.id, currentStep: "done" },
  });
  // KYC Case (approved)
  await prisma.kycCase.upsert({
    where: { investorId: priya.id },
    update: { status: "APPROVED" },
    create: {
      investorId: priya.id,
      status: "APPROVED",
      checks: {
        documentClarity: { pass: true, score: 0.97 },
        panNameMatch: { pass: true, score: 0.96 },
        aadhaarMatch: { pass: true, score: 0.98 },
        faceMatch: { pass: true, score: 0.94 },
        liveness: { pass: true, score: 0.99 },
        itrCriteria: { pass: true, score: 0.95, detail: "Income band meets criteria" },
      },
    },
  });
  // Commitment: ₹2 crore = 200_00_00_000 paise (2 × ₹1cr)
  await prisma.commitment.upsert({
    where: { investorId: priya.id },
    update: { amountPaise: 200_00_00_000n, signed: true },
    create: { investorId: priya.id, amountPaise: 200_00_00_000n, signed: true },
  });
  // Bank account
  await prisma.bankAccount.upsert({
    where: { investorId: priya.id },
    update: { pennyDropStatus: "verified" },
    create: {
      investorId: priya.id,
      accountNumber: "XXXX3456",
      ifsc: "HDFC0001234",
      beneficiaryName: "Client A",
      pennyDropStatus: "verified",
    },
  });
  // Payment (onboarding fee, success)
  const priyaPayment = await prisma.payment.findFirst({
    where: { investorId: priya.id, purpose: "onboarding_fee" },
  });
  if (!priyaPayment) {
    await prisma.payment.create({
      data: {
        investorId: priya.id,
        purpose: "onboarding_fee",
        amountPaise: 2_00_000_00n,  // ₹2 lakh
        mode: "NET_BANKING",
        status: "SUCCESS",
        gatewayRef: "pay_demo_client_a_001",
        reconciledAt: new Date("2026-07-01"),
      },
    });
  }
  // Agreement (signed)
  await prisma.agreement.upsert({
    where: { investorId: priya.id },
    update: { signStatus: "signed", signedAt: new Date("2026-07-01") },
    create: {
      investorId: priya.id,
      provider: "leegality",
      providerDocId: "leeg_demo_001",
      signStatus: "signed",
      signedPdfKey: "agreements/client-a-contribution-2026-07.pdf",
      sentAt: new Date("2026-07-01"),
      signedAt: new Date("2026-07-01"),
    },
  });
  // Unit holding: ₹2cr at ₹10/unit = 20,00,000 units
  await prisma.unitHolding.upsert({
    where: { investorId: priya.id },
    update: { units: 2000000, navAtAllotment: 1000, allottedAt: new Date("2026-07-02") },
    create: {
      investorId: priya.id,
      units: 2000000,
      navAtAllotment: 1000,
      allottedAt: new Date("2026-07-02"),
    },
  });
  // Recommendations for Priya
  const priyaRecoData = [
    { companyName: "Helios Energy", splitPercent: 35, tenureMonths: 60,
      expectedReturnPct: 18.5, rationale: "Solar capacity expansion in Andhra Pradesh and Tamil Nadu aligns with your 5-year horizon." },
    { companyName: "Meridian Health", splitPercent: 30, tenureMonths: 48,
      expectedReturnPct: 22.0, rationale: "Diagnostics arm growing at 40% YoY; hospital chain expansion underway." },
    { companyName: "Aperture AI", splitPercent: 20, tenureMonths: 36,
      expectedReturnPct: 28.0, rationale: "Fastest-growing portfolio company; Series B round completed at 3× book." },
    { companyName: "Northwind Logistics", splitPercent: 15, tenureMonths: 48,
      expectedReturnPct: 16.0, rationale: "Defensive anchor; logistics margins expanding with technology automation." },
  ];
  for (const r of priyaRecoData) {
    const company = companyMap[r.companyName];
    if (!company) continue;
    const existing = await prisma.recommendation.findFirst({
      where: { investorId: priya.id, companyId: company.id },
    });
    if (!existing) {
      await prisma.recommendation.create({
        data: {
          investorId: priya.id,
          companyId: company.id,
          splitPercent: r.splitPercent,
          tenureMonths: r.tenureMonths,
          expectedReturnPct: r.expectedReturnPct,
          rationale: r.rationale,
        },
      });
    }
  }
  // Tickets for Priya
  const t1 = await prisma.resolutionTicket.findFirst({
    where: { investorId: priya.id, type: "COMPLAINT" },
  });
  if (!t1) {
    const ticket1 = await prisma.resolutionTicket.create({
      data: {
        investorId: priya.id,
        type: "COMPLAINT",
        subject: "Statement not received for Q2-2026",
        status: "RESOLVED",
        priority: "normal",
        ownerId: staffMap["ops@aionionmsf.in"].id,
        slaDueAt: new Date("2026-08-10"),
      },
    });
    await prisma.ticketMessage.createMany({
      data: [
        { ticketId: ticket1.id, authorId: priyaUser.id, authorRole: "INVESTOR",
          body: "I haven't received my Q2-2026 statement yet. Could you please share it?", createdAt: new Date("2026-08-05") },
        { ticketId: ticket1.id, authorId: staffMap["ops@aionionmsf.in"].id, authorRole: "OPS",
          body: "We apologise for the delay. The Q2-2026 statement has been generated and is now available in your Documents section. Please let us know if you need anything else.", createdAt: new Date("2026-08-06") },
      ],
    });
  }
  const t2 = await prisma.resolutionTicket.findFirst({
    where: { investorId: priya.id, type: "ESCALATION" },
  });
  if (!t2) {
    const ticket2 = await prisma.resolutionTicket.create({
      data: {
        investorId: priya.id,
        type: "ESCALATION",
        subject: "Query on Aperture AI investment thesis",
        status: "IN_PROGRESS",
        priority: "high",
        ownerId: staffMap["ops@aionionmsf.in"].id,
        slaDueAt: new Date("2026-10-01"),
      },
    });
    await prisma.ticketMessage.create({
      data: {
        ticketId: ticket2.id,
        authorId: priyaUser.id,
        authorRole: "INVESTOR",
        body: "Could the investment team share an update on Aperture AI's revenue trajectory and the current valuation basis?",
        createdAt: new Date("2026-09-22"),
      },
    });
  }

  // --- Demo investor 2: Client B — KYC_IN_REVIEW (flagged case) ---
  const rohanUser = await prisma.user.upsert({
    where: { email: "client.kyc@example.com" },
    update: { role: "INVESTOR" },
    create: {
      email: "client.kyc@example.com",
      phone: "+919800000022",
      role: "INVESTOR",
      emailVerified: true,
      phoneVerified: true,
    },
  });
  let rohan = await prisma.investor.findFirst({ where: { userId: rohanUser.id } });
  if (!rohan) {
    rohan = await prisma.investor.create({
      data: {
        userId: rohanUser.id,
        fullName: "Client B",
        phone: "+919800000022",
        email: "client.kyc@example.com",
        pan: "BFCPM9876A",
        panVerified: false,
        aadhaarLast4: "3312",
        aadhaarVerified: false,
        addressLine: "88, Bandra West",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400050",
        investorCategory: "Individual HNI",
        status: "KYC_IN_REVIEW",
      },
    });
  } else {
    rohan = await prisma.investor.update({
      where: { id: rohan.id },
      data: { status: "KYC_IN_REVIEW", fullName: "Client B" },
    });
  }
  await prisma.onboardingProgress.upsert({
    where: { investorId: rohan.id },
    update: { currentStep: "kyc" },
    create: { investorId: rohan.id, currentStep: "kyc" },
  });
  const agentUser = staffMap["agent@aionionmsf.in"];
  const rohanKyc = await prisma.kycCase.findFirst({ where: { investorId: rohan.id } });
  if (!rohanKyc) {
    const kycCase = await prisma.kycCase.create({
      data: {
        investorId: rohan.id,
        status: "AGENT_REVIEW",
        assignedAgentId: agentUser.id,
        checks: {
          documentClarity: { pass: true, score: 0.91 },
          panNameMatch: { pass: false, score: 0.41, detail: "Name on PAN does not match entered name" },
          aadhaarMatch: { pass: true, score: 0.88 },
          faceMatch: { pass: true, score: 0.71, detail: "Borderline face-match confidence" },
          liveness: { pass: true, score: 0.97 },
          itrCriteria: { pass: true, score: 0.93, detail: "Income band meets criteria" },
        },
        decisionNotes: "FLAGGED: panNameMatch failed, faceMatch borderline confidence",
      },
    });
    await prisma.kycReview.create({
      data: {
        caseId: kycCase.id,
        agentId: agentUser.id,
        action: "note",
        comment: "PAN name mismatch: entered 'Client B' but PAN shows 'Rohan R. Mehta'. Requesting investor to re-upload a clearer PAN copy or clarify middle name.",
      },
    });
  }

  // --- Demo investor 3: Client C — ONBOARDING_PAYMENT (KYC approved, awaiting payment) ---
  const ananyaUser = await prisma.user.upsert({
    where: { email: "client.payment@example.com" },
    update: { role: "INVESTOR" },
    create: {
      email: "client.payment@example.com",
      phone: "+919800000033",
      role: "INVESTOR",
      emailVerified: true,
      phoneVerified: true,
    },
  });
  let ananya = await prisma.investor.findFirst({ where: { userId: ananyaUser.id } });
  if (!ananya) {
    ananya = await prisma.investor.create({
      data: {
        userId: ananyaUser.id,
        fullName: "Client C",
        phone: "+919800000033",
        email: "client.payment@example.com",
        pan: "CGQAS5432H",
        panVerified: true,
        aadhaarLast4: "5544",
        aadhaarVerified: true,
        addressLine: "22, Golf Links",
        city: "New Delhi",
        state: "Delhi",
        pincode: "110003",
        investorCategory: "Individual HNI",
        itrIncomeBand: "Above ₹1Cr",
        riskProfile: "Aggressive",
        status: "ONBOARDING_PAYMENT",
      },
    });
  } else {
    ananya = await prisma.investor.update({
      where: { id: ananya.id },
      data: { status: "ONBOARDING_PAYMENT", fullName: "Client C" },
    });
  }
  await prisma.onboardingProgress.upsert({
    where: { investorId: ananya.id },
    update: { currentStep: "payment" },
    create: { investorId: ananya.id, currentStep: "payment" },
  });
  await prisma.kycCase.upsert({
    where: { investorId: ananya.id },
    update: { status: "APPROVED" },
    create: {
      investorId: ananya.id,
      status: "APPROVED",
      checks: {
        documentClarity: { pass: true, score: 0.99 },
        panNameMatch: { pass: true, score: 0.97 },
        aadhaarMatch: { pass: true, score: 0.98 },
        faceMatch: { pass: true, score: 0.96 },
        liveness: { pass: true, score: 0.99 },
        itrCriteria: { pass: true, score: 0.97, detail: "Income band meets criteria" },
      },
    },
  });
  await prisma.commitment.upsert({
    where: { investorId: ananya.id },
    update: { amountPaise: 150_00_00_000n, signed: false },
    create: { investorId: ananya.id, amountPaise: 150_00_00_000n, signed: false },
  });
  await prisma.bankAccount.upsert({
    where: { investorId: ananya.id },
    update: { pennyDropStatus: "verified" },
    create: {
      investorId: ananya.id,
      accountNumber: "XXXX8901",
      ifsc: "ICIC0004567",
      beneficiaryName: "Client C",
      pennyDropStatus: "verified",
    },
  });

  console.log("Seed complete: staff, portfolio companies, NAV snapshots, instrument valuations, 3 demo investors.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
