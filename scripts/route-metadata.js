// route-metadata.js — SEO metadata for all non-blog routes
// Used by prerender.js to generate per-route HTML files

import {
  radiologyHero,
  radiologyServices,
  radiologyClusters,
  radiologyFaqs,
  radiologyPackPromo,
  radiologyProof,
} from '../src/data/radiology.js';
import {
  packCenterRows,
  packRailRowsWithShare,
  packTotals,
  packHeadline,
  packMoney2,
} from '../src/data/radiology-pack.js';
import { industries } from '../src/data/industries.js';
import { intelligenceMethods, intelligenceIntro } from '../src/data/intelligence.js';
import { locations } from '../src/data/locations.js';
import { LINES, LINE_PATH, LINE_NAME, LINE_POSTS, postsAtStop } from '../src/data/referral-line.js';
import { readFileSync } from 'fs';
import {
  servicesCopy,
  fractionalCfoCopy,
  realTimeCopy,
  contactCopy,
  testimonialsCopy,
  applyCopy,
  comparisonTableBlock,
  founderBlocks,
  dataSecurityBlocks,
  outcomeProofBlocks,
  scopeCardBlocks,
} from '../src/data/site-copy.js';
import { ATTEST_FAQ } from '../src/data/positioning.js';
import {
  AUDIENCE_ONE_LINE,
  AUDIENCE_FAQ_ANSWER,
  whoWeServe,
} from '../src/data/positioning.js';
import {
  packLibrary,
  packFaqs,
  packSchema,
  packProse,
  packFlatten,
} from '../src/data/radiology-pack-content.js';
import {
  homeHero,
  homeH1,
  layerSection,
  differenceSection,
  journeySection,
  decisionSection,
  caseSection,
  foundationSection,
  homeFaqs,
  radiologyOpening,
  intelligencePageCopy,
  aboutIntelligenceSection,
} from '../src/data/connected-intelligence.js';

// Crawlable body for the homepage, from the same copy the React page renders.
const homeBody = [
  { p: homeHero.eyebrow },
  { p: homeHero.subhead },
  ...homeHero.paras.map((t) => ({ p: t })),
  { p: homeHero.audience },
  { links: [{ href: homeHero.primaryCta.href, text: homeHero.primaryCta.label }, { href: homeHero.secondaryCta.href, text: homeHero.secondaryCta.label }] },
  { h2: layerSection.headingLines.join(' ') },
  ...layerSection.intro.map((t) => ({ p: t })),
  { h3: layerSection.sourcesLabel, ul: layerSection.sources },
  { h3: `${layerSection.coreName}: ${layerSection.coreSub}`, ul: layerSection.capabilities },
  { h3: layerSection.outcomesLabel, ul: layerSection.outcomes },
  ...layerSection.closing.map((t) => ({ p: t })),
  { h2: differenceSection.heading },
  ...differenceSection.intro.map((t) => ({ p: t })),
  ...differenceSection.cards.map((c) => ({ h3: c.title, p: `Question answered: ${c.question} ${c.body}` })),
  { p: differenceSection.line },
  { h2: journeySection.heading },
  ...journeySection.intro.map((t) => ({ p: t })),
  { p: journeySection.steps.join(' → ') },
  { ul: journeySection.questions.map((q) => `${q.stage}: ${q.q}`) },
  { p: journeySection.closing, links: [{ href: journeySection.cta.href, text: journeySection.cta.label }] },
  { h2: decisionSection.heading },
  ...decisionSection.steps.map((st, i) => ({ h3: `Step ${i + 1} — ${st.title}`, p: st.body })),
  { p: decisionSection.closing },
  { p: decisionSection.example },
  { p: decisionSection.honesty },
  { h2: caseSection.heading },
  ...caseSection.intro.map((t) => ({ p: t })),
  { p: caseSection.footnote },
  { h2: foundationSection.heading },
  { p: foundationSection.intro },
  ...foundationSection.capabilities.map((c) => ({ h3: c.title, p: c.body })),
  { p: foundationSection.closing },
  ...outcomeProofBlocks(),
  comparisonTableBlock(),
  ...founderBlocks(),
  { h2: 'Frequently Asked Questions' },
  ...[...homeFaqs, ATTEST_FAQ].map((f) => ({ h3: f.q, p: f.a })),
];

// The crawlable body for /radiology, assembled from the SAME arrays the React
// page imports. Editing src/data/radiology.js updates the page and this at once.
// The four answers for one stop, as crawlable text (shared by /radiology and /radiology/line).
const stopAnswers = (stop) => [
  `Owner: ${stop.owner}`,
  `Scored on: ${stop.scored}`,
  `What the score misses: ${stop.misses}`,
  `What we measure: ${stop.measure}`,
];
const LINE_LEDE = 'Scheduling, the front desk, the billing company and the bank each run their own stop, scored on their own number. Every stop can hit its number while the business loses money between them. We tie the operations data to the ledger and follow every patient from the referrer to the bank.';

const radiologyBody = [
  { p: radiologyOpening.subtitle },
  ...radiologyOpening.paras.map((t) => ({ p: t })),
  { p: radiologyOpening.differentiation },
  { links: [{ href: '/intelligence', text: 'How Benefique Intelligence works' }] },
  { h2: radiologyOpening.bridgeHeading },
  ...radiologyOpening.bridge.map((t) => ({ p: t })),
  { h2: "Your volume is up. Your cash isn't." },
  { p: radiologyHero.lede },
  { segs: radiologyHero.intro },
  { h2: `The ${LINE_NAME}: every stop hits its number. The business still loses money.` },
  { p: LINE_LEDE },
  ...LINES.flatMap((line) => [
    { h3: `${line.name}: ${line.route}` },
    ...line.stops.map((stop) => ({
      p: `${stop.code} ${stop.name}`,
      ul: stopAnswers(stop),
    })),
  ]),
  { links: [{ href: LINE_PATH, text: `Read the articles on the ${LINE_NAME}, stop by stop` }] },
  { h2: 'Proof' },
  { ul: radiologyProof.stats.map((stat) => `${stat.value} — ${stat.label}`) },
  ...outcomeProofBlocks(),
  ...dataSecurityBlocks(),
  ...founderBlocks(),
  { p: radiologyProof.caption },
  {
    h2: radiologyPackPromo.heading,
    p: radiologyPackPromo.body,
    links: [{ href: radiologyPackPromo.href, text: radiologyPackPromo.linkText }],
  },
  { h2: 'What We Do for Radiology Groups' },
  { p: 'Six named capabilities delivered inside every engagement. Each one solves a problem generic accounting and billing reports cannot.' },
  ...radiologyServices.map((s) => ({ h3: s.title, p: s.desc })),
  { h2: 'Intelligence Library' },
  ...radiologyClusters.map((c) => ({
    h3: c.title,
    p: c.blurb,
    links: c.posts
      .filter((post) => post.slug)
      .map((post) => ({ href: `/blog/${post.slug}`, text: post.title })),
  })),
  { h2: 'Frequently Asked Questions' },
  { qa: radiologyFaqs.map((f) => ({ q: f.q, a: f.a })) },
];

const SITE = 'https://www.benefique.com';
const DEFAULT_OG_IMAGE = `${SITE}/images/brand/benefique-intelligence-og.png`;

// Crawlable body for /radiology/intelligence-pack. Same computed model the
// React page renders, so the numbers a crawler reads are the numbers a visitor
// sees — including the tables, which are the whole proof.
const money0 = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const num0 = (n) => n.toLocaleString('en-US');
const pct1 = (n) => `${(n * 100).toFixed(1)}%`;

const packBody = [
  { p: packProse.badge },
  { p: packProse.lede },
  { p: packFlatten(packProse.disclaimer) },
  { h2: packProse.bookHeading },
  {
    ul: [
      `${packTotals.centers} centers`,
      `${num0(packTotals.scans)} completed scans a year`,
      `${money0(packTotals.net)} net collected`,
      `${packMoney2(packTotals.netPerScan)} net per completed scan`,
    ],
  },
  { h2: packProse.ex1Heading },
  { p: packProse.ex1Intro },
  {
    table: {
      headers: ['Center', 'Completed scans', 'Net collected', 'Net per scan', 'Government rail share'],
      rows: [
        ...packCenterRows.map((c) => [
          c.name,
          num0(c.scans),
          money0(c.net),
          packMoney2(c.netPerScan),
          pct1(c.govShare),
        ]),
        ['Group', num0(packTotals.scans), money0(packTotals.net), packMoney2(packTotals.netPerScan), '—'],
      ],
    },
  },
  { p: packFlatten(packProse.ex1Callout) },
  { h2: packProse.ex2Heading },
  { p: packProse.ex2Intro },
  {
    table: {
      headers: ['Payer rail', 'Share of scans', 'Net per scan', 'Days to cash'],
      rows: [
        ...packRailRowsWithShare.map((r) => [
          r.label,
          pct1(r.share),
          money0(r.netPerScan),
          num0(r.dsoDays),
        ]),
        ['Blended', '100.0%', packMoney2(packTotals.netPerScan), packTotals.blendedDso.toFixed(1)],
      ],
    },
  },
  { p: packFlatten(packProse.ex2Callout) },
  { h2: packProse.libraryHeading },
  { p: packProse.libraryIntro },
  ...packLibrary.flatMap((stage) => [
    { h3: `${stage.stage} — ${stage.question}` },
    { ul: stage.reports.map((r) => `${r.name}: ${r.desc}`) },
  ]),
  { h2: packProse.faqHeading },
  { qa: packFaqs.map((f) => ({ q: f.q, a: f.a })) },
  { h2: packProse.ctaHeading },
  { p: packProse.ctaBody },
  {
    links: [
      { href: '/services/radiology/intake?ref=pack', text: 'Start the Conversation' },
      { href: '/radiology', text: 'Back to Radiology CFO Intelligence' },
    ],
  },
];

// Crawlable body for each /industries/* page, generated from the same object
// the React IndustryPage renders. Mirrors the page: the direct-answer block,
// the challenges list, the featured tool, and the testimonial.
function industryBody(key) {
  const ind = industries[key];
  if (!ind) return undefined;
  const blocks = [
    {
      p: `Benefique Tax & Accounting specializes in accounting and fractional CFO services for ${ind.industry} businesses in South Florida. We provide real-time financial reporting, monthly closes by the 7th, and industry-specific KPI dashboards to help you grow.`,
    },
  ];
  if (Array.isArray(ind.challenges) && ind.challenges.length) {
    blocks.push({ h2: `What we solve for ${ind.industry}` }, { ul: ind.challenges });
  }
  if (ind.tool) {
    blocks.push({ h2: ind.tool.title }, { p: ind.tool.desc }, { links: [{ href: ind.tool.link, text: ind.tool.cta }] });
  }
  if (ind.testimonial) {
    blocks.push({
      h2: 'What clients say',
      p: `"${ind.testimonial.quote}" — ${ind.testimonial.name}, ${ind.testimonial.business}`,
    });
  }
  return blocks;
}

// Crawlable body for /intelligence, generated from the same `methods` array the
// React page renders as cards.
const ic = intelligencePageCopy;
const intelligenceBody = [
  { p: intelligenceIntro.body },
  { p: ic.lede },
  { h2: `1. ${ic.problem.heading}` },
  ...ic.problem.paras.map((t) => ({ p: t })),
  { h2: `2. ${ic.howHeading}` },
  { h3: layerSection.sourcesLabel, ul: layerSection.sources },
  { h3: `${layerSection.coreName}: ${layerSection.coreSub}`, ul: layerSection.capabilities },
  { h3: layerSection.outcomesLabel, ul: layerSection.outcomes },
  { h2: `3. ${ic.systems.heading}` },
  { p: ic.systems.intro, ul: ic.systems.items },
  { h2: `4. ${ic.toIntelHeading}` },
  ...decisionSection.steps.map((st, i) => ({ h3: `Step ${i + 1} — ${st.title}`, p: st.body })),
  { p: ic.methodsIntro },
  ...intelligenceMethods.map((m) => ({ h3: m.name, p: m.desc })),
  { p: decisionSection.honesty },
  { h2: `5. ${ic.radiology.heading}` },
  ...ic.radiology.paras.map((t) => ({ p: t })),
  { links: ic.radiology.links },
  { h2: `6. ${ic.questionsHeading}`, ul: ic.questions },
  { h2: `7. ${ic.foundation.heading}` },
  ...ic.foundation.paras.map((t) => ({ p: t })),
  { h2: `8. ${ic.action.heading}` },
  ...ic.action.paras.map((t) => ({ p: t })),
  { p: decisionSection.example },
  { h2: `9. ${ic.engagement.heading}` },
  ...ic.engagement.paras.map((t) => ({ p: t })),
  { h2: '10. Frequently Asked Questions' },
  ...homeFaqs.slice(0, 7).map((f) => ({ h3: f.q, p: f.a })),
  { h2: `11. ${ic.ctaHeading}` },
  { p: ic.ctaBody, links: [{ href: '/contact', text: 'Apply to Work With Benefique' }, { href: '/radiology', text: 'Explore Radiology Intelligence' }, { href: '/about', text: 'About Benefique' }] },
];

// The React IndustryPage and LocationPage headline is
// "<name> Accounting & Fractional CFO Services", but prerender.js derives its
// H1 from route.title when no `h1` is set — which produced a DIFFERENT headline
// for crawlers than for visitors on all twelve of these pages. Derive both from
// the same data instead.
const industryH1 = (key) => `${industries[key].industry} Accounting & Fractional CFO Services`;
const locationH1 = (key) => `${locations[key].city} Accounting & Fractional CFO Services`;

// Crawlable body for /radiology/line, generated from the same referral-line.js
// data the React page and the per-article strip use. Titles come from the
// BlogPost.jsx registry so a retitled post updates here too.
const blogRegistrySource = readFileSync(new URL('../src/BlogPost.jsx', import.meta.url), 'utf-8');
function blogTitle(slug) {
  const start = blogRegistrySource.indexOf(`\n  '${slug}': {`);
  if (start === -1) return slug;
  const m = blogRegistrySource.slice(start, start + 2000).match(/title: (['"])((?:\\.|(?!\1).)*)\1/);
  return m ? m[2].replace(/\\(['"])/g, '$1').replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))) : slug;
}
const referralLineBody = [
  { p: 'Every patient an imaging center sees travels one line. A referring provider sends the patient. The patient is scheduled, verified, shows up, is scanned and read. The study becomes a claim, the claim becomes cash, and the cash becomes margin, owner pay and enterprise value.' },
  { p: LINE_LEDE },
  { p: 'Each stop below names who owns it, what they are scored on, what that score misses, and what we measure instead, followed by our articles about that stop.' },
  ...LINES.flatMap((line) => [
    { h2: `${line.name}: ${line.route}` },
    ...line.stops.flatMap((stop) => {
      const slugs = postsAtStop(stop.code);
      const blocks = [{ h3: `${stop.code} ${stop.name}`, ul: stopAnswers(stop) }];
      if (slugs.length) blocks.push({ links: slugs.map((slug) => ({ href: `/blog/${slug}`, text: blogTitle(slug) })) });
      return blocks;
    }),
  ]),
];

// Legacy local-generalist pages (8 city pages + dental, veterinary, marine).
// Kept live for visitors and links, but out of search: noindex meta, an
// X-Robots-Tag header in vercel.json, and no sitemap entry. (Gerrit, 5 Dec 2026)
export const NOINDEX_PATHS = [
  '/davie-accounting',
  '/plantation-accounting',
  '/weston-accounting',
  '/weston-bookkeeping',
  '/miramar-accounting',
  '/fort-lauderdale-accounting',
  '/aventura-accounting',
  '/hollywood-accounting',
  '/industries/dental',
  '/industries/veterinary',
  '/industries/marine-services',
];

const routes = [
  // Core pages
  {
    path: '/',
    title: 'Benefique | Healthcare Financial & Operational Intelligence',
    h1: homeH1,
    description: 'Benefique connects operational, billing and financial data for independent radiology and healthcare groups. Outsourced accounting, tax and fractional CFO expertise.',
    body: homeBody,
    faq: [...homeFaqs, ATTEST_FAQ].map((f) => ({ q: f.q, a: f.a })),
  },
  {
    path: '/services',
    title: servicesCopy.title,
    h1: servicesCopy.h1,
    description: servicesCopy.description,
    body: [
      { p: servicesCopy.intro },
      ...servicesCopy.layers.flatMap((l) => [
        { h2: `${l.label}: ${l.title}`, p: l.tagline },
        { p: l.body, ul: l.items },
        ...(l.link ? [{ links: [{ href: l.link.href, text: l.link.text }] }] : []),
      ]),
      comparisonTableBlock(),
      ...outcomeProofBlocks(),
      { h2: 'Frequently Asked Questions', qa: servicesCopy.faqs },
      { h2: servicesCopy.cta.heading, p: servicesCopy.cta.body, links: [{ href: '/apply', text: 'Apply for a discovery call' }, { href: '/radiology/intelligence-pack', text: 'See a sample Intelligence Pack' }] },
    ],
    faq: servicesCopy.faqs,
  },
  {
    path: '/about',
    title: 'About Benefique Intelligence | From the Tax Return to the Referrer',
    h1: 'We started at the tax return. We ended up at the referrer.',
    description: 'We started at the tax return and walked back up the line: the books, the billing company, profit per scan, and finally scheduling and referrers. Accounting, tax and fractional CFO for multi-center imaging groups.',
    // /about carries the Who We Serve block. It was 40 crawlable words, so the
    // firm's own definition of its client was invisible to search and to agents.
    body: [
      { p: 'Every patient an imaging center sees travels one line, from the referring provider to the bank. Most accounting firms sit at the very end of it and never leave. We started there too, then kept walking back up the line, one stop at a time, until we reached the decisions that make or lose the money.' },
      { h2: 'How we walked the line backwards', links: [{ href: LINE_PATH, text: `The ${LINE_NAME}` }] },
      { h3: '1. Where we started: the tax return (F6)', p: 'Benefique began in 2002 preparing tax returns for South Florida businesses. A return is the last stop on the line. By the time it is filed, every decision that produced the number is a year old.' },
      { h3: '2. Back to the books (F4, F3, F1)', p: "We stopped preparing returns from someone else's books. We keep the books, close them by the 7th and review them by the 10th, and the tax return comes off that same ledger. That is where the gap between profit and cash showed up, and most of it was sitting in collections and the billing company." },
      { h3: '3. Back to the unit (F5, F2, F7, F8)', p: 'A total P&L hides the center, the modality and the payer that lose money. We read each one, then read the same numbers the way a lender and a buyer will.' },
      { h3: '4. Into operations (O5 to O1)', p: "In imaging, most of the money is decided before a claim exists: which patient gets which magnet-hour, whether the patient shows, whether the scan should be taken at that payer's rate, and whether the referrer keeps sending. So we joined the scheduling and billing data to the ledger." },
      { h2: aboutIntelligenceSection.heading },
      ...aboutIntelligenceSection.paras.map((t) => ({ p: t })),
      { h2: 'What we learned in imaging' },
      { p: "Every stop hits its number, and the business still loses money. Scheduling is scored on slots booked, but a 9am slot isn't worth the same as 5pm on a Friday. The front desk is scored on check-ins, but booked isn't scanned. The billing company is paid on what it collects, not on what it leaves behind." },
      { p: "Software doesn't fix a process nobody has mapped. We map how a referral becomes a collection, in the straightest line possible, before anyone buys anything." },
      { h2: "We don't do your tax unless we keep your books." },
      { p: 'One ledger produces the monthly close, the CFO analysis and the tax return. Tax compliance and planning are part of the engagement, not a separate fee. Books closed by the 7th, review call by the 10th, answers within 24 hours, flat fee, never billed by the hour.' },
      { h2: whoWeServe.heading },
      { p: whoWeServe.body },
      ...whoWeServe.columns.map((col) => ({
        h3: col.note ? `${col.title} — ${col.note}` : col.title,
        ul: col.items,
      })),
      { p: whoWeServe.legacy },
    ],
  },
  {
    path: '/blog',
    title: 'The Intelligence Library | Benefique Intelligence',
    description: 'Case studies and frameworks on profit, cash, payers, collections and tax for independent, multi-center imaging and healthcare groups, from Benefique Intelligence.',
  },
  {
    path: '/contact',
    title: contactCopy.title,
    h1: contactCopy.h1,
    description: contactCopy.description,
    body: [
      { p: contactCopy.intro },
      { links: [{ href: '/services/radiology/intake?ref=contact', text: contactCopy.imagingNote }] },
      ...scopeCardBlocks(),
      ...founderBlocks(),
      { segs: [{ t: 'Or email ' }, { t: 'hello@benefique.com', href: 'mailto:hello@benefique.com' }, { t: '.' }] },
    ],
  },
  {
    path: '/apply',
    title: applyCopy.title,
    h1: applyCopy.h1,
    description: applyCopy.description,
    body: [{ links: applyCopy.paths.map((p) => ({ href: p.href, text: `${p.title}: ${p.body}` })) }],
  },
  {
    path: '/careers',
    title: 'Careers — Financial Analyst (AI-Enabled), Remote South Africa | Benefique',
    description: 'We do not hire people to balance books. We hire people who can read them. A remote Financial Analyst role for a South Africa-based accountant who thinks like a CFO and works with AI. Solve the case-study challenge to apply.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: 'Financial Analyst (AI-Enabled)',
      description: 'A remote Financial Analyst role for a South Africa-based accountant who reads financials like a CFO, uses AI to go deeper and faster, and connects operational activity to financial results for US-based business owners. Strong QuickBooks Online and an accounting qualification required. Apply by solving a short case-study challenge from the Benefique blog.',
      datePosted: '2026-06-08',
      employmentType: 'FULL_TIME',
      hiringOrganization: {
        '@type': 'Organization',
        name: 'Benefique Intelligence',
        sameAs: 'https://www.benefique.com',
        logo: `${SITE}/images/brand/benefique-intelligence-logo.png`,
      },
      jobLocationType: 'TELECOMMUTE',
      applicantLocationRequirements: { '@type': 'Country', name: 'South Africa' },
      directApply: true,
    },
  },
  {
    path: '/testimonials',
    title: testimonialsCopy.title,
    h1: testimonialsCopy.h1,
    description: testimonialsCopy.description,
    body: [
      { p: testimonialsCopy.intro },
      ...outcomeProofBlocks(),
      { h2: testimonialsCopy.healthcareHeading },
      ...testimonialsCopy.healthcare.map((t) => ({ p: `\u201c${t.quote}\u201d — ${t.name}, ${t.industry}` })),
      { h2: testimonialsCopy.legacyHeading, p: testimonialsCopy.legacyNote },
      ...testimonialsCopy.legacy.map((t) => ({ p: `\u201c${t.quote}\u201d — ${t.name}, ${t.industry}` })),
    ],
  },

  // Location pages
  {
    path: '/davie-accounting',
    h1: locationH1('davie'),
    title: 'Davie Accounting & CFO Services | Benefique Tax & Accounting',
    description: 'Benefique is headquartered in Davie, FL — providing accounting and fractional CFO services to local healthcare practices and service businesses. Books closed by the 7th.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: 'Benefique Tax & Accounting - Davie',
      description: 'Accounting and fractional CFO services in Davie, FL for healthcare practices and service businesses.',
      url: `${SITE}/davie-accounting`,
      areaServed: { '@type': 'City', name: 'Davie' },
      address: { '@type': 'PostalAddress', addressLocality: 'Davie', addressRegion: 'FL', addressCountry: 'US' },
    },
  },
  {
    path: '/plantation-accounting',
    h1: locationH1('plantation'),
    title: 'Accounting Firm in Plantation, FL — CFO & Tax Planning | Benefique',
    description: 'Accounting firm serving Plantation, FL law firms, medical practices, and professional services companies. Books closed by the 7th, proactive tax planning, fractional CFO — 10 minutes away in Davie.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: 'Benefique Tax & Accounting - Plantation',
      description: 'Accounting, tax planning, and fractional CFO services for Plantation law firms, medical practices, and professional services companies.',
      url: `${SITE}/plantation-accounting`,
      areaServed: { '@type': 'City', name: 'Plantation' },
      address: { '@type': 'PostalAddress', addressLocality: 'Plantation', addressRegion: 'FL', addressCountry: 'US' },
    },
    faq: [
      { q: 'What accounting services does Benefique offer in Plantation?', a: 'Benefique provides full-service accounting, fractional CFO services, bookkeeping, payroll processing, tax planning, and real-time financial reporting for businesses in Plantation and throughout South Florida.' },
      { q: 'How quickly can Benefique close my books each month?', a: 'We close books by the 7th business day of each month, with a review call by the 10th.' },
      { q: 'Does Benefique work with healthcare practices in Plantation?', a: 'Yes — we specialize in healthcare practices including radiology centers, dental practices, veterinary clinics, and medical offices throughout Plantation and Broward County.' },
      { q: 'Does Benefique work with law firms and professional services firms in Plantation?', a: 'Yes — we serve law firms and professional services companies in Plantation, including trust accounting support, partner compensation, and cash flow reporting built for firms that bill by the matter or the hour.' },
      { q: 'How is Benefique different from other accountants in Plantation?', a: 'We provide real-time accounting with 24-hour response times, decision-ready dashboards, and proactive tax planning — a complete accounting department, not just a bookkeeper.' },
    ],
  },
  {
    path: '/weston-accounting',
    h1: locationH1('weston'),
    title: 'Weston Accounting & CFO Services | Benefique Tax & Accounting',
    description: 'Accounting and fractional CFO services for Weston\'s growing healthcare and service business community. Tax planning, real-time reporting, monthly closes.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: 'Benefique Tax & Accounting - Weston',
      description: 'Accounting and fractional CFO services for Weston healthcare and service businesses.',
      url: `${SITE}/weston-accounting`,
      areaServed: { '@type': 'City', name: 'Weston' },
      address: { '@type': 'PostalAddress', addressLocality: 'Weston', addressRegion: 'FL', addressCountry: 'US' },
    },
  },
  {
    path: '/weston-bookkeeping',
    title: 'Bookkeeping Services in Weston, FL | Benefique Tax & Accounting',
    description: 'Professional bookkeeping services for Weston, FL businesses. Real-time books in QuickBooks Online, monthly closes by the 7th, payroll, tax planning. Based 10 minutes away in Davie.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: 'Benefique Tax & Accounting - Weston Bookkeeping',
      description: 'Professional bookkeeping services for Weston, FL businesses. Real-time QuickBooks Online bookkeeping, payroll, and tax planning.',
      url: `${SITE}/weston-bookkeeping`,
      areaServed: { '@type': 'City', name: 'Weston' },
      address: { '@type': 'PostalAddress', addressLocality: 'Davie', addressRegion: 'FL', postalCode: '33324', addressCountry: 'US' },
    },
  },
  {
    path: '/miramar-accounting',
    h1: locationH1('miramar'),
    title: 'Miramar Accounting & CFO Services | Benefique Tax & Accounting',
    description: 'Real-time accounting and tax planning for Miramar businesses — healthcare, marine services, and more. Fractional CFO services with monthly closes by the 7th.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: 'Benefique Tax & Accounting - Miramar',
      description: 'Real-time accounting and tax planning for Miramar businesses.',
      url: `${SITE}/miramar-accounting`,
      areaServed: { '@type': 'City', name: 'Miramar' },
      address: { '@type': 'PostalAddress', addressLocality: 'Miramar', addressRegion: 'FL', addressCountry: 'US' },
    },
  },
  {
    path: '/fort-lauderdale-accounting',
    h1: locationH1('fort-lauderdale'),
    title: 'Fort Lauderdale Accounting & CFO Services | Benefique Tax & Accounting',
    description: 'Fort Lauderdale\'s trusted accounting firm for healthcare practices, marine services, and professional services. Fractional CFO, tax planning, real-time dashboards.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: 'Benefique Tax & Accounting - Fort Lauderdale',
      description: 'Fort Lauderdale accounting for healthcare practices, marine services, and professional services.',
      url: `${SITE}/fort-lauderdale-accounting`,
      areaServed: { '@type': 'City', name: 'Fort Lauderdale' },
      address: { '@type': 'PostalAddress', addressLocality: 'Fort Lauderdale', addressRegion: 'FL', addressCountry: 'US' },
    },
  },
  {
    path: '/aventura-accounting',
    h1: locationH1('aventura'),
    title: 'Aventura Accounting & CFO Services | Benefique Tax & Accounting',
    description: 'Accounting and CFO services for Aventura businesses — medical practices, professional services, and hospitality. Real-time reporting and tax strategy.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: 'Benefique Tax & Accounting - Aventura',
      description: 'Accounting and CFO services for Aventura businesses.',
      url: `${SITE}/aventura-accounting`,
      areaServed: { '@type': 'City', name: 'Aventura' },
      address: { '@type': 'PostalAddress', addressLocality: 'Aventura', addressRegion: 'FL', addressCountry: 'US' },
    },
  },
  {
    path: '/hollywood-accounting',
    h1: locationH1('hollywood'),
    title: 'Dental & Healthcare Accounting in Hollywood, FL | Benefique',
    description: 'Accounting for Hollywood, FL dental and healthcare practices and service businesses. Books closed by the 7th, payer-mix and collections expertise, fractional CFO. Serving the Memorial healthcare corridor.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: 'Benefique Tax & Accounting - Hollywood',
      description: 'Accounting, tax planning, and fractional CFO services for Hollywood, FL dental practices, healthcare practices, and service businesses.',
      url: `${SITE}/hollywood-accounting`,
      areaServed: { '@type': 'City', name: 'Hollywood' },
      address: { '@type': 'PostalAddress', addressLocality: 'Hollywood', addressRegion: 'FL', addressCountry: 'US' },
    },
    faq: [
      { q: 'What accounting services does Benefique offer in Hollywood, FL?', a: 'Benefique provides full-service accounting, fractional CFO services, bookkeeping, payroll processing, tax planning, and real-time financial reporting for businesses in Hollywood and throughout South Florida.' },
      { q: 'How quickly can Benefique close my books each month?', a: 'We close books by the 7th business day of each month, with a review call by the 10th.' },
      { q: 'Does Benefique work with dental practices in Hollywood, FL?', a: 'Yes — dental practices are one of our core healthcare niches. We handle bookkeeping, payroll, associate compensation, and tax planning for dental offices in Hollywood and across Broward County, including multi-location dental groups.' },
      { q: 'Does Benefique work with healthcare practices in Hollywood?', a: 'Yes — we specialize in healthcare practices including radiology centers, dental practices, veterinary clinics, and medical offices throughout Hollywood and Broward County.' },
      { q: 'How is Benefique different from other accountants in Hollywood?', a: 'We provide real-time accounting with 24-hour response times, decision-ready dashboards, and proactive tax planning — a complete accounting department, not just a bookkeeper.' },
    ],
  },

  // Industry pages
  {
    path: '/industries/radiology',
    h1: industryH1('radiology'),
    body: industryBody('radiology'),
    title: 'Radiology & Imaging Center Accounting | Benefique Tax & Accounting',
    description: 'Specialized accounting for radiology and imaging centers. Multi-location consolidation, insurance reimbursement tracking, equipment depreciation, and HIPAA-compliant financial reporting.',
    faq: [
      { q: 'What accounting challenges are unique to radiology practices?', a: 'Radiology practices face complex insurance reimbursement tracking across multiple payers, multi-location financial consolidation, expensive equipment depreciation schedules, and HIPAA-compliant reporting requirements that general accountants often miss.' },
      { q: 'How does Benefique handle multi-location radiology accounting?', a: 'We consolidate financials across all locations while maintaining location-level P&L visibility. You see which centers are profitable, which need attention, and how the group performs overall -- updated in real time, not months later.' },
      { q: 'Do you handle radiologist compensation structures?', a: 'Yes. We set up and manage complex compensation models including RVU-based pay, production bonuses, and partnership distributions, ensuring accurate tracking and tax-efficient structures.' },
    ],
  },
  {
    path: '/industries/dental',
    h1: industryH1('dental'),
    body: industryBody('dental'),
    title: 'Dental Practice Accounting | Benefique Tax & Accounting',
    description: 'Accounting services built for dental practices. Insurance vs. cash pay tracking, multi-provider compensation, practice acquisition accounting, and DSO financial reporting.',
    faq: [
      { q: 'What makes dental practice accounting different from general business accounting?', a: 'Dental practices deal with split insurance/patient-pay revenue, multi-provider compensation models, high-cost equipment financing, practice acquisitions, and DSO reporting requirements that require specialized accounting expertise.' },
      { q: 'Can you handle accounting for dental practice acquisitions?', a: 'Yes. We manage the full financial side of practice acquisitions including valuation support, entity structuring, purchase price allocation, and post-acquisition financial integration.' },
      { q: 'Do you work with dental service organizations (DSOs)?', a: 'Yes. We provide financial reporting that meets DSO requirements including standardized P&L formats, KPI dashboards, and consolidated multi-location reporting.' },
    ],
  },
  {
    path: '/industries/veterinary',
    h1: industryH1('veterinary'),
    body: industryBody('veterinary'),
    title: 'Veterinary Practice Accounting | Benefique Tax & Accounting',
    description: 'Accounting and CFO services for veterinary practices. Pharmaceutical inventory management, multi-location accounting, equipment depreciation, and real-time financial dashboards.',
    faq: [
      { q: 'What accounting challenges do veterinary practices face?', a: 'Vet practices deal with pharmaceutical and supply inventory management, multi-location or mobile practice accounting, high equipment and facility costs, complex staff scheduling and payroll, and client payment plan tracking.' },
      { q: 'How do you handle veterinary inventory accounting?', a: 'We set up systems to track pharmaceutical and supply costs at the product level, monitor margins, flag reorder points, and ensure accurate COGS reporting -- giving you visibility into one of your biggest expense categories.' },
    ],
  },
  {
    path: '/industries/marine-services',
    h1: industryH1('marine-services'),
    body: industryBody('marine-services'),
    title: 'Marine Services Accounting | Benefique Tax & Accounting',
    description: 'Accounting for marine service businesses. Project-based revenue recognition, seasonal cash flow management, equipment and dock costs, subcontractor management, and parts inventory.',
    faq: [
      { q: 'How do you handle project-based accounting for marine services?', a: 'We set up job costing systems that track revenue and expenses per project, giving you profitability visibility at the job level. You know which projects make money and which don\'t before they\'re finished.' },
      { q: 'How do you manage seasonal cash flow for marine businesses?', a: 'We build cash flow forecasts that account for seasonal patterns, helping you plan for slow periods during peak season. This includes line of credit management, expense timing, and reserve targets.' },
    ],
  },

  // Tool pages
  {
    path: '/tools/concierge-simulator',
    title: 'Concierge Medicine Financial Simulator | Benefique Intelligence',
    description: 'Interactive financial model for concierge medical practices. See how your P&L and cash flow change as you grow your patient panel. Adjust membership fees, costs, and physician salary.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Concierge Medicine Financial Simulator',
      description: 'Interactive P&L and cash flow model for concierge medical practices',
      url: `${SITE}/tools/concierge-simulator`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@type': 'Organization', name: 'Benefique Intelligence', url: SITE },
    },
  },

  {
    path: '/tools/radiology-profit-simulator',
    title: 'Radiology Profit Simulator | Benefique Intelligence',
    description: 'Interactive contribution-margin and cash-timing simulator for outpatient imaging centers. Move volume, price, cost per scan and DSO to see why cutting "below-cost" scans can halve your profit, and whether that profit turns into cash.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Radiology Profit Simulator',
      description: 'Interactive contribution-margin, cost-per-scan and DSO cash-timing simulator for outpatient imaging centers',
      url: `${SITE}/tools/radiology-profit-simulator`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@type': 'Organization', name: 'Benefique Intelligence', url: SITE },
    },
  },

  {
    path: '/tools/business-simulator',
    title: 'Business Simulator | Benefique Intelligence(TM)',
    description: 'Interactive activity-based business simulator. Decompose your business into assembly line stages, change any input, and watch P&L and cash flow recompute. See break-even in activity units, payer profitability, and scenario comparisons.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Benefique Intelligence Business Simulator',
      description: 'Activity-based business simulator: decompose any business into stages, change inputs, see P&L and cash flow cascade in real time',
      url: `${SITE}/tools/business-simulator`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@type': 'Organization', name: 'Benefique Intelligence', url: SITE },
    },
  },

  // Service pages
  {
    path: '/services/real-time-accounting',
    title: 'Real-Time Accounting for Multi-Center Healthcare Groups | Benefique',
    h1: realTimeCopy.h1,
    description: 'Books closed by the 7th, decision-ready dashboards and answers within one business day, for multi-center imaging and healthcare groups.',
    body: [
      { p: realTimeCopy.lede },
      { h2: 'The Old Way', ul: realTimeCopy.oldWay },
      { h2: 'The Benefique Way', ul: realTimeCopy.newWay },
      { h2: "What's Included" },
      ...realTimeCopy.included.map((i) => ({ h3: i.title, p: i.desc })),
      { h2: 'Frequently Asked Questions', qa: realTimeCopy.faqs },
      { links: [{ href: '/apply', text: 'Apply for a discovery call' }, { href: '/services', text: 'All services' }] },
    ],
    faq: realTimeCopy.faqs,
  },
  {
    path: '/services/fractional-cfo',
    title: fractionalCfoCopy.title,
    h1: fractionalCfoCopy.h1,
    description: fractionalCfoCopy.description,
    body: [
      { p: fractionalCfoCopy.intro },
      { h2: fractionalCfoCopy.problemsHeading, ul: fractionalCfoCopy.problems },
      { h2: fractionalCfoCopy.scopeHeading },
      ...fractionalCfoCopy.scope.map((x) => ({ h3: x.title, p: x.body })),
      { h2: fractionalCfoCopy.rhythmHeading, ul: fractionalCfoCopy.rhythm },
      { links: [{ href: '/services#compare', text: 'How this compares with a generalist CFO, a dashboard or the three-vendor setup' }] },
      ...outcomeProofBlocks(),
      ...founderBlocks(),
      { h2: 'Frequently Asked Questions', qa: fractionalCfoCopy.faqs },
      { links: [{ href: '/services/radiology/intake?ref=fractional-cfo', text: 'Start the imaging intake' }, { href: '/apply', text: 'Apply for a discovery call' }] },
    ],
    faq: fractionalCfoCopy.faqs,
  },
  {
    path: '/radiology',
    title: 'Radiology Financial Intelligence & Fractional CFO | Benefique',
    body: radiologyBody,
    h1: radiologyOpening.h1,
    description: 'Financial and operational intelligence for independent imaging groups. Analyze profitability, payer economics, collections and cash flow from referral to payment.',
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${SITE}/radiology`,
          url: `${SITE}/radiology`,
          name: 'Radiology CFO Intelligence — Case Studies & Frameworks',
          description: 'Financial intelligence case studies for multi-center radiology and imaging groups: PET tracer economics, revenue cycle and DSO, payer mix, per-claim profitability, multi-site scaling, and M&A / exit readiness.',
          about: ['Radiology', 'Diagnostic imaging center', 'Fractional CFO', 'Medical revenue cycle', 'PET imaging'],
          isPartOf: { '@type': 'WebSite', name: 'Benefique Intelligence', url: SITE },
          publisher: { '@type': 'Organization', name: 'Benefique Intelligence', url: SITE },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
            { '@type': 'ListItem', position: 2, name: 'Healthcare', item: `${SITE}/knowledge` },
            { '@type': 'ListItem', position: 3, name: 'Radiology', item: `${SITE}/radiology` },
          ],
        },
        {
          '@type': 'ItemList',
          name: 'Radiology case-study library',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Net Collection Rate for Imaging Centers: Formula & 2026 Benchmarks', url: `${SITE}/blog/net-collection-rate-imaging-centers` },
            { '@type': 'ListItem', position: 2, name: 'Multi-Center Imaging Owner Income: 2026 SE Florida Model Ranges', url: `${SITE}/blog/multi-center-imaging-owner-income-2026-sefl` },
            { '@type': 'ListItem', position: 3, name: 'MRI vs Ultrasound vs CT vs PET: Profit Margins', url: `${SITE}/blog/per-modality-profitability-imaging-center` },
            { '@type': 'ListItem', position: 4, name: 'DSO Targets for Imaging Centers by Payer Class: 2026 SE Florida', url: `${SITE}/blog/dso-benchmarks-imaging-centers-2026-sefl` },
            { '@type': 'ListItem', position: 5, name: 'LOP Economics in Texas: Why Imaging A/R Works Differently Than Florida', url: `${SITE}/blog/texas-lop-imaging-accounts-receivable` },
            { '@type': 'ListItem', position: 6, name: 'The Imaging RCM Glossary: 16 Terms That Decide Whether Your Center Gets Paid', url: `${SITE}/blog/imaging-rcm-glossary` },
            { '@type': 'ListItem', position: 7, name: '7 Payers, 41 Procedures, $80,593 Lost', url: `${SITE}/blog/toxic-payers-losing-money-medical-practice` },
            { '@type': 'ListItem', position: 8, name: 'How to Acquire a Second Imaging Center: The Financial Roadmap', url: `${SITE}/blog/how-to-acquire-second-imaging-center` },
          ],
        },
      ],
    },
    faq: radiologyFaqs.map((f) => ({ q: f.q, a: f.a })),
  },
  {
    path: '/radiology/intelligence-pack',
    title: 'Radiology Intelligence Pack: A Worked Engagement | Benefique',
    h1: packHeadline,
    description:
      'A worked example, on synthetic data, of the reporting a multi-center imaging group gets: net revenue per scan, days to cash by payer, the full report library.',
    body: packBody,
    // packSchema already contains the FAQPage node for these questions.
    // Setting `faq` here as well would emit a second, duplicate FAQPage.
    schema: packSchema,
  },
  {
    path: LINE_PATH,
    title: `The ${LINE_NAME} | Imaging Center Data Analytics | Benefique`,
    h1: `The ${LINE_NAME}`,
    description: 'Every imaging patient travels one line, from referrer to cash to enterprise value. Who owns each stop, what they are scored on, what that score misses, and what we measure instead.',
    body: referralLineBody,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${SITE}${LINE_PATH}`,
          url: `${SITE}${LINE_PATH}`,
          name: `The ${LINE_NAME}`,
          description: 'Radiology articles mapped to the stop they address on the imaging center operations line and financial line.',
          about: ['Imaging center data analytics', 'Radiology revenue cycle', 'Diagnostic imaging center operations'],
          isPartOf: { '@type': 'WebSite', name: 'Benefique Intelligence', url: SITE },
          publisher: { '@type': 'Organization', name: 'Benefique Intelligence', url: SITE },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
            { '@type': 'ListItem', position: 2, name: 'Radiology', item: `${SITE}/radiology` },
            { '@type': 'ListItem', position: 3, name: `The ${LINE_NAME}`, item: `${SITE}${LINE_PATH}` },
          ],
        },
        {
          '@type': 'ItemList',
          name: `Radiology articles on the ${LINE_NAME}`,
          itemListElement: Object.keys(LINE_POSTS).map((slug, i) => ({
            '@type': 'ListItem', position: i + 1, name: blogTitle(slug), url: `${SITE}/blog/${slug}`,
          })),
        },
      ],
    },
  },
  {
    path: '/intelligence',
    body: intelligenceBody,
    title: ic.title,
    h1: ic.h1,
    description: ic.description,
    faq: [...homeFaqs.slice(0, 7), { q: 'Who is Benefique Intelligence for?', a: AUDIENCE_FAQ_ANSWER }],
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${SITE}/intelligence`,
          url: `${SITE}/intelligence`,
          name: ic.h1,
          description: ic.description,
          isPartOf: { '@type': 'WebSite', name: 'Benefique Intelligence', url: SITE },
          about: { '@type': 'Thing', name: 'Benefique Intelligence' },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
            { '@type': 'ListItem', position: 2, name: 'Benefique Intelligence', item: `${SITE}/intelligence` },
          ],
        },
        {
          '@type': 'Service',
          '@id': `${SITE}/intelligence#service`,
          name: 'Benefique Intelligence',
          serviceType: 'Financial and operational intelligence within an accounting, tax and fractional CFO engagement',
          description: ic.lede,
          provider: { '@type': 'Organization', name: 'Benefique Intelligence', url: SITE },
          audience: { '@type': 'BusinessAudience', name: 'Independent, multi-center imaging and healthcare groups' },
        },
        {
          '@type': 'DefinedTermSet',
          '@id': `${SITE}/intelligence#methodology`,
          name: 'Benefique Intelligence Methodology',
          description: 'The named financial frameworks that make up Benefique Intelligence.',
          hasDefinedTerm: [
            { '@type': 'DefinedTerm', name: 'The Benefique Matrix', description: 'A one-page strategic classification placing a business into Compounder, Cash Cow, Growth Gamble, or Fix-or-Exit on cash-machine quality and value-build quality, from a six-pillar scorecard.', inDefinedTermSet: `${SITE}/intelligence#methodology` },
            { '@type': 'DefinedTerm', name: 'Three Views', description: 'Reading the same financial data three ways — the Operator view, the Banker view, and the Buyer view.', inDefinedTermSet: `${SITE}/intelligence#methodology` },
            { '@type': 'DefinedTerm', name: 'Two Business Unit Framework', description: 'Separating one P&L line into the structurally different profit engines hidden inside it.', inDefinedTermSet: `${SITE}/intelligence#methodology` },
            { '@type': 'DefinedTerm', name: 'Activity-Based Decomposition', description: 'Decomposing a business into assembly-line stages with a triple break-even — operating, P&L, and cash.', inDefinedTermSet: `${SITE}/intelligence#methodology` },
            { '@type': 'DefinedTerm', name: 'Per-Unit Economics', description: 'The dollars-per-unit to gross-profit-per-unit to NOI-per-unit stack, computed per location and per line.', inDefinedTermSet: `${SITE}/intelligence#methodology` },
            { '@type': 'DefinedTerm', name: 'Cash Flow Waterfall', description: 'A severity-ranked waterfall from net income to ending cash that names every trapped dollar.', inDefinedTermSet: `${SITE}/intelligence#methodology` },
            { '@type': 'DefinedTerm', name: 'Cash Conversion Cycle at Target ARR', description: 'DSO, DPO, and DIO modeled forward to a target revenue to size the working-capital need of growth.', inDefinedTermSet: `${SITE}/intelligence#methodology` },
            { '@type': 'DefinedTerm', name: 'Toxic-Combination Detection', description: 'Payer and product grading A–F that flags the specific mixes guaranteed to lose money on identical work.', inDefinedTermSet: `${SITE}/intelligence#methodology` },
          ],
        },
      ],
    },
    faq: [
      { q: 'What is Benefique Intelligence?', a: 'Benefique Intelligence is the accounting and fractional CFO firm for multi-center imaging groups, and the name of the method we use. We keep the books ourselves and tie them to your operational data, then read them through a named set of frameworks — the Benefique Matrix, Three Views, the Two Business Unit Framework, Activity-Based Decomposition, Per-Unit Economics, the Cash Flow Waterfall, and the Cash Conversion Cycle at target ARR — to answer the cash, profit and exit questions a CFO would.' },
      { q: 'How is this different from regular accounting or bookkeeping?', a: 'A bookkeeper records what happened. A CPA files the return. We do both, from one ledger, and then read that ledger forward, per unit and per engine, to tell you which dollar is leaking, which payer or product loses money, how much working capital growth will need, and what the business is worth at exit.' },
      { q: 'Do you replace our accountant or our software?', a: 'We replace the bookkeeping, not your software. We keep the books in your QuickBooks and close them by the 7th, because the analysis is only as good as the ledger under it. Your billing company and your RIS stay; we read their data and measure it against the ledger. Tax is part of the engagement, and we only do it when we keep the books.' },
      { q: 'Which frameworks make up Benefique Intelligence?', a: 'Eight named methods: the Benefique Matrix, Three Views, the Two Business Unit Framework, Activity-Based Decomposition, Per-Unit Economics, the Cash Flow Waterfall, the Cash Conversion Cycle at target ARR, and Toxic-Combination Detection.' },
      { q: 'Who is Benefique Intelligence for?', a: AUDIENCE_FAQ_ANSWER },
    ],
  },
  {
    path: '/knowledge',
    title: 'Knowledge Map | Healthcare & Services Financial Intelligence | Benefique',
    h1: 'The Benefique Knowledge Map',
    description: 'Find Benefique financial case studies by your situation. Two branches: Healthcare (radiology, veterinary, concierge, dental) and Services (fractional CFO, tax, bookkeeping, M&A, R&D, and the industries we serve).',
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${SITE}/knowledge`,
          url: `${SITE}/knowledge`,
          name: 'Benefique Knowledge Map',
          description: 'A two-branch map of Benefique financial intelligence: Healthcare (radiology, veterinary, concierge, dental) and Services (fractional CFO, tax, bookkeeping, M&A, R&D, and the industries we serve).',
          isPartOf: { '@type': 'WebSite', name: 'Benefique Intelligence', url: SITE },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
            { '@type': 'ListItem', position: 2, name: 'Knowledge Map', item: `${SITE}/knowledge` },
          ],
        },
      ],
    },
    faq: [
      { q: 'How do I find a case study for my type of business?', a: 'Start on the Knowledge Map. The left branch is by industry (Healthcare -- with a dedicated Radiology silo, plus veterinary, concierge, and dental). The right branch is by service (fractional CFO, real-time accounting, tax and entity strategy, M&A and exit readiness, R&D credits) and the other industries we serve, including legal and marine. Every node links to a real case study or framework.' },
      { q: 'Where are the radiology case studies?', a: 'The Radiology silo at /radiology organizes every imaging case study into five areas: multi-site and scaling, PET tracer economics, revenue cycle (A/R and DSO), payer mix (commercial / PI / self-pay), and M&A and exit / quality-of-earnings readiness.' },
    ],
  },
];

export { routes, SITE, DEFAULT_OG_IMAGE };
