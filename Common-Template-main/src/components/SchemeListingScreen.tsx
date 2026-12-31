import React from 'react';
import { Search, Eye, Bookmark, X, GitCompare, CheckSquare, Square } from 'lucide-react';
import { GovernmentScheme, SchemeCategory, CitizenProfile } from '../types/scheme';
import { checkSchemeEligibility } from '../utils/eligibility';

interface SchemeListingScreenProps {
  schemes: GovernmentScheme[];
  profile: CitizenProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: SchemeCategory | 'All';
  onCategoryChange: (cat: SchemeCategory | 'All') => void;
  compareIds: string[];
  savedIds: string[];
  onToggleCompare: (id: string) => void;
  onToggleSaved: (id: string) => void;
  onViewDetails: (scheme: GovernmentScheme) => void;
  onCompareNow: () => void;
}

const CATEGORIES: Array<SchemeCategory | 'All'> = [
  'All',
  'Education',
  'Agriculture',
  'Women Welfare',
  'Employment',
  'Health',
  'Housing',
  'Financial Assistance',
];

export function SchemeListingScreen({
  schemes,
  profile,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  compareIds,
  savedIds,
  onToggleCompare,
  onToggleSaved,
  onViewDetails,
  onCompareNow,
}: SchemeListingScreenProps) {
  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by scheme name, keyword, or ministry..."
          className="w-full pl-10 pr-9 py-2.5 text-sm rounded-2xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-neutral-500 px-1">
        <span>
          Showing <strong className="text-neutral-900">{schemes.length}</strong> matching scheme(s)
        </span>
        {(searchQuery || selectedCategory !== 'All') && (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onCategoryChange('All');
            }}
            className="font-semibold text-[#9A7B1C] hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => onCategoryChange(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === cat
                ? 'bg-[#111111] text-[#D4AF37] border border-[#D4AF37]/40 shadow-sm'
                : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Selection & Compare Now Bar */}
      <div className="rounded-2xl bg-[#111111] text-white p-3.5 border border-[#D4AF37]/30 flex items-center justify-between gap-3 shadow-sm">
        <div>
          <p className="text-xs font-bold text-[#D4AF37]">
            {compareIds.length} Scheme{compareIds.length === 1 ? '' : 's'} Selected
          </p>
          <p className="text-[11px] text-neutral-300">
            {compareIds.length < 2
              ? 'Select at least 2 schemes to compare'
              : 'Ready for side-by-side comparison'}
          </p>
        </div>
        <button
          type="button"
          disabled={compareIds.length < 2}
          onClick={onCompareNow}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
            compareIds.length >= 2
              ? 'bg-[#D4AF37] text-[#111111] hover:brightness-95'
              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
          }`}
        >
          <GitCompare className="w-3.5 h-3.5" />
          Compare Now
        </button>
      </div>

      {/* Scheme Cards */}
      {schemes.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center space-y-2.5">
          <p className="text-sm font-bold text-neutral-900">No schemes found</p>
          <p className="text-xs text-neutral-500">
            We couldn&apos;t find any government schemes matching &quot;{searchQuery || selectedCategory}&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onCategoryChange('All');
            }}
            className="px-4 py-2 rounded-xl bg-[#111111] text-[#D4AF37] text-xs font-bold"
          >
            Clear Search &amp; Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {schemes.map((scheme) => {
            const isSelected = compareIds.includes(scheme.id);
            const isSaved = savedIds.includes(scheme.id);
            const eligibility = checkSchemeEligibility(scheme, profile);
            const badgeStyle =
              eligibility.status === 'Eligible'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : eligibility.status === 'Not Eligible'
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-[#FEF6DC] text-[#9A7B1C] border-[#D4AF37]/40';

            return (
              <div
                key={scheme.id}
                className="rounded-2xl border border-neutral-200/90 p-4 bg-white shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-[#9A7B1C] bg-[#FEF6DC] px-2.5 py-0.5 rounded-md">
                        {scheme.category}
                      </span>
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border ${badgeStyle}`}
                      >
                        {eligibility.status}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-neutral-900 mt-1">
                      {scheme.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => onToggleSaved(scheme.id)}
                    aria-label={isSaved ? 'Remove bookmark' : 'Bookmark scheme'}
                    className={`p-2 rounded-xl border transition ${
                      isSaved
                        ? 'bg-[#FEF6DC] border-[#D4AF37] text-[#9A7B1C]'
                        : 'bg-white border-neutral-200 text-neutral-400 hover:text-neutral-700'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-neutral-600 leading-relaxed">{scheme.summary}</p>

                <div className="flex items-center justify-between pt-2 border-t border-neutral-100 gap-2">
                  <button
                    onClick={() => onViewDetails(scheme)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#111111] text-[#D4AF37] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-neutral-900 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Details
                  </button>
                  <button
                    onClick={() => onToggleCompare(scheme.id)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
                      isSelected
                        ? 'bg-[#D4AF37] text-[#111111] border-[#D4AF37]'
                        : 'bg-white text-neutral-900 border-neutral-300 hover:border-[#D4AF37]'
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare className="w-3.5 h-3.5" />
                    ) : (
                      <Square className="w-3.5 h-3.5" />
                    )}
                    {isSelected ? 'Selected' : 'Select'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
