import React, { useState } from 'react';
import {
  AlertTriangle,
  Bandage,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Compass,
  Copy,
  Droplets,
  Flame,
  HeartPulse,
  MapPin,
  PhoneCall,
  Radio,
  Search,
  ShieldAlert,
  Siren,
  ThermometerSun,
  Wind,
  Zap,
} from 'lucide-react';
import { SITES } from '../data/seedData';

type ResourceTab = 'first-aid' | 'emergency' | 'evacuation';

interface FirstAidGuide {
  id: string;
  title: string;
  urgency: 'Critical' | 'High' | 'Standard';
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  steps: string[];
  avoid: string;
}

const FIRST_AID_GUIDES: FirstAidGuide[] = [
  {
    id: 'fa-cpr',
    title: 'Cardiac Arrest — CPR & AED',
    urgency: 'Critical',
    icon: HeartPulse,
    tone: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    steps: [
      'Check responsiveness and normal breathing; shout for help and call 911 immediately.',
      'Send a responder to retrieve the nearest lobby AED unit (Radio CH-4 Medical).',
      'Begin chest compressions center of chest: 100–120/min, 2 inches (5 cm) deep, full recoil.',
      'Apply AED pads as soon as it arrives, follow voice prompts, and clear patient during shock.',
    ],
    avoid: 'Do not stop compressions for more than 10 seconds except during AED analysis.',
  },
  {
    id: 'fa-bleed',
    title: 'Severe Bleeding & Lacerations',
    urgency: 'Critical',
    icon: Bandage,
    tone: 'bg-red-500/10 text-red-600 dark:text-red-400',
    steps: [
      'Put on disposable nitrile gloves from the nearest first-aid station.',
      'Apply firm, direct pressure with sterile gauze directly over the wound.',
      'If blood soaks through, stack additional dressings on top and keep pressing.',
      'Elevate the limb if no fracture is suspected; use a tourniquet only for life-threatening limb bleeds.',
    ],
    avoid: 'Do not remove soaked gauze directly from the wound — it disrupts clotting.',
  },
  {
    id: 'fa-burns',
    title: 'Thermal Burns & Chemical Splashes',
    urgency: 'High',
    icon: Flame,
    tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    steps: [
      'Remove the source safely; for chemical splashes, brush off dry powders first.',
      'Flush thermal burns with cool running water for 10–20 minutes (eyewash for 15 min minimum).',
      'Remove tight jewelry or non-stuck clothing near the affected area before swelling.',
      'Cover loosely with a sterile, non-stick dressing and seek occupational medical review.',
    ],
    avoid: 'Do not apply ice, butter, grease, or pop intact blisters.',
  },
  {
    id: 'fa-choking',
    title: 'Choking — Airway Obstruction',
    urgency: 'Critical',
    icon: Wind,
    tone: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    steps: [
      'Ask “Are you choking?” — if they cannot speak, cough forcefully, or breathe, act immediately.',
      'Deliver 5 firm back blows between the shoulder blades using the heel of your hand.',
      'If still blocked, perform 5 abdominal thrusts (just above the navel, inward and upward).',
      'Alternate 5 back blows and 5 thrusts until cleared; start CPR if person becomes unresponsive.',
    ],
    avoid: 'Do not perform blind finger sweeps inside the mouth.',
  },
  {
    id: 'fa-chemical',
    title: 'Eye Exposure & Chemical Inhalation',
    urgency: 'High',
    icon: Droplets,
    tone: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    steps: [
      'Move the affected worker to fresh air immediately for any vapor or dust inhalation.',
      'Guide to the nearest eyewash station and hold eyelids open under steady flush for 15+ minutes.',
      'Retrieve the chemical’s Safety Data Sheet (SDS) to accompany the worker to EMS.',
      'Monitor breathing and keep the worker calm and seated until medical personnel take over.',
    ],
    avoid: 'Do not let the person rub their eyes or re-enter the exposed zone.',
  },
  {
    id: 'fa-heat',
    title: 'Heat Exhaustion & Fainting',
    urgency: 'Standard',
    icon: ThermometerSun,
    tone: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    steps: [
      'Relocate the worker to a shaded, air-conditioned break area immediately.',
      'Loosen heavy PPE and apply cool wet cloths to the neck, wrists, and armpits.',
      'Provide small sips of cool water or electrolyte drink if fully alert and not vomiting.',
      'Call 911 immediately if confusion, slurred speech, or hot dry skin appears (heat stroke).',
    ],
    avoid: 'Do not force fluids into anyone who is drowsy, confused, or unconscious.',
  },
];

const EMERGENCY_INSTRUCTIONS = [
  {
    id: 'em-fire',
    title: 'Fire, Smoke or Explosion',
    channel: 'CH-1 EMERGENCY',
    icon: Flame,
    tone: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    steps: [
      'Pull the nearest red fire alarm station and announce location clearly on Radio CH-1.',
      'Fight small incipient fires ONLY if trained, backed by an exit, and extinguisher is right type.',
      'Close doors behind you to slow smoke spread; never use elevators.',
      'Evacuate via the nearest green exit route to your assigned Muster Point.',
    ],
  },
  {
    id: 'em-spill',
    title: 'Hazardous Chemical / Oil Spill',
    channel: 'CH-3 FIRE / HAZMAT',
    icon: ShieldAlert,
    tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    steps: [
      'Alert nearby personnel and stop all ignition sources or hot work immediately.',
      'Isolate the area upwind and place barricades around the spill perimeter.',
      'Deploy absorbent booms from the HazMat spill cart to protect floor & storm drains.',
      'Contact Fire Marshal on CH-3 with SDS name, estimated volume, and wind direction.',
    ],
  },
  {
    id: 'em-elec',
    title: 'Electrical Fault / Arc-Flash',
    channel: 'CH-2 EHS',
    icon: Zap,
    tone: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    steps: [
      'Do NOT touch anyone still in contact with an energized source.',
      'Hit the nearest Emergency Stop (E-Stop) or main disconnect if safely accessible.',
      'Keep non-essential staff at least 15 ft clear of damaged HV cabinets.',
      'Await NFPA 70E authorized electrician verification of zero energy before re-entry.',
    ],
  },
  {
    id: 'em-med',
    title: 'Medical Emergency / Trauma',
    channel: 'CH-4 MEDICAL',
    icon: HeartPulse,
    tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    steps: [
      'Call 911 and notify Site Emergency Desk on CH-4 Medical immediately.',
      'Bring the nearest AED unit and trauma kit; begin first aid within your training.',
      'Station a gate escort at the main entrance to guide paramedics straight to the patient.',
      'Clear aisles and keep bystanders away to protect privacy and EMS access.',
    ],
  },
];

const MUSTER_POINTS = [
  { siteId: 'austin', primary: 'North Courtyard Flagpole (Zone A)', secondary: 'West Employee Lot (Zone B)', warden: 'Elena Vance', estTime: '3m 45s' },
  { siteId: 'houston', primary: 'East Gate Perimeter Lawn', secondary: 'South Security Plaza', warden: 'Marcus Thorne', estTime: '4m 15s' },
  { siteId: 'denver', primary: 'Front Visitor Lot Island', secondary: 'Building C Loading Apron', warden: 'Priya Nair', estTime: '2m 30s' },
  { siteId: 'detroit', primary: 'Main Avenue Assembly Shelter', secondary: 'East Maintenance Lot', warden: 'David Kowalski', estTime: '4m 00s' },
];

const EVAC_STEPS = [
  { num: '01', title: 'Stop Work Immediately', detail: 'Pause machinery, hit E-Stop if safe, and leave tools & personal belongings behind.' },
  { num: '02', title: 'Follow Green Exit Signage', detail: 'Move briskly — do not run. Stay low if smoke is present and never use elevators.' },
  { num: '03', title: 'Assist Visitors & Contractors', detail: 'Floor wardens sweep restrooms/break rooms and escort anyone needing mobility support.' },
  { num: '04', title: 'Assemble & Complete Headcount', detail: 'Report to your site Muster Point and check in with your supervisor for roll call.' },
  { num: '05', title: 'Await Official All-Clear', detail: 'Do NOT re-enter the building until the Fire Marshal or EHS Lead announces all-clear.' },
];

const EVAC_CHECKLIST_KEY = 'safora-evac-readiness-v1';
const DEFAULT_EVAC_CHECKS = [
  { id: 'ec1', label: 'Primary and secondary exit doors clear of pallets or carts', done: true },
  { id: 'ec2', label: 'Illuminated exit signs & emergency battery lights tested', done: true },
  { id: 'ec3', label: 'Floor warden vests and laminated roster clipboards stocked', done: false },
  { id: 'ec4', label: 'Muster point signage visible from all exit walkways', done: true },
  { id: 'ec5', label: 'Visitor sign-in tablet accessible for accurate headcount', done: false },
];

export const SafetyResourcesView: React.FC = () => {
  const [tab, setTab] = useState<ResourceTab>('first-aid');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);
  const [evacChecks, setEvacChecks] = useState(() => {
    try {
      const raw = localStorage.getItem(EVAC_CHECKLIST_KEY);
      if (raw) return JSON.parse(raw) as typeof DEFAULT_EVAC_CHECKS;
    } catch {
      // ignore
    }
    return DEFAULT_EVAC_CHECKS;
  });

  const copyHotline = () => {
    navigator.clipboard?.writeText('+1 (800) 555-0199');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const toggleEvacCheck = (id: string) => {
    const next = evacChecks.map((c) => (c.id === id ? { ...c, done: !c.done } : c));
    setEvacChecks(next);
    try {
      localStorage.setItem(EVAC_CHECKLIST_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const q = search.trim().toLowerCase();
  const filteredFirstAid = FIRST_AID_GUIDES.filter(
    (g) =>
      !q ||
      g.title.toLowerCase().includes(q) ||
      g.steps.some((s) => s.toLowerCase().includes(q))
  );
  const filteredEmergency = EMERGENCY_INSTRUCTIONS.filter(
    (em) =>
      !q ||
      em.title.toLowerCase().includes(q) ||
      em.steps.some((s) => s.toLowerCase().includes(q))
  );
  const evacDone = evacChecks.filter((c) => c.done).length;
  const evacPct = Math.round((evacDone / evacChecks.length) * 100);

  return (
    <div className="space-y-6">
      {/* Hero Emergency Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-500/20 px-3 py-1 text-xs font-bold text-brand-300">
            <BookOpen className="h-3.5 w-3.5" /> Safety Resources Hub
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            First Aid, Emergency & Evacuation Guides
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Instant reference playbooks for workplace first aid awareness, emergency instructions,
            and site-specific evacuation procedures.
          </p>
        </div>

        <button
          onClick={copyHotline}
          className="flex shrink-0 items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-left backdrop-blur-sm transition hover:bg-white/20"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/25 text-rose-300">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
              24/7 Emergency Desk
            </p>
            <p className="text-base font-extrabold tabular-nums">+1 (800) 555-0199</p>
          </div>
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-slate-300" />}
        </button>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {(
            [
              { id: 'first-aid', label: 'First Aid Awareness', icon: HeartPulse },
              { id: 'emergency', label: 'Emergency Instructions', icon: Siren },
              { id: 'evacuation', label: 'Evacuation Guidance', icon: Compass },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? 'bg-brand-600 text-white shadow-sm dark:bg-brand-500 dark:text-slate-950'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {tab !== 'evacuation' && (
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search procedures or steps..."
              className="safora-input py-2 pl-9 text-xs"
            />
          </div>
        )}
      </div>

      {/* TAB 1: First Aid Awareness */}
      {tab === 'first-aid' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredFirstAid.map((guide) => {
            const Icon = guide.icon;
            const urgencyCls =
              guide.urgency === 'Critical'
                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                : guide.urgency === 'High'
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'bg-sky-500/15 text-sky-700 dark:text-sky-300';
            return (
              <div key={guide.id} className="safora-card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${guide.tone}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {guide.title}
                    </h2>
                  </div>
                  <span className={`safora-badge shrink-0 ${urgencyCls}`}>{guide.urgency}</span>
                </div>

                <ol className="mt-4 flex-1 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {guide.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-[11px] font-extrabold text-brand-700 dark:text-brand-300">
                        {idx + 1}
                      </span>
                      <span className="leading-snug">{step}</span>
                    </li>
                  ))}
                </ol>

                <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200/70 bg-rose-50/70 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    <strong className="font-bold">Caution:</strong> {guide.avoid}
                  </span>
                </div>
              </div>
            );
          })}
          {filteredFirstAid.length === 0 && (
            <p className="safora-card col-span-full py-10 text-center text-sm text-slate-400">
              No first aid guides match "{search}".
            </p>
          )}
        </div>
      )}

      {/* TAB 2: Emergency Instructions */}
      {tab === 'emergency' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredEmergency.map((em) => {
            const Icon = em.icon;
            return (
              <div key={em.id} className="safora-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${em.tone}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {em.title}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <Radio className="h-3 w-3 text-brand-500" /> {em.channel}
                  </span>
                </div>

                <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {em.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {i + 1}
                      </span>
                      <span className="leading-snug">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
          {filteredEmergency.length === 0 && (
            <p className="safora-card col-span-full py-10 text-center text-sm text-slate-400">
              No emergency instructions match "{search}".
            </p>
          )}
        </div>
      )}

      {/* TAB 3: Evacuation Guidance */}
      {tab === 'evacuation' && (
        <div className="space-y-6">
          {/* 5-Step Evacuation Sequence */}
          <div className="safora-card p-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              5-Step Safe Evacuation Procedure
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Standard sequence whenever a building alarm or Radio CH-1 evacuation order sounds.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-5">
              {EVAC_STEPS.map((s) => (
                <div
                  key={s.num}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <span className="font-mono text-xs font-extrabold text-brand-600 dark:text-brand-400">
                    STEP {s.num}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {s.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Muster Points Table */}
            <div className="safora-card overflow-hidden xl:col-span-2">
              <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <MapPin className="h-4 w-4 text-brand-500" />
                  Site Muster Points & Wardens
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                      <th className="px-5 py-3.5">Site</th>
                      <th className="px-5 py-3.5">Primary Assembly</th>
                      <th className="px-5 py-3.5">Secondary Backup</th>
                      <th className="px-5 py-3.5">Target Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {MUSTER_POINTS.map((mp) => {
                      const site = SITES.find((s) => s.id === mp.siteId);
                      return (
                        <tr key={mp.siteId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900 dark:text-white">{site?.name}</p>
                            <p className="text-xs text-slate-500">Warden: {mp.warden}</p>
                          </td>
                          <td className="px-5 py-4 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            {mp.primary}
                          </td>
                          <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                            {mp.secondary}
                          </td>
                          <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                            {mp.estTime}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Interactive Evacuation Route Check */}
            <div className="safora-card flex flex-col p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Route Readiness Check
                </h2>
                <span className="text-sm font-extrabold tabular-nums text-brand-600 dark:text-brand-400">
                  {evacPct}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    evacPct === 100 ? 'bg-emerald-500' : 'bg-brand-500'
                  }`}
                  style={{ width: `${evacPct}%` }}
                />
              </div>
              <div className="mt-4 space-y-2">
                {evacChecks.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => toggleEvacCheck(item.id)}
                    className="flex w-full items-start gap-2.5 rounded-xl border border-slate-100 px-3 py-2 text-left text-xs transition hover:border-brand-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                  >
                    {item.done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                    )}
                    <span className={item.done ? 'text-slate-400 line-through' : 'font-medium text-slate-700 dark:text-slate-200'}>
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
