import React from 'react';
import { CheckCircle2, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { SafetyAsset, SiteId } from '../types/safety';
import { StatusBadge } from '../components/ui/Badges';
import { getSiteName } from '../utils/helpers';

interface AssetsViewProps {
  assets: SafetyAsset[];
  siteFilter: SiteId;
  onInspectAsset: (id: string) => void;
}

export const AssetsView: React.FC<AssetsViewProps> = ({
  assets,
  siteFilter,
  onInspectAsset,
}) => {
  const filtered = assets.filter((a) => siteFilter === 'all' || a.siteId === siteFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Safety Equipment & Assets
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Monitor extinguishers, gas monitors, fall-protection harnesses, AEDs, and spill carts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((asset) => (
          <div key={asset.id} className="safora-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
                  <Wrench className="h-5 w-5" />
                </div>
                <StatusBadge status={asset.status} />
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                {asset.name}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-slate-400">
                SN: {asset.serialNumber} · {asset.category}
              </p>

              <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>{getSiteName(asset.siteId)} — {asset.location}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span>Last Check: {asset.lastInspection}</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Next: {asset.nextInspection}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                onClick={() => onInspectAsset(asset.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {asset.status === 'Operational' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-500" />
                )}
                Log Inspection Passed
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
