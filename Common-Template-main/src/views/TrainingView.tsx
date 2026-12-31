import React, { useState } from 'react';
import { Award, AlertCircle, Clock, RefreshCw } from 'lucide-react';
import { SiteId, TrainingRecord } from '../types/safety';
import { KpiCard, StatusBadge } from '../components/ui/Badges';
import { getSiteName } from '../utils/helpers';

interface TrainingViewProps {
  records: TrainingRecord[];
  siteFilter: SiteId;
  onRenew: (id: string) => void;
  isAdmin?: boolean;
}

export const TrainingView: React.FC<TrainingViewProps> = ({
  records,
  siteFilter,
  onRenew,
  isAdmin = true,
}) => {
  const [filter, setFilter] = useState<'all' | 'Valid' | 'Expiring Soon' | 'Overdue'>('all');
  const scoped = records.filter((r) => siteFilter === 'all' || r.siteId === siteFilter);
  const filtered = scoped.filter((r) => filter === 'all' || r.status === filter);

  const validCount = scoped.filter((r) => r.status === 'Valid').length;
  const expiringCount = scoped.filter((r) => r.status === 'Expiring Soon').length;
  const overdueCount = scoped.filter((r) => r.status === 'Overdue').length;
  const pct = scoped.length ? Math.round((validCount / scoped.length) * 100) : 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Training & Certifications
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Track workforce safety qualifications, renewal deadlines, and compliance coverage.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="Workforce Certified"
          value={`${pct}%`}
          subtitle={`${validCount} of ${scoped.length} active certs`}
          icon={<Award className="h-5 w-5" />}
          accent="brand"
        />
        <KpiCard
          title="Expiring Within 30d"
          value={expiringCount}
          subtitle="schedule refresher soon"
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
        />
        <KpiCard
          title="Overdue Renewals"
          value={overdueCount}
          subtitle="action required"
          icon={<AlertCircle className="h-5 w-5" />}
          accent="rose"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'Valid', 'Expiring Soon', 'Overdue'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              filter === tab
                ? 'bg-brand-600 text-white dark:bg-brand-500 dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {tab === 'all' ? 'All Records' : tab}
          </button>
        ))}
      </div>

      <div className="safora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-5 py-3.5">Course / Certification</th>
                <th className="px-5 py-3.5">Site</th>
                <th className="px-5 py-3.5">Expiry Date</th>
                <th className="px-5 py-3.5">Progress</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{rec.workerName}</p>
                    <p className="text-xs text-slate-500">{rec.role} · {rec.department}</p>
                  </td>
                  <td className="px-5 py-4 font-medium text-slate-800 dark:text-slate-200">
                    {rec.course}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                    {getSiteName(rec.siteId)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {rec.expiryDate}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className={`h-full rounded-full ${
                            rec.status === 'Valid'
                              ? 'bg-emerald-500'
                              : rec.status === 'Expiring Soon'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${rec.progress}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold tabular-nums">{rec.progress}%</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge status={rec.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    {rec.status !== 'Valid' ? (
                      isAdmin ? (
                        <button
                          onClick={() => onRenew(rec.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700 dark:bg-brand-500 dark:text-slate-950"
                        >
                          <RefreshCw className="h-3 w-3" /> Renew
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">Admin only</span>
                      )
                    ) : (
                      <span className="text-xs font-medium text-slate-400">Up to date</span>
                    )}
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
