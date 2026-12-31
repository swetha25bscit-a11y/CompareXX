import React from 'react';
import { GitCompare, PlusCircle, CheckCircle2, Sparkles, Scale } from 'lucide-react';
import { CitizenProfile, GovernmentScheme } from '../types/scheme';
import { checkSchemeEligibility } from '../utils/eligibility';

interface ComparisonScreenProps {
  schemes: GovernmentScheme[];
  profile: CitizenProfile;
  onSelectSchemes: () => void;
}

export function ComparisonScreen({
  schemes,
  profile,
  onSelectSchemes,
}: ComparisonScreenProps) {
  if (schemes.length < 2) {
    return (
      <div className="space-y-4">
        <div className="bg-[#111111] text-white border border-[#D4AF37]/30 rounded-2xl p-4">
          <h2 className="text-sm font-bold text-[#D4AF37]">Side-by-Side Comparison</h2>
          <p className="text-xs text-neutral-300 mt-0.5">
            Select at least 2 schemes to compare them side-by-side.
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center space-y-3">
          <GitCompare className="w-8 h-8 text-[#D4AF37] mx-auto" />
          <p className="text-xs text-neutral-600">
            Currently {schemes.length} scheme(s) selected.
          </p>
          <button
            onClick={onSelectSchemes}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111111] text-[#D4AF37] text-xs font-bold"
          >
            <PlusCircle className="w-4 h-4" />
            Select Schemes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-[#111111] text-white border border-[#D4AF37]/30 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#D4AF37]">Side-by-Side Comparison</h2>
          <p className="text-xs text-neutral-300 mt-0.5">
            Swipe horizontally to compare {schemes.length} schemes
          </p>
        </div>
        <button
          onClick={onSelectSchemes}
          className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/10 text-white hover:bg-white/20"
        >
          Edit
        </button>
      </div>

      {/* Mobile-friendly horizontally scrollable comparison table */}
      <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#111111] text-white">
              <th className="sticky left-0 z-10 bg-[#111111] p-3 text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] min-w-[105px] border-r border-neutral-800">
                Feature
              </th>
              {schemes.map((s) => (
                <th
                  key={s.id}
                  className="p-3 text-xs font-bold min-w-[165px] border-r border-neutral-800 last:border-r-0"
                >
                  <span className="block text-[10px] font-semibold text-[#D4AF37] uppercase">
                    {s.category}
                  </span>
                  {s.shortName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 text-xs">
            {/* Scheme Name */}
            <tr>
              <td className="sticky left-0 z-10 bg-neutral-50 p-3 font-bold text-neutral-700 border-r border-neutral-200">
                Scheme Name
              </td>
              {schemes.map((s) => (
                <td key={s.id} className="p-3 font-semibold text-neutral-900 align-top">
                  {s.name}
                </td>
              ))}
            </tr>

            {/* Eligibility */}
            <tr>
              <td className="sticky left-0 z-10 bg-neutral-50 p-3 font-bold text-neutral-700 border-r border-neutral-200">
                Eligibility
              </td>
              {schemes.map((s) => {
                const elig = checkSchemeEligibility(s, profile);
                const badge =
                  elig.status === 'Eligible'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : elig.status === 'Not Eligible'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-[#FEF6DC] text-[#9A7B1C] border-[#D4AF37]/40';
                return (
                  <td key={s.id} className="p-3 align-top space-y-1">
                    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${badge}`}>
                      {elig.status}
                    </span>
                    <div className="text-[11px] text-neutral-600">
                      Age: {s.eligibility.minAge}–{s.eligibility.maxAge} yrs
                    </div>
                    <div className="text-[11px] text-neutral-600">
                      Max Income: ₹{s.eligibility.maxAnnualIncome.toLocaleString('en-IN')}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Benefits */}
            <tr>
              <td className="sticky left-0 z-10 bg-neutral-50 p-3 font-bold text-neutral-700 border-r border-neutral-200">
                Benefits
              </td>
              {schemes.map((s) => (
                <td key={s.id} className="p-3 align-top text-neutral-700 space-y-1">
                  <div className="font-semibold text-neutral-900">{s.benefitType}</div>
                  <div className="text-[11px] text-neutral-500">~{s.processingDays} days processing</div>
                </td>
              ))}
            </tr>

            {/* Financial Assistance */}
            <tr className="bg-[#FEF6DC]/40">
              <td className="sticky left-0 z-10 bg-[#FEF6DC] p-3 font-bold text-[#9A7B1C] border-r border-neutral-200">
                Financial Assistance
              </td>
              {schemes.map((s) => (
                <td key={s.id} className="p-3 align-top font-extrabold text-neutral-900 text-sm">
                  ₹{s.maxBenefitAmount.toLocaleString('en-IN')}
                </td>
              ))}
            </tr>

            {/* Documentation */}
            <tr>
              <td className="sticky left-0 z-10 bg-neutral-50 p-3 font-bold text-neutral-700 border-r border-neutral-200">
                Documentation
              </td>
              {schemes.map((s) => (
                <td key={s.id} className="p-3 align-top">
                  <ul className="space-y-1">
                    {s.requiredDocuments.map((doc) => (
                      <li key={doc} className="flex items-start gap-1 text-[11px] text-neutral-700">
                        <CheckCircle2 className="w-3 h-3 text-[#D4AF37] shrink-0 mt-0.5" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>

            {/* Application Procedure */}
            <tr>
              <td className="sticky left-0 z-10 bg-neutral-50 p-3 font-bold text-neutral-700 border-r border-neutral-200">
                Application Procedure
              </td>
              {schemes.map((s) => (
                <td key={s.id} className="p-3 align-top">
                  <ol className="space-y-1 list-decimal list-inside text-[11px] text-neutral-700">
                    {s.nextSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Comparison Results & Key Differences */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-3 shadow-sm">
        <div className="flex items-center gap-2 pb-1.5 border-b border-neutral-100">
          <Scale className="w-4 h-4 text-[#D4AF37]" />
          <h3 className="text-sm font-bold text-neutral-900">
            Comparison Results &amp; Key Differences
          </h3>
        </div>

        {/* Factual Benefit & Processing Highlights */}
        {(() => {
          const byBenefit = [...schemes].sort((a, b) => b.maxBenefitAmount - a.maxBenefitAmount);
          const topBenefit = byBenefit[0];
          const bySpeed = [...schemes].sort((a, b) => a.processingDays - b.processingDays);
          const fastest = bySpeed[0];
          const eligibleMatches = schemes.filter(
            (s) => checkSchemeEligibility(s, profile).status === 'Eligible'
          );

          return (
            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl bg-[#FEF6DC] p-3 text-neutral-900">
                <span className="font-bold text-[#9A7B1C] block mb-0.5">
                  Highest Financial Assistance
                </span>
                <strong>{topBenefit.shortName}</strong> offers up to{' '}
                <strong>₹{topBenefit.maxBenefitAmount.toLocaleString('en-IN')}</strong> (
                {topBenefit.benefitType}).
              </div>

              <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-3 text-neutral-800">
                <span className="font-bold text-neutral-900 block mb-0.5">
                  Fastest Estimated Processing
                </span>
                <strong>{fastest.shortName}</strong> takes approximately{' '}
                <strong>{fastest.processingDays} days</strong>.
              </div>

              <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-3 space-y-1.5">
                <span className="font-bold text-neutral-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Profile Match Summary ({eligibleMatches.length} of {schemes.length} Eligible)
                </span>
                {schemes.map((s) => {
                  const res = checkSchemeEligibility(s, profile);
                  return (
                    <div key={s.id} className="flex items-start justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-neutral-800">{s.shortName}:</span>
                      <span className="text-neutral-600 text-right">
                        <strong>{res.status}</strong> — {res.reason}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
