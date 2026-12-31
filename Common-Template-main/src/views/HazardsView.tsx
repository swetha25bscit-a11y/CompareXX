import React, { useState } from 'react';
import { Plus, RotateCcw, ArrowRight, Search, Zap } from 'lucide-react';
import { ControlType, Hazard, SiteId } from '../types/safety';
import { SITES } from '../data/seedData';
import { Modal } from '../components/ui/Badges';
import { generateId, getSiteName, riskLabel, riskScore } from '../utils/helpers';

interface HazardsViewProps {
  hazards: Hazard[];
  siteFilter: SiteId;
  onAdd: (hazard: Hazard) => void;
  isAdmin?: boolean;
}

const LIKELIHOOD_LABELS = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost Certain'];
const SEVERITY_LABELS = ['Negligible', 'Minor', 'Moderate', 'Major', 'Catastrophic'];

const QUICK_HAZARD_TEMPLATES: {
  title: string;
  category: string;
  likelihood: 1 | 2 | 3 | 4 | 5;
  severity: 1 | 2 | 3 | 4 | 5;
  controlType: ControlType;
  controls: string;
}[] = [
  {
    title: 'Hydraulic Oil Leak on Walkway',
    category: 'Mechanical / Stored Energy',
    likelihood: 4,
    severity: 4,
    controlType: 'Engineering',
    controls: 'Deploy spill containment pads, isolate line, inspect hose couplings.',
  },
  {
    title: 'Elevated Tool Drop Hazard',
    category: 'Working at Height',
    likelihood: 3,
    severity: 4,
    controlType: 'Administrative',
    controls: 'Mandatory tool lanyards & barricaded ground drop-zone.',
  },
  {
    title: 'Blind Forklift Corner',
    category: 'Mobile Equipment',
    likelihood: 3,
    severity: 4,
    controlType: 'Engineering',
    controls: 'Install convex mirrors, blue-spot LEDs, and floor crossing strobe.',
  },
  {
    title: 'Unlabeled Arc-Flash Panel',
    category: 'Electrical',
    likelihood: 2,
    severity: 5,
    controlType: 'Engineering',
    controls: 'Restrict access to NFPA 70E certified electricians & relabel panel.',
  },
];

export const HazardsView: React.FC<HazardsViewProps> = ({
  hazards,
  siteFilter,
  onAdd,
  isAdmin = true,
}) => {
  const [selectedCell, setSelectedCell] = useState<{ l: number; s: number } | null>(null);
  const [search, setSearch] = useState('');
  const [controlFilter, setControlFilter] = useState<'all' | ControlType>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Mechanical / Stored Energy');
  const [siteId, setSiteId] = useState<Exclude<SiteId, 'all'>>('austin');
  const [area, setArea] = useState('');
  const [likelihood, setLikelihood] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [severity, setSeverity] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [controlType, setControlType] = useState<ControlType>('Engineering');
  const [controls, setControls] = useState('');

  const applyTemplate = (tpl: (typeof QUICK_HAZARD_TEMPLATES)[number]) => {
    setTitle(tpl.title);
    setCategory(tpl.category);
    setLikelihood(tpl.likelihood);
    setSeverity(tpl.severity);
    setControlType(tpl.controlType);
    setControls(tpl.controls);
    setModalOpen(true);
  };

  const scoped = hazards.filter((h) => siteFilter === 'all' || h.siteId === siteFilter);
  const filtered = scoped.filter((h) => {
    const matchCell = !selectedCell || (h.likelihood === selectedCell.l && h.severity === selectedCell.s);
    const matchSearch =
      !search.trim() ||
      h.title.toLowerCase().includes(search.toLowerCase()) ||
      h.category.toLowerCase().includes(search.toLowerCase()) ||
      h.area.toLowerCase().includes(search.toLowerCase());
    const matchCtrl = controlFilter === 'all' || h.controlType === controlFilter;
    return matchCell && matchSearch && matchCtrl;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: generateId('HAZ'),
      title: title.trim(),
      category,
      siteId,
      area: area.trim() || 'General Zone',
      likelihood,
      severity,
      residualLikelihood: Math.max(1, likelihood - 2) as 1 | 2 | 3 | 4 | 5,
      residualSeverity: Math.max(1, severity - 1) as 1 | 2 | 3 | 4 | 5,
      controlType,
      controls: controls.trim() || 'Standard operational controls applied.',
      owner: 'Elena Vance',
      lastReviewed: new Date().toISOString().slice(0, 10),
    });
    setTitle('');
    setArea('');
    setControls('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Hazard & Risk Register
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Interactive 5×5 likelihood-by-severity risk matrix with hierarchy of controls.
          </p>
        </div>
        {isAdmin ? (
          <button onClick={() => setModalOpen(true)} className="safora-btn-primary">
            <Plus className="h-4 w-4" /> Register Hazard
          </button>
        ) : (
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            View-Only (User Role)
          </span>
        )}
      </div>

      {/* Quick Hazard Identification Templates */}
      {isAdmin && (
        <div className="safora-card p-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            Quick Hazard Identification Templates
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_HAZARD_TEMPLATES.map((tpl) => (
              <button
                key={tpl.title}
                onClick={() => applyTemplate(tpl)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-brand-500/50"
              >
                + {tpl.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Interactive 5x5 Risk Matrix */}
      <div className="safora-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Inherent 5×5 Risk Matrix
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any cell to filter hazards matching that exact likelihood & severity rating.
            </p>
          </div>
          {selectedCell && (
            <button
              onClick={() => setSelectedCell(null)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear filter (L{selectedCell.l} × S{selectedCell.s})
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[540px]">
            <div className="grid grid-cols-6 gap-1.5 text-center text-[11px] font-bold">
              <div className="flex items-end justify-end pb-1 pr-2 text-slate-400">
                L \ S
              </div>
              {[1, 2, 3, 4, 5].map((s) => (
                <div key={s} className="pb-1 text-slate-500 dark:text-slate-400">
                  {s}. {SEVERITY_LABELS[s - 1]}
                </div>
              ))}
              {[5, 4, 3, 2, 1].map((l) => (
                <React.Fragment key={l}>
                  <div className="flex items-center justify-end pr-2 text-right text-slate-500 dark:text-slate-400">
                    {l}. {LIKELIHOOD_LABELS[l - 1]}
                  </div>
                  {[1, 2, 3, 4, 5].map((s) => {
                    const score = riskScore(l, s);
                    const meta = riskLabel(score);
                    const count = scoped.filter((h) => h.likelihood === l && h.severity === s).length;
                    const isSelected = selectedCell?.l === l && selectedCell?.s === s;
                    return (
                      <button
                        key={`${l}-${s}`}
                        onClick={() => setSelectedCell(isSelected ? null : { l, s })}
                        className={`flex h-12 flex-col items-center justify-center rounded-xl transition ${meta.cellClass} ${
                          isSelected ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900' : ''
                        }`}
                      >
                        <span className="text-xs font-extrabold">{score}</span>
                        {count > 0 && (
                          <span className="rounded-full bg-black/25 px-1.5 text-[10px] font-bold text-white">
                            {count} {count === 1 ? 'hazard' : 'hazards'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Search & Control Filter */}
      <div className="safora-card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search identified hazards, categories, or areas..."
            className="safora-input pl-9"
          />
        </div>
        <select
          value={controlFilter}
          onChange={(e) => setControlFilter(e.target.value as 'all' | ControlType)}
          className="safora-input w-auto"
        >
          <option value="all">All Control Types</option>
          <option value="Elimination">Elimination</option>
          <option value="Substitution">Substitution</option>
          <option value="Engineering">Engineering</option>
          <option value="Administrative">Administrative</option>
          <option value="PPE">PPE</option>
        </select>
      </div>

      {/* Hazard Register Table */}
      <div className="safora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Hazard & Area</th>
                <th className="px-5 py-3.5">Inherent → Residual</th>
                <th className="px-5 py-3.5">Control Hierarchy</th>
                <th className="px-5 py-3.5">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((haz) => {
                const inh = riskScore(haz.likelihood, haz.severity);
                const res = riskScore(haz.residualLikelihood, haz.residualSeverity);
                const inhMeta = riskLabel(inh);
                const resMeta = riskLabel(res);
                return (
                  <tr key={haz.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-bold text-slate-500">
                      {haz.id}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{haz.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {haz.category} · {getSiteName(haz.siteId)} ({haz.area})
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="inline-flex items-center gap-2">
                        <span className={`safora-badge ${inhMeta.colorClass}`}>
                          {inh} ({inhMeta.label})
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                        <span className={`safora-badge ${resMeta.colorClass}`}>
                          {res} ({resMeta.label})
                        </span>
                      </div>
                    </td>
                    <td className="max-w-xs px-5 py-4">
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {haz.controlType}
                      </span>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {haz.controls}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{haz.owner}</p>
                      <p className="text-slate-500">Rev. {haz.lastReviewed}</p>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                    No hazards registered at this risk cell.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Hazard Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register New Hazard"
        subtitle="Assess inherent likelihood & severity and define hierarchy controls."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="safora-label">Hazard Description *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Exposed pinch point on conveyor belt #7"
              className="safora-input"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="safora-label">Category</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} className="safora-input" />
            </div>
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
                    {n} — {LIKELIHOOD_LABELS[n - 1]}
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
                    {n} — {SEVERITY_LABELS[n - 1]}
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
          <div>
            <label className="safora-label">Control Measures</label>
            <textarea
              rows={2}
              value={controls}
              onChange={(e) => setControls(e.target.value)}
              placeholder="Detail guards, interlocks, procedures, or PPE required..."
              className="safora-input"
            />
          </div>
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs dark:bg-slate-800/60">
            <span className="font-semibold text-slate-500">Calculated Inherent Risk Score:</span>
            <span className={`safora-badge ${riskLabel(riskScore(likelihood, severity)).colorClass}`}>
              {riskScore(likelihood, severity)} — {riskLabel(riskScore(likelihood, severity)).label}
            </span>
          </div>
          <div className="flex justify-end gap-2.5 pt-1">
            <button type="button" onClick={() => setModalOpen(false)} className="safora-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Add to Register
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
