// Centralized site content. This is the "CMS-ready" layer: in production these
// objects are served from a headless CMS (Sanity/Payload) so non-developers can
// edit copy, team, and portfolio without a deploy. Shape is intentionally flat
// and serializable to make that migration trivial.

export const fund = {
  name: "Aionion Multi Strategy Fund",
  shortName: "Aionion MSF",
  managerName: "AIONION INVESTMENT MANAGERS LLP",
  tagline: "A multi-strategy alternative investment fund for discerning investors.",
  sebiRegNo: "IN/AIF2/26-27/2336",
  category: "SEBI Category II Alternative Investment Fund",
  email: "support@aionionaif.com",
  supportEmail: "support@aionionaif.com",
  phone: "+91 98840 11310",
  addressLines: [
    "4th Floor, Old Door 39/7 & 39/8, New Door 20/7 & 20/8",
    "Oliver Road, Mylapore, Chennai 600004",
    "Tamil Nadu, India",
  ],
  minCommitmentLabel: "₹1 crore",
  onboardingFeeLabel: "₹2 lakh",
};

export const aboutContent = {
  intro:
    "Aionion Investment Managers LLP is a limited liability partnership registered with SEBI as the Investment Manager of Aionion Multi Strategy Fund, a Category II Alternative Investment Fund. The firm was formed to bring institutional research discipline to alternative investing.",
  philosophyHeading: "Three principles shape every allocation:",
  pillars: [
    {
      title: "Income with discipline",
      body: "A significant emphasis on income-oriented opportunities, assessed for credit quality before any capital is committed.",
    },
    {
      title: "Growth with patience",
      body: "A complementary allocation to Indian equities, chosen for their long-term potential and given time to compound.",
    },
    {
      title: "Research before capital",
      body: "Every decision starts with understanding the business, the borrower and the risk.",
    },
  ],
};

export const schemeDetails = [
  { feature: "Structure", detail: "Closed-ended Category II AIF scheme." },
  { feature: "Investment universe", detail: "Indian securities only, no overseas exposure." },
  { feature: "Tenure", detail: "5 years from first closing, extendable as per the PPM." },
  {
    feature: "Income",
    detail: "Periodic distributions as per the PPM terms & Capital Appreciation.",
  },
  { feature: "Base corpus", detail: "₹250 Crore." },
  {
    feature: "Green shoe option",
    detail: "₹250 Crore, exercisable at the Investment Manager's discretion.",
  },
  { feature: "Target corpus", detail: "₹1,000 Crore." },
  { feature: "Return profile", detail: "Targeted, not assured." },
];

export const investmentProfile = {
  intro:
    "Our investment philosophy centres on identifying fundamentally strong businesses across both equity and debt markets. Every investment decision is guided by a careful assessment of risk and reward before committing capital. Our asset allocation is indicative rather than fixed, allowing us to adapt to evolving market conditions and emerging opportunities. We follow a sector-agnostic approach, investing where our research supports the underlying business fundamentals rather than being guided by sector preferences.",
  bullets: [
    {
      title: "Credit-driven approach",
      body: "Strong cash-flow visibility, adequate collateral, robust covenants and conservative leverage at the issuer level.",
    },
    {
      title: "Risk management",
      body: "Diversification across sectors, issuers and maturities, a preference for secured instruments, and active monitoring of portfolio companies.",
    },
    {
      title: "Exits planned with the tenure",
      body: "Scheduled repayment, refinancing, capital-market exit.",
    },
  ],
};

export const pitchContent = {
  intro:
    "Companies seeking funding can send their investment proposal directly to our Investment Manager.",
  contactName: "Mr. Anish Gupta, Investment Manager",
  email: "anish@aionioncapital.com",
  checklist: [
    "Company profile",
    "Business model",
    "Audited financials for the last three years",
    "Proposed instrument and amount",
    "Use of funds",
    "Proposed security or collateral",
  ],
  disclaimer:
    "Submitting a proposal does not create any obligation on Aionion Investment Managers LLP or Aionion Multi Strategy Fund. Proposals are assessed under our credit and research process.",
};

export const keyRisks = [
  { label: "Credit risk", detail: "a borrower or issuer may delay or fail to pay." },
  {
    label: "Liquidity risk",
    detail:
      "the scheme is closed-ended, and units and unlisted investments may be difficult to sell or exit.",
  },
  {
    label: "Equity risk",
    detail:
      "listed shares, particularly of smaller companies, can be volatile and thinly traded.",
  },
  {
    label: "Concentration, regulatory and tax risk",
    detail:
      "concentrated positions, and changes in law or taxation, may affect outcomes.",
  },
];

export const disclosureSummary = [
  { role: "Investment Manager & Sponsors", entity: "Aionion Investment Managers LLP" },
  { role: "Trustee", entity: "Orbis Trusteeship Services Private Limited" },
  { role: "Custodian", entity: "Nuvama Custodial Services Limited." },
  { role: "R&T Agent", entity: "KFin Technologies Limited, Hyderabad." },
];

export type TeamMember = {
  name: string;
  role: string;
  bio: string;
  photo?: string;
  photoClassName?: string;
};

export const team: TeamMember[] = [
  {
    name: "Mr. Anand Srinivasan",
    role: "Investment Managers & Sponsors",
    bio: "Co-Founder of Aionion Group, Renowned capital market analyst and financial expert with 30+ years of experience in equity research, macroeconomic analysis and investment strategy.",
    photo: "/team/anand-srinivasan.jpg",
    photoClassName: "scale-[1.18] origin-[50%_12%] object-top",
  },
  {
    name: "CA Anish Gupta",
    role: "Investment Managers & Sponsors",
    bio: "Founder of Aionion Group with 15+ years of experience in finance and business leadership, bringing strong expertise in strategic management, financial modelling, and Indian and global investments.",
    photo: "/team/anish-gupta.jpeg",
  },
  {
    name: "Mr. Balaji P.S.",
    role: "Fund Manager",
    bio: "Credit and investment research expert with 15+ years of experience across credit rating and non-rating agencies, bringing strong expertise in credit analysis, investment evaluation and risk assessment.",
  },
  {
    name: "CA Swetha Sekar",
    role: "Credit & Equity Research Expert",
    bio: "With over 21 years of experience across finance and credit analysis she brings strong expertise in financial modelling, business valuation, risk assessment and investment analysis.",
    photo: "/team/swetha-sekar.jpg",
  },
];

// Fallback portfolio content used when the database has no PortfolioCompany rows
// yet. Once seeded, the live DB content takes precedence on the public showcase.
export const portfolioFallback = [
  {
    name: "Helios Energy",
    sector: "Clean Energy",
    description: "Utility-scale solar and storage platform expanding across South India.",
  },
  {
    name: "Meridian Health",
    sector: "Healthcare",
    description: "Multi-specialty hospital chain with a fast-growing diagnostics arm.",
  },
  {
    name: "Northwind Logistics",
    sector: "Supply Chain",
    description: "Tech-enabled B2B logistics and warehousing network.",
  },
  {
    name: "Aperture AI",
    sector: "Enterprise Software",
    description: "Document-intelligence platform serving banks and insurers.",
  },
];

export type ComplianceDetail = {
  role: string;
  name: string;
  registeredAddress?: string;
  communicationAddress?: string;
  address?: string;
  tel?: string;
  email?: string;
};

export type RegulatoryDocument = {
  category: string;
  title: string;
  file?: string;
  updatedAt?: string;
};

export const regulatoryDocuments: RegulatoryDocument[] = [
  {
    category: "Stewardship Disclosures",
    title: "Aionion Stewardship Policy",
    // Place PDF in public/disclosures/ and set: file: "/disclosures/aionion-stewardship-policy.pdf"
  },
  {
    category: "SEBI Online Resolution of Disputes",
    title: "Master Circular – Online Resolution of Disputes in the Indian Securities Market",
    file: "/disclosures/master-circular-odr.pdf",
  },
  {
    category: "SEBI Online Resolution of Disputes",
    title: "Master Circular – Redressal of Investor Grievances through SEBI (Nov 7, 2022)",
    file: "/disclosures/master-circular-investor-grievances.pdf",
  },
  {
    category: "Investor Education Note",
    title: "Investor Education Note",
    // file: "/disclosures/investor-education-note.pdf"
  },
  {
    category: "SOP for Centralized Mechanism for Reporting the Demise",
    title: "SOP for Centralized Mechanism for Reporting the Demise",
    file: "/disclosures/sop-reporting-demise.pdf",
  },
  {
    category: "Anti-Money Laundering (PMLA) Policy",
    title: "Aionion PMLA Policy — Aionion Investment Managers LLP",
    file: "/disclosures/aionion-pmla-policy.pdf",
    updatedAt: "Dec 2026",
  },
];

export const managedSchemes = [
  {
    investmentManager: "Aionion Investment Managers LLP",
    aifName: "Aionion Multi Strategy Fund",
    category: "Category II",
    sebiRegNo: "IN/AIF2/26-27/2336",
    schemeName: "Aionion Debt Fund 1 (Scheme-I)",
    structure: "Close Ended",
    keyTeam: [
      "Mr. Anand Srinivasan",
      "CA Anish Gupta",
      "Mr. Balaji P.S.",
      "CA Swetha Sekar",
    ],
  },
];

export const complianceOfficer = {
  role: "Compliance Officer",
  name: "Mr. Anish Gupta",
  communicationAddress:
    "4th Floor, Old Door 39/7 & 39/8, New Door 20/7 & 20/8, Oliver Road, Mylapore, Chennai 600004, Tamil Nadu, India",
  mobile: "+91 98840 11310",
  email: "anish@aionioncapital.com",
};

export const complianceEntities: ComplianceDetail[] = [
  {
    role: "Investment Manager & Sponsors",
    name: "Aionion Investment Managers LLP",
    communicationAddress:
      "4th Floor, Old Door 39/7 & 39/8, New Door 20/7 & 20/8, Oliver Road, Mylapore, Chennai 600004, Tamil Nadu, India",
    tel: "+91 98840 11310",
    email: "anish@aionioncapital.com",
  },
  {
    role: "Trustee",
    name: "Orbis Trusteeship Services Private Limited",
    communicationAddress:
      "4A, Ocus Technopolis, Sector 54, Golf Club Road, Gurgaon - 122002, Haryana, India",
    tel: "+91 124 454 6565",
    email: "trusteeship@orbisfinancial.in",
  },
  {
    role: "Custodian",
    name: "Nuvama Custodial Services Limited",
    communicationAddress:
      "Tower 3, Wing B, Kohinoor City Mall, Kohinoor City, Kirol Road, Kurla (West), Mumbai – 400070, Maharashtra, India",
    tel: "1800 - 102 - 3335",
    email: "helpdesk@nuvama.com",
  },
  {
    role: "R&T Agent",
    name: "KFin Technologies Limited",
    communicationAddress:
      "Selenium, Tower B, Plot No. 31 and 32, Financial District, Nanakramguda, Serilingampally, Hyderabad, Telangana – 500032, India",
    tel: "+91 40 67162222",
    email: "compliance.corp@kfintech.com",
  },
];
