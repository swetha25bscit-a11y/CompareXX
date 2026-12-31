import React, { useState, useEffect } from 'react';
import {
  Home,
  FileText,
  GitCompare,
  Bookmark,
  User,
  ShieldCheck,
  Bell,
  CheckCircle2,
} from 'lucide-react';
import { APP_CONFIG } from './config/appConfig';
import { GOVERNMENT_SCHEMES } from './data/schemesData';
import { GovernmentScheme, SchemeCategory, CitizenProfile } from './types/scheme';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeScreen } from './components/HomeScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { PersonalInfoForm } from './components/PersonalInfoForm';
import { SchemeListingScreen } from './components/SchemeListingScreen';
import { SchemeDetailsScreen } from './components/SchemeDetailsScreen';
import { ComparisonScreen } from './components/ComparisonScreen';
import { NotificationsScreen, AppNotification } from './components/NotificationsScreen';

type MobileTab = 'home' | 'schemes' | 'compare' | 'saved' | 'profile';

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

export function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState<MobileTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SchemeCategory | 'All'>('All');
  const [selectedScheme, setSelectedScheme] = useState<GovernmentScheme | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'n1',
      title: 'PM-KISAN e-KYC Reminder',
      message: 'Complete your e-KYC before the next installment cycle to avoid payment delays.',
      type: 'Saved Update',
      date: 'Today',
      read: false,
    },
    {
      id: 'n2',
      title: 'NSP Scholarship Window Open',
      message: 'Submit your bonafide student certificate and income proof on scholarships.gov.in.',
      type: 'Application Reminder',
      date: '2 days ago',
      read: false,
    },
    {
      id: 'n3',
      title: 'Ayushman Bharat Card Verification',
      message: 'Keep your Aadhaar and Ration Card ready when visiting an empanelled hospital.',
      type: 'Application Reminder',
      date: '5 days ago',
      read: true,
    },
  ]);
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('comparex_compare_ids');
      return stored ? JSON.parse(stored) : ['pm-kisan', 'ayushman-bharat'];
    } catch {
      return ['pm-kisan', 'ayushman-bharat'];
    }
  });
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('comparex_saved_schemes');
      return stored ? JSON.parse(stored) : ['pm-kisan'];
    } catch {
      return ['pm-kisan'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('comparex_saved_schemes', JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);
  const [citizenProfile, setCitizenProfile] = useState<CitizenProfile>(() => {
    try {
      const stored = localStorage.getItem('comparex_citizen_profile');
      return stored
        ? JSON.parse(stored)
        : {
            name: '',
            age: 28,
            gender: 'Prefer not to say',
            occupation: '',
            annualIncome: 180000,
            state: '',
            district: '',
          };
    } catch {
      return {
        name: '',
        age: 28,
        gender: 'Prefer not to say',
        occupation: '',
        annualIncome: 180000,
        state: '',
        district: '',
      };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('comparex_compare_ids', JSON.stringify(compareIds));
    } catch {
      // ignore storage errors
    }
  }, [compareIds]);

  useEffect(() => {
    try {
      localStorage.setItem('comparex_citizen_profile', JSON.stringify(citizenProfile));
    } catch {
      // ignore storage errors
    }
  }, [citizenProfile]);

  const filteredSchemes = GOVERNMENT_SCHEMES.filter((scheme) => {
    const matchesCategory = selectedCategory === 'All' || scheme.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      scheme.name.toLowerCase().includes(q) ||
      scheme.shortName.toLowerCase().includes(q) ||
      scheme.category.toLowerCase().includes(q) ||
      scheme.ministry.toLowerCase().includes(q) ||
      scheme.benefitType.toLowerCase().includes(q) ||
      scheme.summary.toLowerCase().includes(q);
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

  const handleTabChange = (tab: MobileTab) => {
    setSelectedScheme(null);
    setShowNotifications(false);
    setActiveTab(tab);
  };

  if (showWelcome) {
    return <WelcomeScreen onGetStarted={() => setShowWelcome(false)} />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#F8F7F4] text-neutral-900 flex justify-center">
      {/* Mobile App Container */}
      <div className="w-full max-w-md bg-[#F8F7F4] min-h-[100dvh] shadow-2xl flex flex-col relative border-x border-neutral-200/80">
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
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowNotifications((prev) => !prev)}
                aria-label="Notifications"
                className="relative p-2 rounded-xl bg-white/10 text-[#D4AF37] hover:bg-white/20 transition"
              >
                <Bell className="w-4 h-4" />
                {notifications.some((n) => !n.read) && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D4AF37] text-[#111111] text-[10px] font-extrabold flex items-center justify-center">
                    {notifications.filter((n) => !n.read).length}
                  </span>
                )}
              </button>
              <span className="text-[11px] font-semibold bg-[#D4AF37] text-[#111111] px-2.5 py-1 rounded-full">
                App ID: {APP_CONFIG.appId}
              </span>
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 py-4 pb-24 space-y-4">
          {showNotifications ? (
            <NotificationsScreen
              notifications={notifications}
              onMarkRead={(id) =>
                setNotifications((prev) =>
                  prev.map((n) => (n.id === id ? { ...n, read: true } : n))
                )
              }
              onDelete={(id) =>
                setNotifications((prev) => prev.filter((n) => n.id !== id))
              }
              onClearAll={() => setNotifications([])}
              onBack={() => setShowNotifications(false)}
            />
          ) : selectedScheme ? (
            <SchemeDetailsScreen
              scheme={selectedScheme}
              isCompared={compareIds.includes(selectedScheme.id)}
              onBack={() => setSelectedScheme(null)}
              onToggleCompare={toggleCompare}
            />
          ) : (
            <>
              {activeTab === 'home' && (
            <HomeScreen
              schemes={GOVERNMENT_SCHEMES}
              profile={citizenProfile}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onNavigate={setActiveTab}
              onToggleCompare={toggleCompare}
              onViewDetails={(scheme) => setSelectedScheme(scheme)}
              compareIds={compareIds}
            />
          )}

          {activeTab === 'schemes' && (
            <SchemeListingScreen
              schemes={filteredSchemes}
              profile={citizenProfile}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              compareIds={compareIds}
              savedIds={savedIds}
              onToggleCompare={toggleCompare}
              onToggleSaved={toggleSaved}
              onViewDetails={(scheme) => setSelectedScheme(scheme)}
              onCompareNow={() => setActiveTab('compare')}
            />
          )}

          {activeTab === 'compare' && (
            <ComparisonScreen
              schemes={comparedSchemes}
              profile={citizenProfile}
              onSelectSchemes={() => setActiveTab('schemes')}
            />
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
            <div className="space-y-4">
              <ProfileScreen
                profile={citizenProfile}
                onSaveProfile={setCitizenProfile}
                savedCount={savedIds.length}
                compareCount={compareIds.length}
              />
              <PersonalInfoForm
                initialData={{
                  fullName: citizenProfile.name,
                  age: String(citizenProfile.age),
                  annualIncome: String(citizenProfile.annualIncome),
                  state: citizenProfile.state,
                  district: citizenProfile.district,
                }}
                onSubmitValid={(data) => {
                  setCitizenProfile((prev) => ({
                    ...prev,
                    name: data.fullName,
                    age: Number(data.age),
                    annualIncome: Number(data.annualIncome),
                    occupation: data.employmentStatus,
                    state: data.state,
                    district: data.district,
                  }));
                }}
              />
            </div>
          )}
            </>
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
                onClick={() => handleTabChange(tab.id as MobileTab)}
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
