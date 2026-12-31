import React from 'react';
import {
  ArrowLeft,
  GitCompare,
  CheckCircle2,
  FileText,
  ExternalLink,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { GovernmentScheme } from '../types/scheme';

interface SchemeDetailsScreenProps {
  scheme: GovernmentScheme;
  isCompared: boolean;
  onBack: () => void;
  onToggleCompare: (id: string) => void;
}

export function SchemeDetailsScreen({
  scheme,
  isCompared,
  onBack,
  onToggleCompare,
}: SchemeDetailsScreenProps) {
  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-neutral-200 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <button
          onClick={() => onToggleCompare(scheme.id)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
            isCompared
              ? 'bg-[#D4AF37] text-[#111111] border-[#D4AF37]'
              : 'bg-[#111111] text-[#D4AF37] border-[#111111]'
          }`}
        >
          <GitCompare className="w-4 h-4" />
          {isCompared ? 'Added to Compare' : 'Compare Scheme'}
        </button>
      </div>

      {/* Scheme Header */}
      <div className="rounded-2xl bg-[#111111] text-white p-4 border border-[#D4AF37]/30 space-y-2">
        <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-[#111111] bg-[#D4AF37] px-2.5 py-0.5 rounded-md">
          {scheme.category}
        </span>
        <h2 className="text-lg font-extrabold leading-snug">{scheme.name}</h2>
        <p className="text-xs text-neutral-300">{scheme.ministry}</p>
      </div>

      {/* Purpose */}
      <div className="rounded-2xl bg-white border border-neutral-200 p-4 space-y-1.5 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Purpose</h3>
        <p className="text-sm text-neutral-800 leading-relaxed">{scheme.summary}</p>
      </div>

      {/* Benefits */}
      <div className="rounded-2xl bg-white border border-neutral-200 p-4 space-y-2.5 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Benefits</h3>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#FEF6DC] p-3">
            <span className="text-[11px] text-[#9A7B1C] font-medium block">Max Benefit</span>
            <span className="text-base font-extrabold text-neutral-900">
              ₹{scheme.maxBenefitAmount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="rounded-xl bg-neutral-50 border border-neutral-200/70 p-3">
            <span className="text-[11px] text-neutral-500 font-medium block">Support Type</span>
            <span className="text-sm font-bold text-neutral-900">{scheme.benefitType}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-neutral-600 pt-1">
          <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Estimated processing time: ~{scheme.processingDays} days</span>
        </div>
      </div>

      {/* Eligibility */}
      <div className="rounded-2xl bg-white border border-neutral-200 p-4 space-y-2 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
          Eligibility
        </h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-neutral-50 p-2.5">
            <span className="text-neutral-500 block">Age Limit</span>
            <span className="font-bold text-neutral-900">
              {scheme.eligibility.minAge} – {scheme.eligibility.maxAge} years
            </span>
          </div>
          <div className="rounded-xl bg-neutral-50 p-2.5">
            <span className="text-neutral-500 block">Max Annual Income</span>
            <span className="font-bold text-neutral-900">
              ₹{scheme.eligibility.maxAnnualIncome.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
        <p className="text-xs text-neutral-700 pt-1">
          <span className="font-semibold">Target Group:</span> {scheme.eligibility.targetGroup}
        </p>
      </div>

      {/* Recognized Documents */}
      <div className="rounded-2xl bg-white border border-neutral-200 p-4 space-y-2 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-[#D4AF37]" />
          Recognized Documents
        </h3>
        <ul className="space-y-1.5">
          {scheme.requiredDocuments.map((doc) => (
            <li key={doc} className="text-xs text-neutral-800 flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Application Procedure */}
      <div className="rounded-2xl bg-white border border-neutral-200 p-4 space-y-2.5 shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Application Procedure
        </h3>
        <ol className="space-y-2">
          {scheme.nextSteps.map((step, index) => (
            <li key={index} className="text-xs text-neutral-800 flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#111111] text-[#D4AF37] text-[10px] font-bold flex items-center justify-center shrink-0">
                {index + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
        <a
          href={scheme.officialPortal}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 w-full py-2.5 px-4 rounded-xl bg-[#FEF6DC] text-[#9A7B1C] border border-[#D4AF37]/40 text-xs font-bold flex items-center justify-center gap-1.5 hover:brightness-95 transition"
        >
          Visit Official Portal
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
