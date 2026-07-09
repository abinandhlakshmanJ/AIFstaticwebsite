// Centralized site content. This is the "CMS-ready" layer: in production these
// objects are served from a headless CMS (Sanity/Payload) so non-developers can
// edit copy, team, and portfolio without a deploy. Shape is intentionally flat
// and serializable to make that migration trivial.

export const fund = {
  name: "Aionion Multi Strategy Fund",
  shortName: "Aionion MSF",
  tagline: "A multi-strategy alternative investment fund for discerning investors.",
  sebiRegNo: "IN/AIF2/XX-XX/XXXX", // TODO: confirm actual SEBI AIF registration number
  category: "SEBI Category II Alternative Investment Fund",
  email: "investors@aionionmsf.in",
  phone: "+91 00000 00000",
  addressLines: ["Aionion Asset Management", "Mumbai, Maharashtra, India"],
  minCommitmentLabel: "₹1 crore",
  onboardingFeeLabel: "₹2 lakh",
};

export const aboutContent = {
  intro:
    "Aionion Multi Strategy Fund pursues risk-adjusted returns across a curated set of strategies — combining growth equity, structured credit, and select pre-IPO opportunities under a single, professionally managed vehicle.",
  pillars: [
    {
      title: "Multi-strategy by design",
      body: "Capital is allocated dynamically across strategies and instruments to balance growth and downside protection through market cycles.",
    },
    {
      title: "Institutional governance",
      body: "Independent valuation, maker-checker controls, and quarterly NAV updates for unlisted holdings keep the book transparent and audit-ready.",
    },
    {
      title: "Aligned and accountable",
      body: "A disciplined investment committee, clear mandates, and a defined investor-resolution process keep interests aligned end to end.",
    },
  ],
};

export type TeamMember = {
  name: string;
  role: string;
  bio: string;
};

export const team: TeamMember[] = [
  {
    name: "Managing Partner",
    role: "Chief Investment Officer",
    bio: "Two decades across public markets, private credit, and growth investing. Sets overall strategy and chairs the investment committee.",
  },
  {
    name: "Partner — Investments",
    role: "Head of Deal Origination",
    bio: "Leads sourcing and diligence across growth equity and pre-IPO opportunities, with deep operator relationships.",
  },
  {
    name: "Partner — Risk & Valuation",
    role: "Head of Risk",
    bio: "Owns the valuation framework, portfolio risk limits, and quarterly NAV process for unlisted positions.",
  },
  {
    name: "Director — Investor Relations",
    role: "Head of Investor Experience",
    bio: "Single point of accountability for onboarding, reporting, and the investor-resolution process.",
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
