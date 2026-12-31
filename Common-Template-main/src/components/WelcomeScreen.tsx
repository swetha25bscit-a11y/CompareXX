import React from 'react';
import { ShieldCheck, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export function WelcomeScreen({ onGetStarted }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-[#F8F7F4] text-neutral-900 flex justify-center">
      <div className="w-full max-w-md bg-[#F8F7F4] min-h-screen shadow-2xl flex flex-col justify-between px-6 py-8 border-x border-neutral-200/80">
        {/* Top Brand Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#111111] border border-[#D4AF37]/50 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-neutral-900 block leading-none">
                {APP_CONFIG.appName}
              </span>
              <span className="text-[11px] font-medium text-neutral-500">
                Citizen Scheme Guide
              </span>
            </div>
          </div>
          <span className="text-[11px] font-semibold bg-[#111111] text-[#D4AF37] px-2.5 py-1 rounded-full">
            App ID: {APP_CONFIG.appId}
          </span>
        </div>

        {/* Center Illustration & Value Proposition */}
        <div className="my-auto py-6 space-y-6 text-center">
          {/* Simple Government Scheme Comparison SVG Illustration */}
          <div className="mx-auto w-full max-w-[280px] bg-white rounded-3xl border border-neutral-200/90 p-5 shadow-sm">
            <svg
              viewBox="0 0 260 150"
              className="w-full h-auto"
              role="img"
              aria-label="Government scheme side-by-side comparison illustration"
            >
              {/* Left Scheme Card */}
              <rect x="10" y="18" width="98" height="114" rx="14" fill="#F8F7F4" stroke="#E5E5E5" strokeWidth="2" />
              <rect x="22" y="32" width="44" height="10" rx="5" fill="#FEF6DC" />
              <rect x="22" y="50" width="74" height="8" rx="4" fill="#111111" />
              <rect x="22" y="66" width="60" height="6" rx="3" fill="#A3A3A3" />
              <rect x="22" y="78" width="52" height="6" rx="3" fill="#A3A3A3" />
              <rect x="22" y="98" width="74" height="20" rx="8" fill="#111111" />
              <text x="59" y="111" textAnchor="middle" fill="#D4AF37" fontSize="9" fontWeight="700">
                SCHEME A
              </text>

              {/* Right Scheme Card */}
              <rect x="152" y="18" width="98" height="114" rx="14" fill="#FFFFFF" stroke="#D4AF37" strokeWidth="2" />
              <rect x="164" y="32" width="44" height="10" rx="5" fill="#FEF6DC" />
              <rect x="164" y="50" width="74" height="8" rx="4" fill="#111111" />
              <rect x="164" y="66" width="60" height="6" rx="3" fill="#A3A3A3" />
              <rect x="164" y="78" width="52" height="6" rx="3" fill="#A3A3A3" />
              <rect x="164" y="98" width="74" height="20" rx="8" fill="#D4AF37" />
              <text x="201" y="111" textAnchor="middle" fill="#111111" fontSize="9" fontWeight="700">
                SCHEME B
              </text>

              {/* Center Comparison Badge */}
              <circle cx="130" cy="75" r="18" fill="#111111" stroke="#D4AF37" strokeWidth="2.5" />
              <text x="130" y="79" textAnchor="middle" fill="#D4AF37" fontSize="11" fontWeight="800">
                VS
              </text>
            </svg>
          </div>

          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF6DC] text-[#9A7B1C] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Simple • Accurate • Citizen-First
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">
              Compare Government Schemes with Clarity
            </h1>
            <p className="text-sm text-neutral-600 leading-relaxed">
              {APP_CONFIG.description}
            </p>
          </div>

          {/* Quick Highlights */}
          <div className="grid grid-cols-3 gap-2 text-left">
            {[
              'Side-by-Side',
              'Benefit Calc',
              'Next Steps',
            ].map((item) => (
              <div
                key={item}
                className="bg-white rounded-xl border border-neutral-200/80 px-2.5 py-2 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span className="text-[11px] font-semibold text-neutral-800">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Get Started CTA */}
        <div className="space-y-3">
          <button
            onClick={onGetStarted}
            className="w-full py-3.5 px-5 rounded-2xl bg-[#111111] text-[#D4AF37] font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:bg-neutral-900 active:scale-[0.99] transition"
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-center text-[11px] text-neutral-400">
            Free digital guide for all citizens • v{APP_CONFIG.version}
          </p>
        </div>
      </div>
    </div>
  );
}
