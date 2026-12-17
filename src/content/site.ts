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
  email: "nandakumar.s@aionionaif.com",
  supportEmail: "support@aionionaif.com",
  phone: "+91 91503 13942",
  addressLines: [
    "4th Floor, Old Door 39/7 & 39/8",
    "New Door 20/7 & 20/8, Oliver Road",
    "Mylapore, Chennai, Tamil Nadu 600004",
  ],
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
    name: "Mr. Balaji P.S.",
    role: "Fund Manager",
    bio: "Credit and investment research expert with 15+ years of experience across credit rating and non-rating agencies, bringing strong expertise in credit analysis, investment evaluation and risk assessment.",
  },
  {
    name: "CA Anish Gupta",
    role: "Investment Managers & Sponsors",
    bio: "Founder of Aionion Group with 15+ years of experience in finance and business leadership, bringing strong expertise in strategic management, financial modelling, and Indian and global investments.",
  },
  {
    name: "Mr. Anand Srinivasan",
    role: "Investment Managers & Sponsors",
    bio: "Co-Founder of Aionion Group, Renowned capital market analyst and financial expert with 30+ years of experience in equity research, macroeconomic analysis and investment strategy.",
  },
  {
    name: "CA Swetha Sekar",
    role: "Credit & Equity Research Expert",
    bio: "With over 21 years of experience across finance and credit analysis she brings strong expertise in financial modelling, business valuation, risk assessment and investment analysis.",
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
