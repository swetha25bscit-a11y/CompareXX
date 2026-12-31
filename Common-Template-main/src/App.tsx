import React, { useState } from 'react';
import {
  Home,
  FileText,
  GitCompare,
  Bookmark,
  User,
  ShieldCheck,
  Search,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { APP_CONFIG } from './config/appConfig';
import { GOVERNMENT_SCHEMES } from './data/schemesData';
import { GovernmentScheme, SchemeCategory } from './types/scheme';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeScreen } from './components/HomeScreen';

type MobileTab = 'home' | 'schemes' | 'compare' | 'saved' | 'profile';

const CATEGORIES: Array<SchemeCategory | 'All'> = [
  'All',
  'Agriculture',
  'Healthcare',
  'Housing',
  'Education',
  'Employment',
  'Financial Inclusion',
];

export function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState<MobileTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SchemeCategory | 'All'>('All');
  const [compareIds, setCompareIds] = useState<string[]>(['pm-kisan', 'ayushman-bharat']);
  const [savedIds, setSavedIds] = useState<string[]>(['pm-kisan']);
  const [citizenAge, setCitizenAge] = useState('28');
  const [citizenIncome, setCitizenIncome] = useState('180000');

  const filteredSchemes = GOVERNMENT_SCHEMES.filter((scheme) => {
    const matchesCategory = selectedCategory === 'All' || scheme.category === selectedCategory;
    const matchesSearch =
      scheme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scheme.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const comparedSchemes = GOVERNMENT_SCHEMES.filter((s) => compareIds.includes(s.id));

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const toggleSaved = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const savedSchemes = GOVERNMENT_SCHEMES.filter((s) => savedIds.includes(s.id));

  if (showWelcome) {
    return <WelcomeScreen onGetStarted={() => setShowWelcome(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-neutral-900 flex justify-center">
      {/* Mobile App Container */}
      <div className="w-full max-w-md bg-[#F8F7F4] min-h-screen shadow-2xl flex flex-col relative border-x border-neutral-200/80">
        {/* Top App Bar - Black & Gold */}
        <header className="sticky top-0 z-20 bg-[#111111] text-white px-4 py-3.5 shadow-md border-b border-[#D4AF37]/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight leading-tight text-white">
                  {APP_CONFIG.appName}
                </h1>
                <p className="text-[11px] text-neutral-300">{APP_CONFIG.tagline}</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold bg-[#D4AF37] text-[#111111] px-2.5 py-1 rounded-full">
              App ID: {APP_CONFIG.appId}
            </span>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 py-4 pb-24 space-y-4">
          {activeTab === 'home' && (
            <HomeScreen
              schemes={GOVERNMENT_SCHEMES}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onNavigate={setActiveTab}
              onToggleCompare={toggleCompare}
              compareIds={compareIds}
            />
          )}

          {activeTab === 'schemes' && (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search government schemes..."
                  className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-neutral-200 bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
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

              <div className="space-y-3">
                {filteredSchemes.map((scheme: GovernmentScheme) => {
                  const isSelected = compareIds.includes(scheme.id);
                  return (
                    <div
                      key={scheme.id}
                      className="rounded-2xl border border-neutral-200/90 p-4 bg-white shadow-sm space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-[#9A7B1C] bg-[#FEF6DC] px-2.5 py-0.5 rounded-md">
                            {scheme.category}
                          </span>
                          <h2 className="text-base font-bold text-neutral-900 mt-1">{scheme.name}</h2>
                        </div>
                        <button
                          onClick={() => toggleCompare(scheme.id)}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition ${
                            isSelected
                              ? 'bg-[#111111] text-[#D4AF37] border-[#111111]'
                              : 'bg-white text-neutral-900 border-neutral-300 hover:border-[#D4AF37] hover:bg-[#FEF6DC]/50'
                          }`}
                        >
                          {isSelected ? 'Selected' : '+ Compare'}
                        </button>
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed">{scheme.summary}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-xs">
                        <span className="font-bold text-neutral-900">
                          Up to ₹{scheme.maxBenefitAmount.toLocaleString('en-IN')}
                        </span>
                        <span className="text-neutral-500 font-medium">{scheme.benefitType}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {activeTab === 'compare' && (
            <div className="space-y-3">
              <div className="bg-[#111111] text-white border border-[#D4AF37]/30 rounded-2xl p-4">
                <h2 className="text-sm font-bold text-[#D4AF37]">Side-by-Side Comparison</h2>
                <p className="text-xs text-neutral-300 mt-0.5">
                  Comparing {comparedSchemes.length} selected scheme(s). Select up to 3 from Explore.
                </p>
              </div>
              {comparedSchemes.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  No schemes selected. Tap &quot;+ Compare&quot; on any scheme in Explore.
                </p>
              ) : (
                <div className="space-y-3">
                  {comparedSchemes.map((scheme) => (
                    <div key={scheme.id} className="rounded-2xl border border-slate-200 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm text-slate-900">{scheme.shortName}</h3>
                        <span className="text-xs font-semibold text-emerald-700">
                          ₹{scheme.maxBenefitAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                        <div>
                          <span className="text-slate-400 block">Age Limit</span>
                          {scheme.eligibility.minAge}–{scheme.eligibility.maxAge} yrs
                        </div>
                        <div>
                          <span className="text-slate-400 block">Max Income</span>
                          ₹{scheme.eligibility.maxAnnualIncome.toLocaleString('en-IN')}
                        </div>
                        <div>
                          <span className="text-slate-400 block">Processing</span>
                          ~{scheme.processingDays} days
                        </div>
                        <div>
                          <span className="text-slate-400 block">Type</span>
                          {scheme.benefitType}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="space-y-3">
              <div className="bg-[#111111] text-white border border-[#D4AF37]/30 rounded-2xl p-4">
                <h2 className="text-sm font-bold text-[#D4AF37]">Saved Schemes</h2>
                <p className="text-xs text-neutral-300 mt-0.5">
                  {savedSchemes.length} scheme(s) bookmarked for quick access.
                </p>
              </div>
              {savedSchemes.length === 0 ? (
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center text-xs text-neutral-500">
                  No saved schemes yet. Tap the bookmark icon on any scheme to save it here.
                </div>
              ) : (
                savedSchemes.map((scheme) => (
                  <div
                    key={scheme.id}
                    className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-[#9A7B1C] bg-[#FEF6DC] px-2 py-0.5 rounded-md">
                        {scheme.category}
                      </span>
                      <h3 className="text-sm font-bold text-neutral-900 mt-1">{scheme.name}</h3>
                      <p className="text-xs text-neutral-500">
                        Up to ₹{scheme.maxBenefitAmount.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleSaved(scheme.id)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#FEF6DC] text-[#9A7B1C] border border-[#D4AF37]/40"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-3">
              <div className="bg-[#111111] text-white border border-[#D4AF37]/30 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] flex items-center justify-center">
                  <User className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Citizen Profile</h2>
                  <p className="text-xs text-neutral-300">Personalize scheme eligibility</p>
                </div>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-3 shadow-sm">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    value={citizenAge}
                    onChange={(e) => setCitizenAge(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    Annual Household Income (₹)
                  </label>
                  <input
                    type="number"
                    value={citizenIncome}
                    onChange={(e) => setCitizenIncome(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
                <div className="pt-1 flex items-center gap-2 text-xs text-neutral-600">
                  <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                  <span>
                    SavedLocally • {savedIds.length} saved, {compareIds.length} comparing
                  </span>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Bottom Mobile Navigation */}
        <nav className="sticky bottom-0 z-20 bg-white border-t border-neutral-200 px-2 py-2 grid grid-cols-5 gap-1">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'schemes', label: 'Schemes', icon: FileText },
            { id: 'compare', label: 'Compare', icon: GitCompare },
            { id: 'saved', label: 'Saved', icon: Bookmark },
            { id: 'profile', label: 'Profile', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as MobileTab)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#111111] text-[#D4AF37]'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default App;
