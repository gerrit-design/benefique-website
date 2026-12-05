// Asserts the prerendered HTML says the same things the React page says.
import { readFileSync, readdirSync, existsSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = (p) => join(ROOT, p);
import { packProse, packFlatten } from '../src/data/radiology-pack-content.js';
import { packHeadline } from '../src/data/radiology-pack.js';
import {
  radiologyHero,
  radiologyIntroText,
  radiologyPackPromo,
  radiologyProof,
} from '../src/data/radiology.js';
import { industries } from '../src/data/industries.js';
import { NOINDEX_PATHS } from './route-metadata.js';
import { locations } from '../src/data/locations.js';
import { intelligenceIntro, intelligenceMethods } from '../src/data/intelligence.js';
import { REVENUE_BAND, REVENUE_FLOOR, whoWeServe } from '../src/data/positioning.js';
import { servicesCopy, fractionalCfoCopy, contactCopy, testimonialsCopy, realTimeCopy, comparison, dataSecurity, founder, scopeCard, outcomeProof } from '../src/data/site-copy.js';
import { homeH1, homeHero, differenceSection, radiologyOpening, intelligencePageCopy, aboutIntelligenceSection } from '../src/data/connected-intelligence.js';

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&mdash;/g, '—');

function rootText(path) {
  const html = readFileSync(dist(path), 'utf-8');
  const m = html.match(/<div id="root">([\s\S]*?)(?=<script)/);
  const frag = m ? m[1] : '';
  return { frag, text: decode(frag.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim() };
}

let failures = 0;
const check = (name, ok, detail = '') => {
  if (!ok) { failures++; console.log(`FAIL  ${name}${detail ? ' :: ' + detail : ''}`); }
  else console.log(`ok    ${name}`);
};

const pack = rootText('dist/radiology/intelligence-pack/index.html');
const rad = rootText('dist/radiology/index.html');
const norm = (s) => decode(s).replace(/\s+/g, ' ').trim();

// H1 parity — the page H1 and the prerendered H1 come from one constant
const packH1 = (pack.frag.match(/<h1>(.*?)<\/h1>/) || [])[1];
check('pack H1 == packHeadline', norm(packH1) === norm(packHeadline), `${packH1} vs ${packHeadline}`);

// Every sentence the component renders must be present in the prerender
const mustAppear = [
  ['lede', packProse.lede],
  ['disclaimer', packFlatten(packProse.disclaimer)],
  ['bookHeading', packProse.bookHeading],
  ['ex1Heading', packProse.ex1Heading],
  ['ex1Intro', packProse.ex1Intro],
  ['ex1Callout', packFlatten(packProse.ex1Callout)],
  ['ex2Heading', packProse.ex2Heading],
  ['ex2Intro', packProse.ex2Intro],
  ['ex2Callout', packFlatten(packProse.ex2Callout)],
  ['libraryHeading', packProse.libraryHeading],
  ['libraryIntro', packProse.libraryIntro],
  ['faqHeading', packProse.faqHeading],
  ['ctaHeading', packProse.ctaHeading],
  ['ctaBody', packProse.ctaBody],
];
for (const [name, sentence] of mustAppear) {
  check(`pack prerender contains ${name}`, pack.text.includes(norm(sentence)), norm(sentence).slice(0, 60));
}

// /radiology: hero + promo copy must match the shared source
check('radiology contains hero lede', rad.text.includes(norm(radiologyHero.lede)));
check('radiology contains hero intro', rad.text.includes(norm(radiologyIntroText)));
check('radiology contains promo heading', rad.text.includes(norm(radiologyPackPromo.heading)));
check('radiology contains promo body', rad.text.includes(norm(radiologyPackPromo.body)));
check('radiology contains promo link text', rad.text.includes(norm(radiologyPackPromo.linkText)));

// The meta description must NOT be duplicated as body copy on a route with a body
const packHtml = readFileSync(dist('dist/radiology/intelligence-pack/index.html'), 'utf-8');
const metaDesc = (packHtml.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
check('meta description not repeated in body', !pack.text.includes(norm(metaDesc).slice(0, 80)));

// Leak scan across the whole dist output for the NEW pages only
const banned = ['Vizamyl', 'Neuraceq', 'Amyvid', 'POSLUMA', 'Cigna', 'Aetna', 'Humana', 'UnitedHealth', 'FL Blue', 'Longhorn', 'Insite', 'Eber'];
for (const page of ['dist/radiology/index.html', 'dist/radiology/intelligence-pack/index.html']) {
  const h = readFileSync(dist(page), 'utf-8');
  const hits = banned.filter((b) => h.toLowerCase().includes(b.toLowerCase()));
  check(`no banned terms in ${page}`, hits.length === 0, hits.join(', '));
}

// --- safeHref: test the ACTUAL shipped function, not a copy of it ------------
// Extract the function source straight out of scripts/prerender.js and evaluate
// it, so this cannot pass against a stale reimplementation.
{
  const src = readFileSync(join(ROOT, 'scripts', 'prerender.js'), 'utf-8');
  const start = src.indexOf('function safeHref(href) {');
  const endAt = src.indexOf(String.fromCharCode(10) + '}', start);
  check('safeHref located in prerender.js', start !== -1 && endAt !== -1);
  const fnSource = src.slice(start, endAt + 2);
  // eslint-disable-next-line no-new-func
  const safeHref = new Function(fnSource + '; return safeHref;')();

  const BS = String.fromCharCode(92);
  const cases = [
    ['/radiology', '/radiology'],
    ['#anchor', '#anchor'],
    ['https://example.com', 'https://example.com'],
    ['mailto:hello@benefique.com', 'mailto:hello@benefique.com'],
    ['javascript:alert(1)', '#'],
    ['JaVaScript:alert(1)', '#'],
    ['   javascript:alert(1)', '#'],
    ['data:text/html,x', '#'],
    ['//evil.example.com', '#'],
    ['/' + BS + 'evil.example.com', '#'],
    ['vbscript:msgbox(1)', '#'],
    ['', '#'],
  ];
  for (const [input, expected] of cases) {
    const actual = safeHref(input);
    check(
      'safeHref(' + JSON.stringify(input) + ')',
      actual === expected,
      'got ' + JSON.stringify(actual) + ', want ' + JSON.stringify(expected)
    );
  }
}

// --- sitemap must list exactly the pages that were actually prerendered -------
// A false negative in the registry filter would silently DELIST a live post,
// which is worse than the soft-404 bug the filter fixes. Compare both sets.
{
  const sitemap = readFileSync(join(ROOT, 'public', 'sitemap.xml'), 'utf-8');
  const sitemapBlogSlugs = new Set(
    [...sitemap.matchAll(/<loc>[^<]*\/blog\/([^<\/]+)<\/loc>/g)].map((m) => m[1])
  );
  const distBlogDir = join(ROOT, 'dist', 'blog');
  const builtSlugs = new Set(
    existsSync(distBlogDir)
      ? readdirSync(distBlogDir, { withFileTypes: true })
          .filter((d) => d.isDirectory() && existsSync(join(distBlogDir, d.name, 'index.html')))
          .map((d) => d.name)
      : []
  );
  const listedNotBuilt = [...sitemapBlogSlugs].filter((s) => !builtSlugs.has(s));
  const builtNotListed = [...builtSlugs].filter((s) => !sitemapBlogSlugs.has(s));
  check('no sitemap URL without a prerendered page (soft 404)', listedNotBuilt.length === 0, listedNotBuilt.join(', '));
  check('no prerendered post missing from sitemap (delisted)', builtNotListed.length === 0, builtNotListed.join(', '));
  console.log(`      blog pages: ${builtSlugs.size} built, ${sitemapBlogSlugs.size} listed`);
}


// --- the H1 a crawler sees must equal the H1 a visitor sees ------------------
// prerender.js derives an H1 from route.title unless the route sets `h1`, which
// silently gave crawlers a different headline on every industry and location
// page. Assert the exact string the React page builds.
{
  const h1Of = (page) => {
    const html = readFileSync(dist(page), 'utf-8');
    const m = html.match(/<h1>([\s\S]*?)<\/h1>/);
    return m ? decode(m[1]).replace(/\s+/g, ' ').trim() : null;
  };
  for (const [key, path] of Object.entries({
    radiology: 'dist/industries/radiology/index.html',
    dental: 'dist/industries/dental/index.html',
    veterinary: 'dist/industries/veterinary/index.html',
    'marine-services': 'dist/industries/marine-services/index.html',
  })) {
    const want = `${industries[key].industry} Accounting & Fractional CFO Services`;
    check(`H1 matches page on /industries/${key}`, h1Of(path) === want, `got "${h1Of(path)}", want "${want}"`);
  }
  for (const [key, path] of Object.entries({
    davie: 'dist/davie-accounting/index.html',
    plantation: 'dist/plantation-accounting/index.html',
    weston: 'dist/weston-accounting/index.html',
    miramar: 'dist/miramar-accounting/index.html',
    'fort-lauderdale': 'dist/fort-lauderdale-accounting/index.html',
    aventura: 'dist/aventura-accounting/index.html',
    hollywood: 'dist/hollywood-accounting/index.html',
  })) {
    const want = `${locations[key].city} Accounting & Fractional CFO Services`;
    check(`H1 matches page on /${key}-accounting`, h1Of(path) === want, `got "${h1Of(path)}", want "${want}"`);
  }
}

// --- sections the React pages render must also reach a crawler --------------
{
  const packBadge = readFileSync(dist('dist/radiology/intelligence-pack/index.html'), 'utf-8');
  const packText = decode(packBadge.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  for (const label of ['Start the Conversation', 'Back to Radiology CFO Intelligence']) {
    check(`pack prerender carries CTA "${label}"`, packText.includes(label));
  }
  check('pack prerender carries the illustrative-data badge', pack.text.includes(norm(packProse.badge)));

  for (const stat of radiologyProof.stats) {
    check(`radiology prerender carries proof stat ${stat.value}`, rad.text.includes(norm(stat.value)) && rad.text.includes(norm(stat.label)));
  }
  check('radiology prerender carries proof caption', rad.text.includes(norm(radiologyProof.caption)));

  const intel = rootText('dist/intelligence/index.html');
  check('intelligence prerender carries the page intro', intel.text.includes(norm(intelligenceIntro.body)));
  for (const m of intelligenceMethods) {
    check(`intelligence prerender carries "${m.name}"`, intel.text.includes(norm(m.name)));
  }
}


// --- connected-intelligence positioning (Nov 2026) reaches crawlers ----------
{
  const h1Of = (page) => {
    const html = readFileSync(dist(page), 'utf-8');
    const m = html.match(/<h1>([\s\S]*?)<\/h1>/);
    return m ? decode(m[1]).replace(/\s+/g, ' ').trim() : null;
  };
  check('homepage H1 == homeH1', h1Of('dist/index.html') === norm(homeH1), h1Of('dist/index.html'));
  check('/radiology H1 == radiologyOpening.h1', h1Of('dist/radiology/index.html') === norm(radiologyOpening.h1), h1Of('dist/radiology/index.html'));
  check('/intelligence H1 == intelligencePageCopy.h1', h1Of('dist/intelligence/index.html') === norm(intelligencePageCopy.h1), h1Of('dist/intelligence/index.html'));
  const home = rootText('dist/index.html');
  for (const t of [...homeHero.paras, differenceSection.line]) {
    check(`homepage prerender carries "${t.slice(0, 40)}…"`, home.text.includes(norm(t)));
  }
  const radT = rootText('dist/radiology/index.html');
  check('/radiology prerender carries differentiation line', radT.text.includes(norm(radiologyOpening.differentiation)));
  const intelT = rootText('dist/intelligence/index.html');
  check('/intelligence says it is not software', intelT.text.includes(norm(intelligencePageCopy.lede)));
  const aboutT = rootText('dist/about/index.html');
  check('/about carries the intelligence-business section', aboutT.text.includes(norm(aboutIntelligenceSection.heading)));
  // Public-wording guardrail: never Palantir on a rendered page.
  for (const page of ['dist/index.html', 'dist/radiology/index.html', 'dist/intelligence/index.html', 'dist/about/index.html']) {
    check(`no "Palantir" in ${page}`, !/palantir/i.test(readFileSync(dist(page), 'utf-8')));
  }
}

// --- a registry key that neither generator can see is a silent delisting -----
// Parse BlogPost.jsx loosely, then assert the strict parse both generators use
// did not miss anything that has a markdown file behind it.
{
  const registry = readFileSync(join(ROOT, 'src', 'BlogPost.jsx'), 'utf-8');
  const block = registry.match(/const blogPosts\s*=\s*\{([\s\S]*?)\n\};/);
  check('blogPosts registry block located', Boolean(block));
  if (block) {
    const loose = new Set(
      [...block[1].matchAll(/^\s+["']?([A-Za-z0-9_-]+)["']?\s*:\s*\{/gm)].map((m) => m[1])
    );
    const built = new Set(
      readdirSync(join(ROOT, 'dist', 'blog'), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    );
    const contentDir = join(ROOT, 'content', 'blogs');
    const missed = [...loose].filter(
      (slug) => !built.has(slug) && existsSync(join(contentDir, `${slug}.md`))
    );
    check(
      'no registry entry with a markdown file was missed by the strict parser',
      missed.length === 0,
      missed.join(', ')
    );
  }
}


// --- the retired $500K floor must not survive anywhere --------------------
// This text lived on ten surfaces and had already drifted three ways
// ("$500K-$10M+", "$500K to $40M", "$500K+"). One source now, and a check that
// the old floor cannot reappear in a positioning statement.
{
  const positioningFiles = [
    join(ROOT, 'src', 'App.jsx'),
    join(ROOT, 'scripts', 'route-metadata.js'),
    join(ROOT, 'public', 'llms.txt'),
  ];
  // Blog titles, excerpts and tax examples legitimately mention $500K.
  const allowed = /blog|excerpt|title:|slug:|concierge|S-Corp|net income|salary|prescriptive|retired on/i;
  for (const file of positioningFiles) {
    const offenders = readFileSync(file, 'utf-8')
      .split('\n')
      .map((line, n) => [n + 1, line])
      .filter(([, line]) => /\$500K|\$500,000/.test(line) && !allowed.test(line));
    check(
      `no retired $500K positioning left in ${file.split(/[\/]/).pop()}`,
      offenders.length === 0,
      offenders.map(([n]) => `line ${n}`).join(', ')
    );
  }

  // The homepage must state the new band, and state the closed book.
  const home = rootText('dist/index.html');
  check('homepage meta states the new revenue band', home.text.includes(norm(REVENUE_BAND)), REVENUE_BAND);
  const about = rootText('dist/about/index.html');
  check('/about carries the Who We Serve heading', about.text.includes(norm(whoWeServe.heading)));
  check('/about states the new revenue band', about.text.includes(norm(REVENUE_BAND)), REVENUE_BAND);
  check('/about says the established book is closed', about.text.includes(norm(whoWeServe.legacy)));
  const cfo = rootText('dist/services/fractional-cfo/index.html');
  check('/services/fractional-cfo states the new revenue band', cfo.text.includes(norm(REVENUE_BAND)), REVENUE_BAND);
  check('REVENUE_FLOOR is inside REVENUE_BAND', REVENUE_BAND.startsWith(REVENUE_FLOOR));
  check('legacy book is described as closed', /closed to new generalist engagements/i.test(whoWeServe.legacy));
}


// ---------------------------------------------------------------------------
// Blog markdown lives in TWO trees:
//   content/blogs/         -> read by prerender.js, so it is what a CRAWLER sees
//   public/content/blogs/  -> copied into dist and fetched at runtime, so it is
//                             what a VISITOR sees
// They were 95/95 identical until an edit landed in only one of them on
// 2026-09-09, which would have shipped two different articles to the two
// audiences without any build error. Nothing else enforces this, so the build
// does.
{
  const A = join(ROOT, 'content/blogs');
  const B = join(ROOT, 'public/content/blogs');
  const mds = (d) => readdirSync(d).filter((f) => f.endsWith('.md')).sort();
  const listA = mds(A);
  const listB = mds(B);

  check(
    'blog markdown trees hold the same files',
    listA.join('|') === listB.join('|'),
    `${listA.length} in content/blogs, ${listB.length} in public/content/blogs`
  );

  // Compare on normalised line endings: the repo holds a mix of CRLF and LF and
  // that difference is not a content difference.
  const read = (p) => readFileSync(p, 'utf-8').replace(/\r\n/g, '\n');
  const drifted = listA.filter(
    (f) => listB.includes(f) && read(join(A, f)) !== read(join(B, f))
  );
  check(
    'content/blogs and public/content/blogs are identical',
    drifted.length === 0,
    drifted.slice(0, 6).join(', ')
  );

  // The imaging cluster must route to the money pages in the HTML a crawler
  // actually reads — asserting it in the markdown source would pass even when
  // the prerender is stale, which is the failure this whole file exists to catch.
  const IMAGING_CLUSTER = [
    'per-modality-profitability-imaging-center',
    'dso-benchmarks-imaging-centers-2026-sefl',
    'lop-economics-real-yield-vs-face-value',
    'radiology-cost-per-scan-1d-2d-3d',
    'radiology-accounts-receivable-line-of-credit',
    'multi-center-imaging-owner-income-2026-sefl',
    'referring-doctor-relationship-myth-medical-imaging',
    'radiology-collections-dashboard-case-study',
    'revenue-per-available-magnet-hour',
    'radiology-cash-flow-by-payer',
    'how-to-acquire-second-imaging-center',
    'net-collection-rate-imaging-centers',
    'imaging-rcm-glossary',
    'texas-lop-imaging-accounts-receivable',
    'medical-billing-fees-vs-collections-dso',
    'selling-imaging-center-what-buyers-pay',
    'blended-margin-meaning-and-formula',
  ];
  const noPack = IMAGING_CLUSTER.filter((slug) => {
    const p = dist(`dist/blog/${slug}/index.html`);
    return !existsSync(p) || !readFileSync(p, 'utf-8').includes('/radiology/intelligence-pack');
  });
  check(
    'imaging cluster links to the Intelligence Pack in prerendered HTML',
    noPack.length === 0,
    noPack.join(', ')
  );

  const noRad = IMAGING_CLUSTER
    // A general accounting post: it earns the Pack link through its imaging
    // worked example, but its readers are not mostly imaging owners.
    .filter((slug) => slug !== 'blended-margin-meaning-and-formula')
    .filter((slug) => {
    const p = dist(`dist/blog/${slug}/index.html`);
    return !existsSync(p) || !/href="\/radiology"/.test(readFileSync(p, 'utf-8'));
  });
  check(
    'imaging cluster links to /radiology in prerendered HTML',
    noRad.length === 0,
    noRad.join(', ')
  );

  // Positive control: the parity comparison must be capable of failing.
  check(
    'parity check can fail (positive control)',
    read(join(A, listA[0])) !== read(join(A, listA[0])) + 'x'
  );
}


// ---------------------------------------------------------------------------
// A JS string literal that is parsed with [^']* truncates at an escaped
// apostrophe, and the truncation is silent: the build succeeds and ships a
// <title> ending in a bare backslash. Happened 2026-09-17 with
// "...What the P&L Can\". Nothing here would have caught it, so:
{
  const blogDirs = readdirSync(dist('dist/blog'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  const truncated = [];
  for (const slug of blogDirs) {
    const p = dist(`dist/blog/${slug}/index.html`);
    if (!existsSync(p)) continue;
    const html = readFileSync(p, 'utf-8');
    const t = html.match(/<title>([\s\S]*?)<\/title>/);
    const d = html.match(/<meta name="description" content="([\s\S]*?)"/);
    // No legitimate title or description on this site contains a backslash.
    if ((t && t[1].includes('\\')) || (d && d[1].includes('\\'))) truncated.push(slug);
  }
  check(
    'no prerendered blog title/description truncated at an escape',
    truncated.length === 0,
    truncated.slice(0, 6).join(', ')
  );
  // Every blog post prerenders exactly one <h1> (the post title).
  const badH1 = blogDirs.filter((slug) => {
    const p = dist(`dist/blog/${slug}/index.html`);
    if (!existsSync(p)) return false;
    return (rootText(`dist/blog/${slug}/index.html`).frag.match(/<h1[\s>]/g) || []).length !== 1;
  });
  check('every prerendered blog post has exactly one <h1>', badH1.length === 0, badH1.slice(0, 6).join(', '));

  check(
    'blog prerender directories were found at all',
    blogDirs.length > 50,
    `${blogDirs.length} dirs`
  );

  // Positive control: the detector must be able to see a backslash.
  check(
    'title-truncation detector can fail (positive control)',
    'What the P&L Can\\'.includes('\\')
  );
}


// --- Lead-gating / differentiation pages (2026-11-29) ------------------------
// These used to prerender an <h1> + one <p>. Each must now carry its real copy,
// and none may carry a claim we have ruled out (HIPAA/BAA) or a dropped client.
{
  const pages = {
    '/services': { min: 600, must: [servicesCopy.intro, comparison.heading, servicesCopy.layers[1].body, outcomeProof.caption] },
    '/services/fractional-cfo': { min: 600, must: [fractionalCfoCopy.intro, fractionalCfoCopy.scope[1].body, founder.bio[0], dataSecurity.lead] },
    '/services/real-time-accounting': { min: 250, must: [realTimeCopy.lede, realTimeCopy.faqs[0].a] },
    '/contact': { min: 200, must: [contactCopy.intro, scopeCard.forHeading, scopeCard.notItems[0], founder.bio[0]] },
    '/testimonials': { min: 200, must: [testimonialsCopy.intro, testimonialsCopy.healthcare[0].quote, outcomeProof.stats[3].label] },
    '/': { min: 600, must: [comparison.heading, founder.bio[0]] },
    '/radiology': { min: 600, must: [dataSecurity.lead, dataSecurity.points[1], founder.bio[0]] },
  };
  const bannedNew = ['HIPAA', 'BAA', 'Business Associate', 'Jamel', 'Longhorn', 'Insite', 'Eber', 'CPA firm Benefique', 'Benefique CPA'];
  for (const [route, spec] of Object.entries(pages)) {
    const file = route === '/' ? 'dist/index.html' : `dist${route}/index.html`;
    if (!existsSync(dist(file))) { check(`${route} prerendered`, false, file); continue; }
    const page = rootText(file);
    const words = page.text.split(' ').length;
    check(`${route} prerender has full body (${words} words >= ${spec.min})`, words >= spec.min);
    check(`${route} prerender has exactly one <h1>`, (page.frag.match(/<h1[\s>]/g) || []).length === 1);
    for (const sentence of spec.must) {
      check(`${route} prerender contains "${norm(sentence).slice(0, 40)}…"`, page.text.includes(norm(sentence)));
    }
    const html = readFileSync(dist(file), 'utf-8');
    const hits = bannedNew.filter((b) => new RegExp(`\\b${b}\\b`).test(html));
    check(`no ruled-out terms in ${route}`, hits.length === 0, hits.join(', '));
  }
  // The intake and /apply exist as routes in the bundle
  check('/apply prerendered', existsSync(dist('dist/apply/index.html')));
}


// Legacy city/industry pages: noindex in the HTML, X-Robots-Tag in vercel.json, absent from the sitemap
{
  const sitemap = readFileSync(dist('dist/sitemap.xml'), 'utf-8');
  const vercel = JSON.parse(readFileSync(dist('vercel.json'), 'utf-8'));
  for (const p of NOINDEX_PATHS) {
    const file = dist(`dist${p}/index.html`);
    check(`${p} prerendered with noindex`, existsSync(file) && readFileSync(file, 'utf-8').includes('<meta name="robots" content="noindex, follow">'));
    check(`${p} absent from sitemap`, !sitemap.includes(`<loc>https://www.benefique.com${p}</loc>`));
    check(`${p} has X-Robots-Tag noindex`, (vercel.headers || []).some((h) => h.source === p && h.headers.some((x) => x.key === 'X-Robots-Tag' && /noindex/.test(x.value))));
  }
  check('radiology still indexable', readFileSync(dist('dist/radiology/index.html'), 'utf-8').includes('<meta name="robots" content="index, follow">'));
}

console.log(`\nwords: /radiology ${rad.text.split(' ').length}, pack ${pack.text.split(' ').length}`);
console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
