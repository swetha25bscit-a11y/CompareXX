import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Plus,
  Scale,
  ShieldAlert,
  TrendingDown,
} from 'lucide-react';
import { CapaAction, ControlType, Hazard, Severity, SiteId } from '../types/safety';
import { SITES } from '../data/seedData';
import { Modal } from '../components/ui/Badges';
import {
  PriorityLevel,
  computePriority,
  generateId,
  getSiteName,
  riskLabel,
  riskScore,
} from '../utils/helpers';

interface RiskAssessmentViewProps {
  hazards: Hazard[];
  siteFilter: SiteId;
  isAdmin: boolean;
  onAddHazard: (hazard: Hazard) => void;
  onEscalateCapa: (action: CapaAction) => void;
}

const LIKELIHOOD_OPTIONS = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost Certain'];
const SEVERITY_OPTIONS = ['Negligible', 'Minor', 'Moderate', 'Major', 'Catastrophic'];

export const RiskAssessmentView: React.FC<RiskAssessmentViewProps> = ({
  hazards,
  siteFilter,
  isAdmin,
  onAddHazard,
  onEscalateCapa,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<'all' | PriorityLevel>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Live assessment form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Operations / Process');
  const [siteId, setSiteId] = useState<Exclude<SiteId, 'all'>>('austin');
  const [area, setArea] = useState('');
  const [likelihood, setLikelihood] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [severity, setSeverity] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [controlType, setControlType] = useState<ControlType>('Engineering');
  const [controls, setControls] = useState('');

  const assessed = useMemo(() => {
    return hazards
      .filter((h) => siteFilter === 'all' || h.siteId === siteFilter)
      .map((h) => {
        const inherent = riskScore(h.likelihood, h.severity);
        const residual = riskScore(h.residualLikelihood, h.residualSeverity);
        const sevMeta = riskLabel(inherent);
        const prioMeta = computePriority(inherent);
        const reduction = inherent > 0 ? Math.round(((inherent - residual) / inherent) * 100) : 0;
        return { ...h, inherent, residual, sevMeta, prioMeta, reduction };
      })
      .sort((a, b) => b.inherent - a.inherent);
  }, [hazards, siteFilter]);

  const filtered = assessed.filter(
    (item) => priorityFilter === 'all' || item.prioMeta.level === priorityFilter
  );

  const counts = {
    'P1 Urgent': assessed.filter((a) => a.prioMeta.level === 'P1 Urgent').length,
    'P2 High': assessed.filter((a) => a.prioMeta.level === 'P2 High').length,
    'P3 Medium': assessed.filter((a) => a.prioMeta.level === 'P3 Medium').length,
    'P4 Low': assessed.filter((a) => a.prioMeta.level === 'P4 Low').length,
  };

  const liveInherent = riskScore(likelihood, severity);
  const liveSev = riskLabel(liveInherent);
  const livePrio = computePriority(liveInherent);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddHazard({
      id: generateId('HAZ'),
      title: title.trim(),
      category,
      siteId,
      area: area.trim() || 'Primary Zone',
      likelihood,
      severity,
      residualLikelihood: Math.max(1, likelihood - 2) as 1 | 2 | 3 | 4 | 5,
      residualSeverity: Math.max(1, severity - 1) as 1 | 2 | 3 | 4 | 5,
      controlType,
      controls: controls.trim() || 'Control measures pending verification.',
      owner: 'Elena Vance',
      lastReviewed: new Date().toISOString().slice(0, 10),
    });
    setTitle('');
    setArea('');
    setControls('');
    setModalOpen(false);
  };

  const escalateToCapa = (item: (typeof assessed)[number]) => {
    const dueDays =
      item.prioMeta.level === 'P1 Urgent'
        ? 1
        : item.prioMeta.level === 'P2 High'
        ? 2
        : item.prioMeta.level === 'P3 Medium'
        ? 7
        : 30;
    const due = new Date(Date.now() + dueDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    onEscalateCapa({
      id: generateId('CAPA'),
      title: `Mitigate ${item.prioMeta.level} risk: ${item.title}`,
      description: `Control plan (${item.controlType}): ${item.controls}`,
      sourceRef: item.id,
      siteId: item.siteId,
      owner: item.owner,
      priority: item.sevMeta.label as Severity,
      status: 'Open',
      dueDate: due,
      createdAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Risk Assessment & Priority Matrix
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Score operational hazards by likelihood and severity to assign P1–P4 response priorities and SLAs.
          </p>
        </div>
        {isAdmin && (
          <button onClick={() => setModalOpen(true)} className="safora-btn-primary">
            <Plus className="h-4 w-4" /> New Risk Assessment
          </button>
        )}
      </div>

      {/* Priority Summary Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {(
          [
            { level: 'P1 Urgent', sla: 'Immediate (<4h)', accent: 'border-rose-500/30 bg-rose-500/5 text-rose-700 dark:text-rose-300' },
            { level: 'P2 High', sla: 'Action within 24h', accent: 'border-orange-500/30 bg-orange-500/5 text-orange-700 dark:text-orange-300' },
            { level: 'P3 Medium', sla: 'Action within 7d', accent: 'border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-300' },
            { level: 'P4 Low', sla: 'Action within 30d', accent: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300' },
          ] as const
        ).map((card) => (
          <button
            key={card.level}
            onClick={() =>
              setPriorityFilter(priorityFilter === card.level ? 'all' : card.level)
            }
            className={`safora-card border p-5 text-left transition hover:scale-[1.01] ${
              priorityFilter === card.level ? card.accent + ' ring-2 ring-brand-500/30' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.level}
              </span>
              <Scale className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {counts[card.level]}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="h-3 w-3" /> {card.sla}
            </p>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'P1 Urgent', 'P2 High', 'P3 Medium', 'P4 Low'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setPriorityFilter(tab)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              priorityFilter === tab
                ? 'bg-brand-600 text-white dark:bg-brand-500 dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {tab === 'all' ? 'All Priorities' : tab}
          </button>
        ))}
      </div>

      {/* Ranked Risk Assessment Table */}
      <div className="safora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">Risk & Location</th>
                <th className="px-5 py-3.5">Score (L × S)</th>
                <th className="px-5 py-3.5">Severity</th>
                <th className="px-5 py-3.5">Priority & SLA</th>
                <th className="px-5 py-3.5">Risk Reduction</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      <span className="font-mono font-bold text-slate-400">{item.id}</span> ·{' '}
                      {getSiteName(item.siteId)} ({item.area})
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                    {item.likelihood} × {item.severity} ={' '}
                    <span className="text-sm text-slate-900 dark:text-white">{item.inherent}</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className={`safora-badge ${item.sevMeta.colorClass}`}>
                      {item.sevMeta.label}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${item.prioMeta.colorClass}`}>
                      {item.prioMeta.level}
                    </span>
                    <p className="mt-1 text-[11px] text-slate-500">{item.prioMeta.sla}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <TrendingDown className="h-3.5 w-3.5" />
                      {item.inherent} <ArrowRight className="h-3 w-3 text-slate-400" /> {item.residual} (-{item.reduction}%)
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    {isAdmin ? (
                      <button
                        onClick={() => escalateToCapa(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-500" /> Create CAPA
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Admin only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Risk Assessment Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Risk Assessment"
        subtitle="Severity and priority levels are computed automatically as you adjust Likelihood and Severity."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="safora-label">Risk / Activity Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., High-voltage switchgear maintenance"
              className="safora-input"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="safora-label">Site</label>
              <select
                value={siteId}
                onChange={(e) => setSiteId(e.target.value as Exclude<SiteId, 'all'>)}
                className="safora-input"
              >
                {SITES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="safora-label">Area / Zone</label>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Substation East"
                className="safora-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="safora-label">Likelihood (1–5)</label>
              <select
                value={likelihood}
                onChange={(e) => setLikelihood(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                className="safora-input"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} — {LIKELIHOOD_OPTIONS[n - 1]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="safora-label">Severity (1–5)</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                className="safora-input"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} — {SEVERITY_OPTIONS[n - 1]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="safora-label">Control Type</label>
              <select
                value={controlType}
                onChange={(e) => setControlType(e.target.value as ControlType)}
                className="safora-input"
              >
                <option>Elimination</option>
                <option>Substitution</option>
                <option>Engineering</option>
                <option>Administrative</option>
                <option>PPE</option>
              </select>
            </div>
          </div>

          {/* Live Calculated Output Card */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-center dark:border-slate-700 dark:bg-slate-800/60">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Risk Score</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{liveInherent} / 25</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Severity</p>
              <span className={`safora-badge mt-1.5 ${liveSev.colorClass}`}>{liveSev.label}</span>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Priority & SLA</p>
              <span className={`mt-1.5 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${livePrio.colorClass}`}>
                {livePrio.level}
              </span>
              <p className="mt-0.5 text-[10px] text-slate-500">{livePrio.sla}</p>
            </div>
          </div>

          <div>
            <label className="safora-label">Mitigation Controls</label>
            <textarea
              rows={2}
              value={controls}
              onChange={(e) => setControls(e.target.value)}
              placeholder="Document engineering controls, interlocks, procedures, or PPE..."
              className="safora-input"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="safora-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Save Risk Assessment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
