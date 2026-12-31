import React, { useState } from 'react';
import {
  Check,
  Copy,
  Flame,
  HeartPulse,
  PhoneCall,
  Radio,
  ShieldAlert,
  Siren,
  Zap,
} from 'lucide-react';
import { EMERGENCY_CONTACTS, EMERGENCY_DRILLS } from '../data/seedData';
import { getSiteName } from '../utils/helpers';

const PROTOCOLS = [
  {
    title: 'Fire & Smoke Evacuation',
    icon: Flame,
    tone: 'text-rose-600 bg-rose-500/10 dark:text-rose-400',
    steps: [
      'Pull nearest fire alarm station & announce on Radio CH-1.',
      'Shut down energized equipment if safe and immediate.',
      'Proceed via green egress routes to Muster Point A or B.',
    ],
  },
  {
    title: 'Chemical / Oil Spill',
    icon: ShieldAlert,
    tone: 'text-amber-600 bg-amber-500/10 dark:text-amber-400',
    steps: [
      'Isolate source and deny entry upwind of vapor zone.',
      'Deploy nearest HazMat spill cart & protect storm drains.',
      'Notify Fire Marshal on CH-3 for disposal classification.',
    ],
  },
  {
    title: 'Medical Emergency / AED',
    icon: HeartPulse,
    tone: 'text-emerald-600 bg-emerald-500/10 dark:text-emerald-400',
    steps: [
      'Call 911 and alert Primary Command on CH-4 Medical.',
      'Retrieve nearest lobby AED unit and first-aid trauma kit.',
      'Assign a spotter at main gate to guide EMS directly.',
    ],
  },
  {
    title: 'Power Outage / Arc-Flash',
    icon: Zap,
    tone: 'text-sky-600 bg-sky-500/10 dark:text-sky-400',
    steps: [
      'Verify emergency backup lighting and E-stop states.',
      'Do NOT approach HV substations without NFPA 70E gear.',
      'Await authorized electrician zero-energy clearance.',
    ],
  },
];

export const EmergencyView: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyPhone = (id: string, phone: string) => {
    navigator.clipboard?.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-500/25 bg-gradient-to-r from-rose-950 via-slate-900 to-slate-900 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300">
            <Siren className="h-3.5 w-3.5" /> Emergency Command Readiness
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight">
            Emergency Response & Drills
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            24/7 response directory, radio dispatch channels, and live evacuation drill metrics.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-right backdrop-blur-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
            24/7 Dispatch Hotline
          </p>
          <p className="mt-0.5 text-xl font-extrabold tabular-nums">+1 (800) 555-0199</p>
        </div>
      </div>

      {/* Contacts */}
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Site Emergency Contacts
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {EMERGENCY_CONTACTS.map((c) => (
            <div key={c.id} className="safora-card flex items-start justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{c.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {c.role} · {getSiteName(c.siteId)}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                    <PhoneCall className="h-3 w-3 text-brand-500" /> {c.phone}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Radio className="h-3 w-3" /> {c.radioChannel}
                  </span>
                </div>
              </div>
              <button
                onClick={() => copyPhone(c.id, c.phone)}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                title="Copy phone number"
              >
                {copiedId === c.id ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Protocols */}
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Quick-Action Response Protocols
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {PROTOCOLS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="safora-card p-5">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${p.tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{p.title}</h3>
                </div>
                <ol className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {p.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </div>

      {/* Drill Log */}
      <div className="safora-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Recent Evacuation & Drill Log
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">Drill</th>
                <th className="px-5 py-3.5">Site</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Participants</th>
                <th className="px-5 py-3.5">Response Time</th>
                <th className="px-5 py-3.5">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {EMERGENCY_DRILLS.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{d.title}</p>
                    <p className="text-xs text-slate-500">{d.notes}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                    {getSiteName(d.siteId)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                    {d.date}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold">
                    {d.participants}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-bold text-brand-600 dark:text-brand-400">
                    {d.evacuationTime}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="safora-badge bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      {d.score}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
