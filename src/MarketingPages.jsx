// MarketingPages — /services, /services/fractional-cfo, /testimonials,
// /contact, /apply and /thank-you. Rebuilt 2026-11-29 around Benefique
// Intelligence ($5M–$50M multi-center imaging & healthcare groups) with
// server-verified lead gating. Copy: src/data/site-copy.js.

import React from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { trackFormStart, trackEvent, trackOnce, attributionParams } from './analytics';
import { REVENUE_BANDS } from './data/positioning';
import { CENTER_OPTIONS, ORG_TYPES, ROLE_OPTIONS } from './data/lead-options';
import {
  servicesCopy,
  fractionalCfoCopy,
  contactCopy,
  testimonialsCopy,
  applyCopy,
  DISCOVERY_CALL_MINUTES,
} from './data/site-copy';
import { useLeadSubmit, Turnstile, WorkEmailField, readLead } from './components/LeadKit';
import { FounderCard, ComparisonTable, OutcomeProof, ScopeCard } from './components/TrustBlocks';

export const FIELD = 'w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-benefique-orange focus:border-transparent';
export const SELECT = `${FIELD} text-gray-700 bg-white`;
const LABEL = 'block text-sm font-medium text-gray-700 mb-1';
const SITE = 'https://www.benefique.com';

function Faqs({ items, heading = 'Frequently Asked Questions' }) {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-3xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-benefique-navy mb-8 text-center">{heading}</h2>
        <div className="space-y-6">
          {items.map((faq) => (
            <div key={faq.q} className="border-b border-gray-100 pb-4">
              <h3 className="font-semibold text-benefique-navy mb-1">{faq.q}</h3>
              <p className="text-gray-600 text-sm">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ApplyCta({ heading, body }) {
  return (
    <section className="py-16 bg-benefique-navy text-white">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-4">{heading}</h2>
        <p className="text-blue-100 mb-8 max-w-xl mx-auto">{body}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/apply" className="inline-block bg-benefique-orange text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition">
            Apply for a {DISCOVERY_CALL_MINUTES}-Minute Discovery Call
          </Link>
          <Link to="/radiology/intelligence-pack" className="inline-block bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-lg font-semibold transition">
            See a Sample Intelligence Pack First
          </Link>
        </div>
      </div>
    </section>
  );
}

function Check({ children }) {
  return (
    <li className="flex items-start gap-2">
      <span className="text-benefique-orange">✓</span>
      <span className="text-gray-700">{children}</span>
    </li>
  );
}

// ============================================================ /services
export function Services() {
  const c = servicesCopy;
  return (
    <div>
      <Helmet>
        <title>{c.title}</title>
        <meta name="description" content={c.description} />
        <link rel="canonical" href={`${SITE}/services`} />
      </Helmet>
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-sm font-semibold uppercase tracking-wider text-benefique-orange mb-4">{c.eyebrow}</p>
          <h1 className="text-4xl md:text-5xl font-bold text-benefique-navy mb-5 max-w-4xl">{c.h1}</h1>
          <p className="text-xl text-gray-600 max-w-3xl">{c.intro}</p>
        </div>
      </section>

      <section className="py-10 bg-white border-y border-gray-100">
        <div className="max-w-4xl mx-auto px-4 flex flex-col md:flex-row items-center justify-center gap-3 text-center">
          {c.layers.map((l, i) => (
            <React.Fragment key={l.key}>
              {i > 0 && <div className="text-gray-300 text-xl hidden md:block">&rarr;</div>}
              <div className={`rounded-lg px-5 py-3 ${i === 1 ? 'bg-benefique-navy' : 'bg-gray-100'}`}>
                <div className={`text-xs uppercase tracking-wide font-semibold ${i === 1 ? 'text-benefique-orange' : 'text-gray-500'}`}>{l.label}</div>
                <div className={`font-bold text-sm ${i === 1 ? 'text-white' : 'text-benefique-navy'}`}>{l.title}</div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 space-y-10">
          {c.layers.map((l) => (
            <div key={l.key} className="bg-white rounded-2xl p-8 border border-gray-100">
              <p className="text-xs uppercase tracking-wider text-benefique-orange font-semibold mb-1">{l.label}</p>
              <h2 className="text-2xl font-bold text-benefique-navy">{l.title}</h2>
              <p className="text-gray-500 mb-4">{l.tagline}</p>
              <p className="text-gray-700 mb-6">{l.body}</p>
              <ul className="grid md:grid-cols-2 gap-3">
                {l.items.map((item) => <Check key={item}>{item}</Check>)}
              </ul>
              {l.link && (
                <Link to={l.link.href} className="text-benefique-orange text-sm font-semibold hover:underline inline-block mt-5">
                  {l.link.text} &rarr;
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      <div id="compare"><ComparisonTable /></div>
      <OutcomeProof />
      <Faqs items={c.faqs} />
      <ApplyCta heading={c.cta.heading} body={c.cta.body} />
    </div>
  );
}

// ================================================ /services/fractional-cfo
export function FractionalCfoPage() {
  const c = fractionalCfoCopy;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Fractional CFO for Multi-Center Imaging & Healthcare Groups',
    serviceType: 'Fractional CFO',
    provider: { '@type': 'Organization', name: 'Benefique Tax & Accounting', url: SITE },
    areaServed: 'US',
    description: c.description,
  };
  return (
    <div>
      <Helmet>
        <title>{c.title}</title>
        <meta name="description" content={c.description} />
        <link rel="canonical" href={`${SITE}/services/fractional-cfo`} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <p className="text-sm font-semibold uppercase tracking-wider text-benefique-orange mb-4">{c.eyebrow}</p>
          <h1 className="text-4xl md:text-5xl font-bold text-benefique-navy mb-5 max-w-4xl">{c.h1}</h1>
          <p className="text-xl text-gray-600 max-w-3xl mb-8">{c.intro}</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/services/radiology/intake?ref=fractional-cfo" className="bg-benefique-orange text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition">
              Start the Imaging Intake &rarr;
            </Link>
            <Link to="/radiology/intelligence-pack" className="border-2 border-benefique-navy text-benefique-navy px-6 py-3 rounded-lg font-semibold hover:bg-benefique-navy hover:text-white transition">
              See a Sample Intelligence Pack
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-benefique-navy mb-6">{c.problemsHeading}</h2>
          <ul className="grid md:grid-cols-2 gap-4">
            {c.problems.map((p) => (
              <li key={p} className="bg-white rounded-xl p-5 border border-gray-100 text-gray-700">{p}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-benefique-navy text-center mb-10">{c.scopeHeading}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {c.scope.map((s) => (
              <div key={s.title} className="rounded-xl border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-benefique-navy mb-2">{s.title}</h3>
                <p className="text-gray-600 text-sm">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-benefique-navy text-white">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-6">{c.rhythmHeading}</h2>
          <ol className="space-y-4">
            {c.rhythm.map((r, i) => (
              <li key={r} className="flex gap-4 items-start">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-benefique-orange font-bold flex items-center justify-center">{i + 1}</span>
                <span className="text-blue-100 pt-1">{r}</span>
              </li>
            ))}
          </ol>
          <Link to="/services#compare" className="inline-block mt-8 text-orange-300 font-semibold hover:underline">
            How this compares with a generalist CFO, a dashboard or the three-vendor setup &rarr;
          </Link>
        </div>
      </section>

      <OutcomeProof />
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4"><FounderCard /></div>
      </section>
      <Faqs items={c.faqs} />
      <ApplyCta heading="See Your Centers the Way Your Lender Wants To" body={`Tell us about your centers. If the fit is there, a ${DISCOVERY_CALL_MINUTES}-minute call tells us both whether we can help.`} />
    </div>
  );
}

// ============================================================ /testimonials
function TestimonialCard({ t }) {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <div className="text-benefique-orange text-4xl mb-4">"</div>
      <p className="text-gray-700 mb-6 leading-relaxed">{t.quote}</p>
      <div className="border-t border-gray-100 pt-4">
        <div className="font-semibold text-benefique-navy">{t.name}</div>
        <div className="text-sm text-gray-500">{t.industry}</div>
      </div>
    </div>
  );
}

export function Testimonials() {
  const c = testimonialsCopy;
  return (
    <div>
      <Helmet>
        <title>{c.title}</title>
        <meta name="description" content={c.description} />
        <link rel="canonical" href={`${SITE}/testimonials`} />
      </Helmet>
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-benefique-navy mb-4">{c.h1}</h1>
          <p className="text-xl text-gray-600 max-w-2xl">{c.intro}</p>
        </div>
      </section>

      <OutcomeProof dark />

      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-benefique-navy mb-8">{c.healthcareHeading}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {c.healthcare.map((t) => <TestimonialCard key={t.name} t={t} />)}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-benefique-navy mb-1">{c.legacyHeading}</h2>
          <p className="text-gray-500 text-sm mb-8">{c.legacyNote}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {c.legacy.map((t) => <TestimonialCard key={t.name} t={t} />)}
          </div>
        </div>
      </section>

      <ApplyCta heading="Ready to See Your Own Numbers This Way?" body="Tell us about your centers and we will tell you honestly whether we can help." />
    </div>
  );
}

// ================================================================ /contact
export function Contact() {
  const c = contactCopy;
  const form = useLeadSubmit('contact', 'contact-page-application', '/thank-you?form=contact');
  return (
    <div>
      <Helmet>
        <title>{c.title}</title>
        <meta name="description" content={c.description} />
        <link rel="canonical" href={`${SITE}/contact`} />
      </Helmet>
      <section className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-benefique-navy mb-4">{c.h1}</h1>
          <p className="text-xl text-gray-600 max-w-3xl">{c.intro}</p>
          <p className="mt-4 text-sm">
            <Link to="/services/radiology/intake?ref=contact" className="text-benefique-orange font-semibold hover:underline">
              {c.imagingNote} &rarr;
            </Link>
          </p>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-5 gap-10 items-start">
          <div className="lg:col-span-3 bg-white rounded-xl p-6 md:p-8 border border-gray-100 lg:order-2">
            <h2 className="text-xl font-bold text-benefique-navy mb-2">Application</h2>
            <p className="text-gray-600 text-sm mb-6">About two minutes. Reviewed personally; reply within 24 hours.</p>
            <form onSubmit={form.onSubmit} onFocus={form.onFocus} className="space-y-4">
              <input type="text" name="_gotcha" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL}>Your Name</label>
                  <input type="text" name="name" required autoComplete="name" className={FIELD} />
                </div>
                <div>
                  <label className={LABEL}>Role / Title</label>
                  <select name="role" required className={SELECT} defaultValue="">
                    <option value="" disabled>Select...</option>
                    {ROLE_OPTIONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <WorkEmailField className={FIELD} />
                <div>
                  <label className={LABEL}>Organization Name</label>
                  <input type="text" name="business" required autoComplete="organization" className={FIELD} />
                </div>
                <div>
                  <label className={LABEL}>Practice / Organization Type</label>
                  <select name="org_type" required className={SELECT} defaultValue="">
                    <option value="" disabled>Select...</option>
                    {ORG_TYPES.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>Number of Centers / Locations</label>
                  <select name="centers" required className={SELECT} defaultValue="">
                    <option value="" disabled>Select...</option>
                    {CENTER_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className={LABEL}>Annual Revenue</label>
                  <select name="revenue" required className={SELECT} defaultValue="">
                    <option value="" disabled>Select range...</option>
                    {REVENUE_BANDS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className={LABEL}>Biggest Financial Headache Right Now? <span className="text-gray-400 font-normal">(optional)</span></label>
                <textarea rows={3} name="headache" className={FIELD} />
              </div>
              <Turnstile action="contact" {...form.turnstileProps} />
              <button type="submit" disabled={form.submitting} className="w-full bg-benefique-orange text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-60">
                {form.submitting ? 'Submitting…' : 'Submit Application'}
              </button>
              {form.error && <p className="text-sm text-red-600 text-center">{form.error}</p>}
              <p className="text-xs text-gray-500 text-center">Or email hello@benefique.com.</p>
            </form>
          </div>
          <div className="lg:col-span-2 space-y-6 lg:order-1">
            <ScopeCard />
            <FounderCard compact />
          </div>
        </div>
      </section>
    </div>
  );
}

// ================================================================== /apply
export function Apply() {
  const c = applyCopy;
  return (
    <div>
      <Helmet>
        <title>{c.title}</title>
        <meta name="description" content={c.description} />
        <link rel="canonical" href={`${SITE}/apply`} />
      </Helmet>
      <section className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-4xl font-bold text-benefique-navy mb-8 text-center">{c.h1}</h1>
          <div className="grid md:grid-cols-2 gap-6">
            {c.paths.map((p, i) => (
              <Link
                key={p.href}
                to={p.href}
                className={`block rounded-2xl p-8 border-2 transition hover:shadow-lg ${i === 0 ? 'border-benefique-orange' : 'border-gray-200 hover:border-benefique-navy'}`}
              >
                <h2 className="text-2xl font-bold text-benefique-navy mb-2">{p.title}</h2>
                <p className="text-gray-600 mb-4">{p.body}</p>
                <span className="text-benefique-orange font-semibold">Continue &rarr;</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================== /thank-you
const BOOKED_KEY = 'bq_booked';

function groupSlotsByDate(slots) {
  const groups = [];
  const seen = new Map();
  for (const s of slots) {
    if (!seen.has(s.date)) {
      seen.set(s.date, groups.length);
      groups.push({ date: s.date, slots: [] });
    }
    groups[seen.get(s.date)].slots.push(s);
  }
  return groups;
}

function readBooked() {
  try { return JSON.parse(sessionStorage.getItem(BOOKED_KEY) || 'null'); } catch (e) { return null; }
}

const BOOKING_ERRORS = {
  slot_taken: 'That slot was just taken. Please pick another.',
  slot_too_soon: 'That slot is no longer available. Please pick another.',
  not_authorized: "We couldn't verify your application in this browser tab.",
  email_mismatch: "We couldn't verify your application in this browser tab.",
};

function ReviewMessage() {
  return (
    <section className="py-12 bg-gray-50">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center">
          <h2 className="text-xl font-bold text-benefique-navy mb-2">What happens next</h2>
          <p className="text-gray-700">
            Gerrit reviews every application personally and will reply by email within 24 hours, usually the same business day.
          </p>
          <p className="text-gray-500 text-sm mt-4">
            In the meantime: <Link to="/radiology/intelligence-pack" className="text-benefique-orange font-semibold hover:underline">see a sample Intelligence Pack &rarr;</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export function ThankYou() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const formSource = params.get('form') || 'unknown';
  const booked = params.get('booked') === '1';
  const lead = React.useMemo(() => readLead(location.state), [location.state]);
  const canBook = !!(lead && lead.qualified && lead.leadToken);

  const [slotsState, setSlotsState] = React.useState({ status: canBook ? 'loading' : 'idle', slots: [] });
  const [booking, setBooking] = React.useState(false);
  const [bookingError, setBookingError] = React.useState(null);
  const bookingStarted = React.useRef(false);
  const bookingInFlight = React.useRef(false);

  const loadSlots = React.useCallback((fresh = false) => {
    setSlotsState((s) => ({ ...s, status: 'loading' }));
    fetch(`/api/available-slots${fresh ? `?t=${Date.now()}` : ''}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => setSlotsState({ status: 'ready', slots: Array.isArray(d.slots) ? d.slots : [] }))
      .catch(() => setSlotsState({ status: 'error', slots: [] }));
  }, []);

  React.useEffect(() => {
    if (canBook && !booked) loadSlots();
  }, [canBook, booked, loadSlots]);

  const onBookingFocus = () => {
    if (bookingStarted.current) return;
    bookingStarted.current = true;
    trackFormStart('thank-you-slot-booking', { form_source: formSource });
  };

  function goBooked(slot, meetLink) {
    try { sessionStorage.setItem(BOOKED_KEY, JSON.stringify({ slot, meetLink })); } catch (e) { /* private mode */ }
    navigate(`/thank-you?booked=1&form=${encodeURIComponent(formSource)}`, { state: { lead, bookedSlot: slot, meetLink } });
  }

  async function handleBookingSubmit(e) {
    e.preventDefault();
    if (bookingInFlight.current) return;
    setBookingError(null);
    const fd = new FormData(e.currentTarget);
    const slot = (fd.get('slot') || '').toString();
    if (!slot) {
      setBookingError('Pick a slot first.');
      return;
    }
    bookingInFlight.current = true;
    setBooking(true);
    trackEvent('slot_booking_attempt', { form_source: formSource, slot_iso: slot });
    try {
      const resp = await fetch('/api/book-slot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: lead.email, slot, leadToken: lead.leadToken }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 409 && data.error === 'already_booked' && data.slot) {
        goBooked(data.slot, '');
        return;
      }
      if (!resp.ok) {
        const err = new Error(data.error || 'booking_failed');
        err.code = data.error;
        throw err;
      }
      trackOnce(`slot_booked:${data.eventId || slot}`, 'slot_booked', {
        form_source: formSource,
        slot_iso: slot,
        booking_id: data.eventId || '',
        ...attributionParams(),
      });
      goBooked(data.slot, data.meetLink || '');
    } catch (err) {
      bookingInFlight.current = false;
      setBooking(false);
      setBookingError(BOOKING_ERRORS[err.code] || 'The booking did not go through.');
      if (err.code === 'slot_taken' || err.code === 'slot_too_soon') loadSlots(true);
    }
  }

  if (booked) {
    const info = location.state?.bookedSlot ? { slot: location.state.bookedSlot } : readBooked();
    const slot = info && info.slot;
    return (
      <div>
        <Helmet>
          <title>You're Booked | Benefique Intelligence</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <section className="bg-white py-20">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div className="text-5xl mb-6">📅</div>
            <h1 className="text-4xl font-bold text-benefique-navy mb-4">You're booked.</h1>
            <p className="text-xl text-gray-700 mb-6">
              {slot ? <>Gerrit will see you on <strong>{slot.date}</strong> at <strong>{slot.display}</strong>.</> : 'Gerrit will be in touch shortly.'}
            </p>
            <p className="text-gray-600 mb-8">
              You'll get your calendar invite and Google Meet link right away.
            </p>
            <div className="bg-benefique-orange/10 border border-benefique-orange/30 rounded-xl p-6 text-left">
              <h3 className="font-bold text-benefique-navy mb-2">While you wait, see what we actually deliver:</h3>
              <Link to="/radiology/intelligence-pack" className="text-benefique-orange font-semibold hover:underline">See a sample Intelligence Pack →</Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const slotGroups = groupSlotsByDate(slotsState.slots);
  const gridCols = slotGroups.length >= 2 ? 'md:grid-cols-2' : 'md:grid-cols-1';
  const showPicker = canBook && slotsState.status === 'ready' && slotGroups.length > 0;
  const pickerUnavailable = canBook && (slotsState.status === 'error' || (slotsState.status === 'ready' && slotGroups.length === 0));

  return (
    <div>
      <Helmet>
        <title>Thanks — Your Application Is In | Benefique Intelligence</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="bg-white py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
            <span>✓</span> Got it
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-benefique-navy mb-4">
            Thanks{lead && lead.name ? `, ${lead.name.split(' ')[0]}` : ''}. Your application is in.
          </h1>
          {canBook ? (
            <p className="text-xl text-gray-700">You can book your {DISCOVERY_CALL_MINUTES}-minute discovery call with Gerrit right now.</p>
          ) : (
            <p className="text-xl text-gray-700">Gerrit will email you back personally within 24 hours.</p>
          )}
        </div>
      </section>

      {!canBook && <ReviewMessage />}

      {canBook && slotsState.status === 'loading' && (
        <section className="py-12 bg-gray-50">
          <p className="text-center text-gray-500">Loading Gerrit's next openings…</p>
        </section>
      )}

      {pickerUnavailable && (
        <section className="py-12 bg-gray-50">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div className="bg-white rounded-2xl p-8 border border-gray-100">
              <p className="text-gray-700">No open slots are showing right now. Gerrit will email you within 24 hours to find a time.</p>
            </div>
          </div>
        </section>
      )}

      {showPicker && (
        <section className="py-12 bg-gray-50">
          <div className="max-w-3xl mx-auto px-4">
            <div className="bg-white rounded-2xl p-8 border border-gray-100">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-benefique-navy mb-2">Pick a {DISCOVERY_CALL_MINUTES}-minute slot</h2>
                <p className="text-gray-600">These are the next available openings on Gerrit's calendar, live.</p>
              </div>

              <form className="space-y-6" onSubmit={handleBookingSubmit} onFocus={onBookingFocus}>
                <div>
                  <label className={LABEL}>Booking for</label>
                  <input type="email" value={lead.email} readOnly className={`${FIELD} bg-gray-50 text-gray-600`} aria-readonly="true" />
                  <p className="text-xs text-gray-500 mt-1">The invite goes to the email on your application.</p>
                </div>

                <div className={`grid ${gridCols} gap-6`}>
                  {slotGroups.map((group) => (
                    <fieldset key={group.date}>
                      <legend className="font-semibold text-benefique-navy mb-3">{group.date}</legend>
                      <div className="space-y-2">
                        {group.slots.map((slot) => (
                          <label key={slot.iso} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-benefique-orange hover:bg-benefique-orange/5 transition">
                            <input type="radio" name="slot" value={slot.iso} required className="text-benefique-orange focus:ring-benefique-orange" />
                            <span className="text-gray-700 font-medium">{slot.display}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </div>

                {bookingError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm">
                    {bookingError} Gerrit will reach out within 24 hours regardless.
                  </div>
                )}

                <button type="submit" disabled={booking} className="w-full bg-benefique-orange text-white px-6 py-4 rounded-lg font-bold text-lg hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed">
                  {booking ? 'Booking...' : 'Book This Slot →'}
                </button>
                <p className="text-xs text-gray-500 text-center">All times Eastern. You'll get a Google Meet invite by email immediately.</p>
              </form>
            </div>
            <p className="text-center text-gray-600 text-sm mt-8">
              Prefer to keep it async? No action needed. Gerrit will reach out within 24 hours.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
