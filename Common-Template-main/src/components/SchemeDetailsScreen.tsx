import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  GitCompare,
  CheckSquare,
  Square,
  FileText,
  ExternalLink,
  Clock,
  ShieldCheck,
  MapPin,
  AlertTriangle,
  BadgeCheck,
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
  const storageKey = `comparex_docs_${scheme.id}`;
  const [checkedDocs, setCheckedDocs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedDocs));
    } catch {
      // ignore storage errors
    }
  }, [storageKey, checkedDocs]);

  const toggleDoc = (doc: string) => {
    setCheckedDocs((prev) =>
      prev.includes(doc) ? prev.filter((d) => d !== doc) : [...prev, doc]
    );
  };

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

      {/* Recognized Documents Checklist */}
      <div className="rounded-2xl bg-white border border-neutral-200 p-4 space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-[#D4AF37]" />
            Recognized Documents Checklist
          </h3>
          <span className="text-[11px] font-semibold text-[#9A7B1C] bg-[#FEF6DC] px-2 py-0.5 rounded-md">
            {checkedDocs.length}/{scheme.requiredDocuments.length} Ready
          </span>
        </div>
        <div className="space-y-1.5">
          {scheme.requiredDocuments.map((doc) => {
            const isChecked = checkedDocs.includes(doc);
            return (
              <button
                key={doc}
                type="button"
                onClick={() => toggleDoc(doc)}
                className={`w-full text-left text-xs flex items-center gap-2.5 p-2 rounded-xl border transition ${
                  isChecked
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-neutral-50 border-neutral-200/70 text-neutral-800 hover:border-[#D4AF37]'
                }`}
              >
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-neutral-400 shrink-0" />
                )}
                <span className={isChecked ? 'line-through font-medium' : 'font-medium'}>
                  {doc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Application Guidance & Next Steps */}
      <div className="rounded-2xl bg-white border border-neutral-200 p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Next-Step Application Guidance
          </h3>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            <BadgeCheck className="w-3 h-3" />
            Verified Source
          </span>
        </div>

        {/* Where to Apply */}
        <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-3 flex items-start gap-2 text-xs">
          <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-neutral-900 block">Where to Apply</span>
            <span className="text-neutral-600">
              Online via the official portal below, or in person at your nearest Common Service Centre (CSC) / designated office.
            </span>
          </div>
        </div>

        {/* How to Apply */}
        <div>
          <span className="text-xs font-bold text-neutral-800 block mb-2">How to Apply</span>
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
        </div>

        {/* Important Instructions */}
        <div className="rounded-xl bg-[#FEF6DC] border border-[#D4AF37]/40 p-3 flex items-start gap-2 text-xs text-neutral-800">
          <AlertTriangle className="w-4 h-4 text-[#9A7B1C] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#9A7B1C] block">Important Instructions</span>
            <span>
              Ensure your Aadhaar is linked to your bank account for Direct Benefit Transfer (DBT). Only submit details on verified government portals.
            </span>
          </div>
        </div>

        {/* Official Link */}
        <a
          href={scheme.officialPortal}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-4 rounded-xl bg-[#111111] text-[#D4AF37] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-neutral-900 transition"
        >
          Apply on Official Portal
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
