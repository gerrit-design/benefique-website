// TrustBlocks — differentiation and trust sections reused across pages.
// Copy lives in src/data/site-copy.js so the prerendered HTML says the same thing.

import React from 'react';
import { Link } from 'react-router-dom';
import { founder, comparison, dataSecurity, outcomeProof, scopeCard } from '../data/site-copy';

export function FounderCard({ compact = false, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 p-6 md:p-8 ${className}`}>
      <div className="flex flex-col sm:flex-row gap-5 items-start">
        {founder.headshot ? (
          <img
            src={founder.headshot}
            alt={founder.name}
            width="96"
            height="96"
            className="w-24 h-24 rounded-full object-cover flex-shrink-0"
            loading="lazy"
          />
        ) : (
          <div
            className="w-24 h-24 rounded-full bg-benefique-navy text-white text-2xl font-bold flex items-center justify-center flex-shrink-0"
            aria-hidden="true"
          >
            {founder.initials}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-benefique-orange mb-1">About the Founder</p>
          <h3 className="text-xl font-bold text-benefique-navy">{founder.name}</h3>
          <p className="text-sm text-gray-500 mb-3">{founder.title} &middot; {founder.credential}</p>
          {founder.bio.slice(0, compact ? 1 : founder.bio.length).map((t) => (
            <p key={t} className="text-gray-600 text-sm mb-2">{t}</p>
          ))}
          <div className="flex flex-wrap gap-4 mt-3 text-sm font-semibold">
            <a href={founder.linkedin} target="_blank" rel="noopener noreferrer" className="text-benefique-orange hover:underline">
              LinkedIn &rarr;
            </a>
            <a href={founder.x} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-benefique-orange hover:underline">
              X &rarr;
            </a>
            <Link to="/about" className="text-gray-500 hover:text-benefique-orange hover:underline">
              Our story &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ComparisonTable() {
  const last = comparison.columns.length - 1;
  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-benefique-navy text-center mb-4">{comparison.heading}</h2>
        <p className="text-gray-600 text-center max-w-3xl mx-auto mb-10">{comparison.intro}</p>

        {/* Desktop / tablet: real table */}
        <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th scope="col" className="text-left p-4 w-1/6"><span className="sr-only">Dimension</span></th>
                {comparison.columns.map((c, i) => (
                  <th
                    key={c}
                    scope="col"
                    className={`text-left p-4 font-semibold align-bottom ${i === last ? 'bg-benefique-navy text-white' : 'text-benefique-navy'}`}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map(([dim, ...cells]) => (
                <tr key={dim} className="border-t border-gray-100">
                  <th scope="row" className="text-left p-4 font-semibold text-benefique-navy align-top">{dim}</th>
                  {cells.map((cell, i) => (
                    <td
                      key={i}
                      className={`p-4 align-top ${i === last ? 'bg-benefique-navy/5 text-benefique-navy font-medium' : 'text-gray-600'}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Phone: one card per dimension, Benefique highlighted */}
        <div className="md:hidden space-y-4">
          {comparison.rows.map(([dim, ...cells]) => (
            <div key={dim} className="rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-benefique-navy mb-3">{dim}</h3>
              <dl className="space-y-2 text-sm">
                {cells.map((cell, i) => (
                  <div key={i} className={i === last ? 'bg-benefique-navy/5 rounded-lg p-2' : ''}>
                    <dt className={`text-xs ${i === last ? 'text-benefique-orange font-semibold' : 'text-gray-500'}`}>{comparison.columns[i]}</dt>
                    <dd className={i === last ? 'text-benefique-navy font-medium' : 'text-gray-600'}>{cell}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DataSecurityBlock({ className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-200 p-6 md:p-8 ${className}`}>
      <div className="flex items-start gap-3 mb-3">
        <span className="text-2xl" aria-hidden="true">🔒</span>
        <div>
          <h2 className="text-xl font-bold text-benefique-navy">{dataSecurity.heading}</h2>
          <p className="text-benefique-navy font-semibold mt-1">{dataSecurity.lead}</p>
        </div>
      </div>
      <ul className="space-y-2 mt-4">
        {dataSecurity.points.map((pt) => (
          <li key={pt} className="flex items-start gap-2 text-sm text-gray-600">
            <span className="text-benefique-orange mt-0.5">✓</span>
            <span>{pt}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OutcomeProof({ dark = false }) {
  return (
    <section className={`py-16 ${dark ? 'bg-benefique-navy text-white' : 'bg-gray-50'}`}>
      <div className="max-w-6xl mx-auto px-4">
        <h2 className={`text-3xl font-bold text-center mb-3 ${dark ? '' : 'text-benefique-navy'}`}>{outcomeProof.heading}</h2>
        <p className={`text-center max-w-2xl mx-auto mb-10 ${dark ? 'text-blue-100' : 'text-gray-600'}`}>{outcomeProof.intro}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {outcomeProof.stats.map((s) => (
            <div key={s.value} className={`rounded-xl p-6 ${dark ? 'bg-white/10' : 'bg-white border border-gray-100'}`}>
              <div className="text-2xl font-bold text-benefique-orange mb-1">{s.value}</div>
              <p className={`text-sm ${dark ? 'text-blue-100' : 'text-gray-600'}`}>{s.label}</p>
              {s.basis && (
                <p className={`text-xs font-semibold uppercase tracking-wider mt-2 ${dark ? 'text-blue-200' : 'text-gray-500'}`}>{s.basis}</p>
              )}
              {s.href && (
                <Link to={s.href} className={`text-xs font-semibold mt-2 inline-block hover:underline ${dark ? 'text-orange-300' : 'text-benefique-orange'}`}>
                  Read the case &rarr;
                </Link>
              )}
            </div>
          ))}
        </div>
        <p className={`text-xs text-center mt-6 ${dark ? 'text-blue-200' : 'text-gray-500'}`}>{outcomeProof.caption}</p>
      </div>
    </section>
  );
}

export function ScopeCard({ className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 p-6 md:p-8 ${className}`}>
      <h3 className="font-bold text-benefique-navy mb-3">{scopeCard.forHeading}</h3>
      <ul className="space-y-2 mb-6">
        {scopeCard.forItems.map((t) => (
          <li key={t} className="flex items-start gap-2 text-sm text-gray-700">
            <span className="text-green-600 mt-0.5">✓</span><span>{t}</span>
          </li>
        ))}
      </ul>
      <h3 className="font-bold text-benefique-navy mb-3">{scopeCard.notHeading}</h3>
      <ul className="space-y-2 mb-6">
        {scopeCard.notItems.map((t) => (
          <li key={t} className="flex items-start gap-2 text-sm text-gray-600">
            <span className="text-gray-400 mt-0.5">✗</span><span>{t}</span>
          </li>
        ))}
      </ul>
      <p className="text-sm font-semibold text-benefique-navy border-t border-gray-100 pt-4">{scopeCard.feeLine}</p>
    </div>
  );
}
