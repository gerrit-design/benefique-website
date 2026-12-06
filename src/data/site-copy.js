// site-copy.js — page copy shared by src/App.jsx (what visitors see) and
// scripts/route-metadata.js (the crawlable prerendered HTML), so the two
// cannot drift. Added 2026-11-29 with the lead-gating / differentiation work.
//
// Guardrails baked in here:
//   - Gerrit is an Enrolled Agent. Never CPA. Benefique issues no audit opinions.
//   - No "HIPAA-compliant", no "HIPAA-aligned", no BAA claim anywhere.
//   - Outcome figures are only ones already published on the blog or already
//     live on /radiology, unattributed. Never a client name beside a figure.

import { REVENUE_BAND, REVENUE_FLOOR, LEGACY_BOOK_SENTENCE, ATTEST_FAQ } from './positioning.js';
import { radiologyProof } from './radiology.js';

/** One discovery-call length, everywhere. Matches SLOT_MINUTES in api/_lib/booking-rules.js. */
export const DISCOVERY_CALL_MINUTES = 30;
export const CALL_PHRASE = `${DISCOVERY_CALL_MINUTES}-minute discovery call`;

/**
 * Starting monthly fee shown in the scope card. null = no dollar figure
 * published (the fee is proposed after the first call). Set to e.g. '$5,250'
 * to show "Full-scope engagements typically start at $5,250/month" in the
 * scope card only — never next to a submit button.
 */
export const FEE_FLOOR_MONTHLY = null;

export const founder = {
  name: 'Gerrit Disbergen, EA',
  title: 'Founder, Benefique Intelligence',
  credential: 'Enrolled Agent — federally licensed to represent taxpayers before the IRS',
  bio: [
    'Started at Ernst & Young and Merrill Lynch, then founded a public financial services company that executed technology IPOs and M&A transactions.',
    'Institutional finance, capital markets and deal structures are the lens Benefique applies to independent, multi-center imaging and healthcare groups.',
  ],
  linkedin: 'https://www.linkedin.com/in/gerrit-disbergen/',
  x: 'https://x.com/GerritBenefique',
  headshot: null, // e.g. '/images/gerrit-disbergen.jpg' once supplied; initials render until then
  initials: 'GD',
};

export const comparison = {
  heading: 'How Benefique Compares',
  intro: 'Most imaging groups are served by three vendors who each see one slice, a generalist CFO who reads someone else’s books, or a dashboard that shows the problem without anyone owning the fix.',
  columns: [
    '3-Vendor Status Quo (Bookkeeper + CPA + Biller)',
    'Generalist Fractional CFO',
    'BI Dashboard / RCM Tool',
    'Benefique Intelligence',
  ],
  rows: [
    ['Who keeps the ledger', 'Bookkeeper; the CPA sees it once a year', 'Reads books someone else keeps', 'Nobody; it sits on top of your data', 'We keep the books and close them by the 7th'],
    ['Profit by center, modality and payer', 'Not produced', 'Sometimes, from the total P&L', 'Volume and charges, not cost or cash', 'Every month, tied to the ledger'],
    ['Billing company measured against the bank', 'The biller reports on itself', 'Rarely', 'Biller-side data only', 'Collections, denials and days to cash by payer, checked against deposits'],
    ['Scheduling, referrers and no-shows', 'Out of scope', 'Out of scope', 'Charted, with no owner for the decision', 'Joined to the ledger, stop by stop'],
    ['Tax', 'Separate CPA, after year-end', 'Usually out of scope', 'Out of scope', 'Planning and compliance off the same ledger, included'],
    ['Lender and buyer view', 'Assembled in a scramble', 'Ad hoc', 'Out of scope', 'Covenant tracking and diligence-ready numbers'],
    ['Imaging focus', 'Generalist', 'Generalist', 'Imaging-aware, not finance', 'Multi-center imaging is the focus'],
    ['How you pay', 'Three invoices, three relationships', 'Hourly or retainer', 'Software subscription plus someone to run it', 'One flat monthly fee'],
  ],
};

export const dataSecurity = {
  heading: 'Data Security & De-Identified Exports',
  lead: 'No patient-level data needed to start: de-identified, aggregate exports under NDA.',
  points: [
    'We sign your NDA before you send anything.',
    'The first review runs on aggregate exports: counts and dollars by center, modality, payer and month, with no patient names, dates of birth or record numbers.',
    'Ledger access is granted through your own accounting system’s user controls, and you can revoke it at any time.',
    'Anything beyond aggregate data is scoped in writing before it is shared.',
  ],
};

export const outcomeProof = {
  heading: 'Radiology Outcomes',
  intro: 'What we found in the records of imaging groups we work with.',
  stats: [
    ...radiologyProof.stats,
    {
      value: '$109 vs $309',
      label: 'Cost per scan at two centers under the same owner, a gap the total P&L could not explain',
      href: '/blog/per-unit-pnl-multi-location-cost-analysis',
      basis: 'Measured',
    },
    {
      value: '$55,832 vs $3,773',
      label: 'Drug cost against cash collected on 24 scans run after the payers had already been flagged',
      href: '/blog/expensive-2-minute-decision-medical-practice',
      basis: 'Measured',
    },
  ],
  caption: `${radiologyProof.caption} Clients are never named.`,
};

export const attestFaq = ATTEST_FAQ;

export const scopeCard = {
  forHeading: 'Who This Is For',
  forItems: [
    `Independent imaging or healthcare groups doing ${REVENUE_BAND} in revenue`,
    'Two or more centers, or one site with real operational complexity',
    'Owners and CFOs who want profit and cash per center, modality and payer',
    'Groups heading into a lender conversation, a partner change or a transaction',
  ],
  notHeading: 'Not a Fit If',
  notItems: [
    `Revenue is under ${REVENUE_FLOOR}; a good bookkeeper and an annual tax planner will serve you better`,
    'You only need a tax return filed',
    'You want hourly bookkeeping without a monthly close',
    'You need an audit opinion; that comes from a CPA firm, and we prepare you for it',
  ],
  feeLine: FEE_FLOOR_MONTHLY
    ? `Full-scope engagements typically start at ${FEE_FLOOR_MONTHLY}/month.`
    : 'One flat monthly fee, scoped after the first call. Never billed by the hour.',
};

// ---------------------------------------------------------------- /services
export const servicesCopy = {
  title: 'Accounting, Tax & Fractional CFO for Multi-Center Imaging Groups | Benefique Intelligence',
  description: `Benefique Intelligence keeps the books, runs the fractional CFO work and handles tax for independent, multi-center imaging and healthcare groups doing ${REVENUE_BAND}. One ledger, one flat monthly fee.`,
  eyebrow: 'Benefique Intelligence',
  h1: 'Accounting, Tax and Fractional CFO for Multi-Center Imaging and Healthcare Groups',
  intro: `One engagement for independent groups doing ${REVENUE_BAND} in revenue: we keep the books, read them per center, modality and payer, and run tax off the same ledger, so every number traces back to a center, a payer and a decision.`,
  layers: [
    {
      key: 'foundation',
      label: 'Foundation',
      title: 'The Books, Closed by the 7th',
      tagline: 'One ledger every other answer is built on.',
      body: 'We keep the books for every entity in the group, reconcile them to the bank, and close by the 7th of the month. Deposits are tied back to the billing company’s remittances, so collections in the ledger are cash that actually arrived, not cash someone reported.',
      items: [
        'Bookkeeping, reconciliations and month-end close for every entity',
        'Deposits matched to billing-company remittances',
        'Accounts payable, payroll coordination and 1099s',
        'Inter-company and multi-entity consolidation',
        'Answers within one business day',
      ],
      link: { href: '/services/real-time-accounting', text: 'How the monthly close works' },
    },
    {
      key: 'intelligence',
      label: 'CFO',
      title: 'Fractional CFO, Off That Ledger',
      tagline: 'Profit and cash per center, modality, payer and claim.',
      body: 'A total P&L hides the center, the modality and the payer that lose money. We read each one every month, measure the billing company against the bank, and read the same numbers the way your lender and a buyer will.',
      items: [
        'Monthly CFO report by center, modality and payer, reviewed by the 10th',
        'Billing company scorecard: collections, denials and days to cash by payer',
        '13-week cash forecast and covenant tracking',
        'Quarterly COO scorecard and "If We Were the CEO" actions',
        'Lender, acquisition and exit readiness',
      ],
      link: { href: '/services/fractional-cfo', text: 'Fractional CFO for imaging groups' },
    },
    {
      key: 'tax',
      label: 'Tax',
      title: 'Tax Planning and Compliance, Included',
      tagline: 'Planned during the year, filed off the same books.',
      body: 'Because we keep the books, tax is planned while decisions can still change it: entity and owner-compensation structure, retirement plan design, estimates and multi-entity returns. Tax compliance and planning are part of the engagement, not a separate fee.',
      items: [
        'Entity structure and owner compensation review',
        'Quarterly estimates against actual year-to-date results',
        'Multi-entity business returns and owner returns',
        'Retirement plan design for owners and partners',
        'IRS representation by an Enrolled Agent',
      ],
      link: null,
    },
  ],
  faqs: [
    { q: 'Who do you work with?', a: `Independent, multi-center imaging and healthcare groups doing ${REVENUE_BAND} in revenue. We take new engagements from ${REVENUE_FLOOR}.` },
    { q: 'What if we already have a bookkeeper or a billing company?', a: 'Your billing company and your systems stay where they are. The books move to us, because every CFO answer is only as good as the ledger under it; an in-house bookkeeper usually stays on and works with us.' },
    { q: 'How is this priced?', a: 'One flat monthly fee, set by center count, modalities and complexity, and proposed after the first call. Never billed by the hour, and tax is part of the engagement rather than a separate fee.' },
    { q: 'Is there a minimum term?', a: 'Month-to-month. The value compounds the longer the ledger and the operational data sit together, which is why most clients stay for years.' },
    attestFaq,
    { q: 'Do you still take generalist small-business work?', a: LEGACY_BOOK_SENTENCE },
  ],
  cta: {
    heading: 'Find Out What Your Centers Are Hiding',
    body: `Tell us about your centers. If the fit is there, a ${CALL_PHRASE} tells us both whether we can help.`,
  },
};

// ------------------------------------------------- /services/fractional-cfo
export const fractionalCfoCopy = {
  title: 'Fractional CFO for Multi-Center Imaging & Healthcare Groups | Benefique Intelligence',
  description: `Fractional CFO for independent, multi-center imaging and healthcare groups doing ${REVENUE_BAND}: profit and cash by center, modality and payer, billing-company oversight, lender and exit readiness. Run off books we keep.`,
  eyebrow: 'Fractional CFO',
  h1: 'Fractional CFO for Multi-Center Imaging and Healthcare Groups',
  intro: `For groups doing ${REVENUE_BAND} that have outgrown a bookkeeper and a once-a-year CPA but do not need a $200K+ full-time CFO. The difference: we keep the books the CFO work runs on, so the analysis starts from a ledger we trust instead of one we inherit.`,
  problemsHeading: 'What a Multi-Center Group Usually Cannot See',
  problems: [
    'Which center, modality and payer actually produce cash, and which ones consume it',
    'Whether the billing company is collecting what the contracts say it should',
    'Why profit is up while the bank balance is down',
    'What the lender and a buyer will conclude from the same numbers',
  ],
  scopeHeading: 'What the Engagement Covers',
  scope: [
    { title: 'Per-unit profitability', body: 'Profit and cost per scan by center, modality, payer and referrer, reconciled to the ledger every month.' },
    { title: 'Billing-company oversight', body: 'Collections, denials and days to cash by payer, checked against actual deposits rather than the biller’s own report.' },
    { title: 'Cash and covenants', body: 'A 13-week cash forecast, owner-draw capacity and lender covenant tracking, with early warning before a test is missed.' },
    { title: 'Operations scorecard', body: 'A quarterly COO scorecard on scheduling, show rates and referrer trends, with bonus design gated on cash, not volume.' },
    { title: 'Transactions', body: 'Acquisition models, partner buy-ins and sell-side readiness, read the way a buyer’s diligence team will.' },
    { title: 'Tax, off the same ledger', body: 'Entity, owner-compensation and multi-entity tax planning included in the engagement.' },
  ],
  rhythmHeading: 'The Monthly Rhythm',
  rhythm: [
    'Books closed by the 7th',
    'CFO report by center, modality and payer, reviewed with you by the 10th',
    'A weekly pulse of the numbers that need a decision',
    'Quarterly: three actions, backed by math, in "If We Were the CEO"',
  ],
  faqs: [
    { q: 'What does a fractional CFO do for an imaging group?', a: 'Reads the business per center, modality, payer and claim; holds the billing company to the bank; forecasts cash and covenants; and prepares the numbers a lender or buyer will test. Part-time, on a flat monthly fee.' },
    { q: 'How is this different from a generalist fractional CFO?', a: 'A generalist reads someone else’s books and a total P&L. We keep the books, join them to scheduling and billing data, and work only with imaging and multi-center healthcare groups, so the analysis reaches the center, the payer and the referrer.' },
    { q: 'What size group is this for?', a: `We take new engagements from ${REVENUE_FLOOR} in revenue, and most of our work is with groups across two or more locations. Below that, a good bookkeeper and an annual tax planner usually serve an owner better than a fractional CFO does.` },
    attestFaq,
    { q: 'Do we need to send patient data?', a: dataSecurity.lead },
  ],
};

// --------------------------------------------- /services/real-time-accounting
export const realTimeCopy = {
  h1: 'Real-Time Accounting for Multi-Center Healthcare Groups',
  lede: 'Real-time accounting means your books are always current, not 30, 60 or 90 days behind. At Benefique, we close books by the 7th of every month, provide decision-ready dashboards, and answer questions within one business day. Know your numbers today, not next quarter.',
  oldWay: ['Books are 2-3 months behind', 'No idea which center is actually profitable', 'Tax time is a scramble', 'Cash flow surprises', 'Decisions based on gut, not data'],
  newWay: ['Books closed by the 7th every month', 'Profit visible by center and payer', 'Tax-ready any day of the year', 'Cash flow forecasting and alerts', 'Decisions backed by current data'],
  included: [
    { icon: '📚', title: 'Full Bookkeeping', desc: 'All transactions categorized, bank accounts reconciled, credit cards matched, every month.' },
    { icon: '💰', title: 'Payroll Coordination', desc: 'Employees and contractors paid on time, filings handled, year-end W-2s and 1099s included.' },
    { icon: '📋', title: 'AP Management', desc: 'Bills tracked, approved and paid. No missed payments, no late fees.' },
    { icon: '📊', title: 'Monthly Close by the 7th', desc: 'Complete financial statements by the 7th business day. Review call by the 10th.' },
    { icon: '📱', title: 'Real-Time Dashboard', desc: 'Cash, revenue, expenses and KPIs, any time, from your phone or computer.' },
    { icon: '🎯', title: 'Tax, Included', desc: 'Business and owner returns, quarterly estimates and year-round planning.' },
  ],
  faqs: [
    { q: 'What is real-time accounting?', a: 'Real-time accounting means your books are updated continuously throughout the month, not just at year-end. You always know your exact financial position (cash, revenue, expenses, profitability) without waiting or asking.' },
    { q: 'How is this different from traditional bookkeeping?', a: 'Traditional bookkeeping often runs 30-90 days behind. Real-time accounting keeps you current. Books are closed by the 7th of each month, with a review call by the 10th, so you make decisions on current data, not history.' },
    { q: 'What technology do you use for real-time accounting?', a: 'Cloud accounting (QuickBooks Online) with bank feeds, automated categorization and custom dashboards. You can see your numbers any time from any device.' },
    { q: 'Is real-time accounting more expensive?', a: 'It is part of the engagement at no extra cost: bookkeeping, payroll coordination, tax and dashboards for one predictable monthly fee.' },
    { q: 'How quickly can you get my books current?', a: 'Most groups are onboarded and current within 30-60 days. We handle the cleanup and catch-up, then keep the books current from there.' },
  ],
};

// ---------------------------------------------------------------- /contact
export const contactCopy = {
  title: 'Apply to Work With Benefique Intelligence | Multi-Center Imaging & Healthcare Groups',
  description: `Apply for accounting, tax and fractional CFO from Benefique Intelligence. For independent, multi-center imaging and healthcare groups doing ${REVENUE_BAND}. Reviewed personally; reply within 24 hours.`,
  h1: 'Apply to Work With Benefique Intelligence',
  intro: `For independent, multi-center imaging and healthcare groups doing ${REVENUE_BAND} in revenue. Every application is reviewed personally. Qualified groups can book a ${CALL_PHRASE} straight after submitting; everyone else hears back by email within 24 hours.`,
  imagingNote: 'Running imaging centers? The radiology intake asks the questions that matter for your centers.',
};

// ------------------------------------------------------------ /testimonials
export const testimonialsCopy = {
  title: 'Client Results & Testimonials | Benefique Intelligence',
  description: 'Radiology outcomes and client testimonials from multi-center imaging and healthcare groups working with Benefique Intelligence.',
  h1: 'Client Results',
  intro: 'Outcomes first, from published case studies with clients unnamed, then what clients say about working with us.',
  healthcareHeading: 'Imaging and Healthcare Groups',
  healthcare: [
    { name: 'Mark', industry: 'Multi-Location Radiology', quote: 'Benefique gives us visibility across all our locations. We finally know which centers are performing and which need attention.' },
    { name: 'Daryl', industry: 'Diagnostic Imaging', quote: 'They showed us the levers we could pull to improve profitability. Not just reports—actionable insights.' },
    { name: 'Humberto', industry: 'Radiology Operations', quote: 'The monthly CFO dashboard changed how we run the business. We make decisions based on data now, not gut feel.' },
    { name: 'Flavio', industry: 'Remote Radiology', quote: 'As a remote practice, having a team that truly understands healthcare billing was crucial. Benefique delivers.' },
    { name: 'Natasha', industry: 'Healthcare Group', quote: "Multiple locations, different specialties, one clear financial picture. That's what Benefique built for us." },
  ],
  legacyHeading: 'From Our Established Book',
  legacyNote: 'Long-standing clients from the South Florida book, which is closed to new generalist engagements.',
  legacy: [
    { name: 'Brandon', industry: 'Veterinary Practice', quote: 'They handle everything—books, taxes, payroll. I can focus on my patients instead of spreadsheets.' },
    { name: 'Eddie', industry: 'Dental Brokerage', quote: 'Complex multi-entity structure, and they keep it all organized. Tax planning alone has saved us significantly.' },
    { name: 'Kobus', industry: 'Marine Services', quote: 'We went from chaos to clarity. Now I know exactly where we stand financially at any moment.' },
  ],
};

// ------------------------------------------------------------------ /apply
export const applyCopy = {
  title: 'Apply | Benefique Intelligence',
  description: 'Two ways in: the radiology intake for multi-center imaging groups, or the general application for other healthcare groups.',
  h1: 'Which Best Describes Your Group?',
  paths: [
    { href: '/services/radiology/intake?ref=apply', title: 'Multi-Center Imaging', body: 'Radiology and diagnostic imaging groups. Asks about your centers, modalities, systems and billing company.' },
    { href: '/contact', title: 'General Healthcare / Other', body: 'Multi-center healthcare groups and other organisations. A shorter application.' },
  ],
};

// ---------------------------------------------- prerender block helpers
export const comparisonTableBlock = () => ({
  h2: comparison.heading,
  p: comparison.intro,
  table: { headers: ['', ...comparison.columns], rows: comparison.rows },
});
export const founderBlocks = () => [
  { h2: `About the Founder: ${founder.name}` },
  { p: `${founder.title}. ${founder.credential}.` },
  ...founder.bio.map((t) => ({ p: t })),
  { links: [{ href: founder.linkedin, text: 'Gerrit Disbergen on LinkedIn' }, { href: founder.x, text: 'Gerrit on X' }] },
];
export const dataSecurityBlocks = () => [{ h2: dataSecurity.heading, p: dataSecurity.lead, ul: dataSecurity.points }];
export const outcomeProofBlocks = () => [
  { h2: outcomeProof.heading, p: outcomeProof.intro, ul: outcomeProof.stats.map((s) => `${s.value}: ${s.label}${s.basis ? ` (${s.basis.toLowerCase()})` : ''}`) },
  { p: outcomeProof.caption },
];
export const scopeCardBlocks = () => [
  { h3: scopeCard.forHeading, ul: scopeCard.forItems },
  { h3: scopeCard.notHeading, ul: scopeCard.notItems },
  { p: scopeCard.feeLine },
];
