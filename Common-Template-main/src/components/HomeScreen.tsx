import React from 'react';
import {
  Search,
  GitCompare,
  Compass,
  Calculator,
  BookOpen,
  Sparkles,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { GovernmentScheme } from '../types/scheme';

interface HomeScreenProps {
  schemes: GovernmentScheme[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (tab: 'home' | 'explore' | 'compare' | 'calculator' | 'guide') => void;
  onToggleCompare: (id: string) => void;
  compareIds: string[];
}

export function HomeScreen({
  schemes,
  searchQuery,
  onSearchChange,
  onNavigate,
  onToggleCompare,
  compareIds,
}: HomeScreenProps) {
  const featuredSchemes = schemes.slice(0, 3);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('explore');
  };

  return (
    <div className="space-y-5">
      {/* Welcome Message Banner */}
      <div className="rounded-2xl bg-[#111111] text-white p-4 border border-[#D4AF37]/30 shadow-sm">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] text-[11px] font-semibold mb-2">
          <Sparkles className="w-3 h-3" />
          Citizen Digital Guide
        </div>
        <h2 className="text-lg font-bold tracking-tight">Welcome to CompareX</h2>
        <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
          Find accurate government scheme details, compare benefits side-by-side, and follow clear next steps.
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search schemes (e.g. PM-KISAN, Housing, Health)..."
          className="w-full pl-10 pr-20 py-3 text-sm rounded-2xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl bg-[#111111] text-[#D4AF37] text-xs font-semibold"
        >
          Find
        </button>
      </form>

      {/* Primary CompareX Scheme Button */}
      <button
        onClick={() => onNavigate('compare')}
        className="w-full py-3.5 px-4 rounded-2xl bg-[#D4AF37] text-[#111111] font-bold text-sm flex items-center justify-between shadow-sm hover:brightness-95 active:scale-[0.99] transition"
      >
        <span className="flex items-center gap-2">
          <GitCompare className="w-5 h-5" />
          CompareX Schemes ({compareIds.length} Selected)
        </span>
        <ArrowRight className="w-4 h-4" />
      </button>

      {/* Quick Actions */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            {
              id: 'explore' as const,
              title: 'Explore Schemes',
              subtitle: 'Browse all categories',
              icon: Compass,
            },
            {
              id: 'calculator' as const,
              title: 'Benefit Calculator',
              subtitle: 'Estimate your support',
              icon: Calculator,
            },
            {
              id: 'compare' as const,
              title: 'Side-by-Side',
              subtitle: 'Compare up to 3',
              icon: GitCompare,
            },
            {
              id: 'guide' as const,
              title: 'Next-Step Guide',
              subtitle: 'Docs & how to apply',
              icon: BookOpen,
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => onNavigate(action.id)}
                className="rounded-2xl bg-white border border-neutral-200/90 p-3.5 text-left hover:border-[#D4AF37] transition shadow-sm"
              >
                <div className="w-8 h-8 rounded-xl bg-[#FEF6DC] flex items-center justify-center mb-2">
                  <Icon className="w-4 h-4 text-[#9A7B1C]" />
                </div>
                <div className="text-xs font-bold text-neutral-900">{action.title}</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">{action.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Government Schemes */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            Featured Govt Schemes
          </h3>
          <button
            onClick={() => onNavigate('explore')}
            className="text-xs font-semibold text-neutral-900 flex items-center gap-0.5 hover:text-[#9A7B1C]"
          >
            View all <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {featuredSchemes.map((scheme) => {
            const isSelected = compareIds.includes(scheme.id);
            return (
              <div
                key={scheme.id}
                className="rounded-2xl bg-white border border-neutral-200/90 p-3.5 shadow-sm flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-[#9A7B1C] bg-[#FEF6DC] px-2 py-0.5 rounded-md">
                    {scheme.category}
                  </span>
                  <h4 className="text-sm font-bold text-neutral-900 truncate mt-1">
                    {scheme.name}
                  </h4>
                  <p className="text-xs text-neutral-500">
                    Up to ₹{scheme.maxBenefitAmount.toLocaleString('en-IN')} • {scheme.benefitType}
                  </p>
                </div>
                <button
                  onClick={() => onToggleCompare(scheme.id)}
                  className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-xl border transition ${
                    isSelected
                      ? 'bg-[#111111] text-[#D4AF37] border-[#111111]'
                      : 'bg-white text-neutral-900 border-neutral-300 hover:border-[#D4AF37]'
                  }`}
                >
                  {isSelected ? 'Added' : '+ Compare'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
