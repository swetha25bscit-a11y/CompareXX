import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Play,
  XCircle,
  MinusCircle,
  MapPin,
  Calendar,
  User,
  Search,
  ShieldAlert,
  Eye,
} from 'lucide-react';
import {
  CapaAction,
  ChecklistItem,
  Inspection,
  InspectionStatus,
  SiteId,
} from '../types/safety';
import { INSPECTION_TEMPLATES, SITES } from '../data/seedData';
import { Modal, StatusBadge } from '../components/ui/Badges';
import { generateId, getSiteName } from '../utils/helpers';

interface InspectionsViewProps {
  inspections: Inspection[];
  siteFilter: SiteId;
  onAdd: (inspection: Inspection) => void;
  onCreateCapa?: (action: CapaAction) => void;
}

export const InspectionsView: React.FC<InspectionsViewProps> = ({
  inspections,
  siteFilter,
  onAdd,
  onCreateCapa,
}) => {
  const [runnerOpen, setRunnerOpen] = useState(false);
  const [activeTemplateId, setActiveTemplateId] = useState<string>(INSPECTION_TEMPLATES[0].id);
  const [siteId, setSiteId] = useState<Exclude<SiteId, 'all'>>('austin');
  const [area, setArea] = useState('Production Floor');
  const [inspector, setInspector] = useState('Elena Vance');
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [autoCreateCapa, setAutoCreateCapa] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InspectionStatus>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'score-desc' | 'score-asc' | 'findings'>('newest');
  const [selected, setSelected] = useState<Inspection | null>(null);

  const filtered = inspections
    .filter((i) => {
      const matchSite = siteFilter === 'all' || i.siteId === siteFilter;
      const matchStatus = statusFilter === 'all' || i.status === statusFilter;
      const matchSearch =
        !search.trim() ||
        i.title.toLowerCase().includes(search.toLowerCase()) ||
        i.id.toLowerCase().includes(search.toLowerCase()) ||
        i.inspector.toLowerCase().includes(search.toLowerCase()) ||
        i.area.toLowerCase().includes(search.toLowerCase());
      return matchSite && matchStatus && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'score-desc') return b.score - a.score;
      if (sortBy === 'score-asc') return a.score - b.score;
      if (sortBy === 'findings') return b.findings - a.findings;
      return b.date.localeCompare(a.date);
    });

  const startInspection = (templateId: string) => {
    const tpl = INSPECTION_TEMPLATES.find((t) => t.id === templateId) ?? INSPECTION_TEMPLATES[0];
    setActiveTemplateId(tpl.id);
    setItems(
      tpl.items.map((it, idx) => ({
        id: `chk-${idx}`,
        label: it.label,
        category: it.category,
        result: 'pending',
      }))
    );
    setAutoCreateCapa(true);
    setRunnerOpen(true);
  };

  const setResult = (id: string, result: ChecklistItem['result']) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, result } : it)));
  };

  const setNote = (id: string, note: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, note } : it)));
  };

  const createCapaFromFinding = (ins: Inspection, item: ChecklistItem) => {
    if (!onCreateCapa) return;
    const due = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    onCreateCapa({
      id: generateId('CAPA'),
      title: `Correct finding: ${item.label}`,
      description: item.note?.trim() || `Failed during ${ins.title} (${ins.area}).`,
      sourceRef: ins.id,
      siteId: ins.siteId,
      owner: ins.inspector,
      priority: ins.score < 75 ? 'High' : 'Medium',
      status: 'Open',
      dueDate: due,
      createdAt: new Date().toISOString().slice(0, 10),
    });
  };

  const scoredItems = items.filter((i) => i.result === 'pass' || i.result === 'fail');
  const passCount = items.filter((i) => i.result === 'pass').length;
  const failCount = items.filter((i) => i.result === 'fail').length;
  const liveScore = scoredItems.length ? Math.round((passCount / scoredItems.length) * 100) : 100;

  const submitInspection = (e: React.FormEvent) => {
    e.preventDefault();
    const tpl = INSPECTION_TEMPLATES.find((t) => t.id === activeTemplateId)!;
    const newIns: Inspection = {
      id: generateId('INS'),
      title: `${tpl.title} — ${area}`,
      template: tpl.title,
      siteId,
      area,
      inspector,
      date: new Date().toISOString().slice(0, 10),
      score: liveScore,
      status: liveScore >= 90 ? 'Passed' : liveScore >= 75 ? 'Action Required' : 'Failed',
      findings: failCount,
      checklist: items,
    };
    onAdd(newIns);

    if (autoCreateCapa && onCreateCapa) {
      items
        .filter((it) => it.result === 'fail')
        .forEach((it) => createCapaFromFinding(newIns, it));
    }

    setRunnerOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Safety Inspections & Corrective Actions
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Run standardized inspection forms, score site walks live, and automatically generate corrective actions (CAPAs) for failed checks.
          </p>
        </div>
        <button
          onClick={() => startInspection(INSPECTION_TEMPLATES[0].id)}
          className="safora-btn-primary"
        >
          <Play className="h-4 w-4" /> Start Inspection
        </button>
      </div>

      {/* Template Cards */}
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Inspection Form Library
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {INSPECTION_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="safora-card flex flex-col justify-between p-5 hover:border-brand-300 dark:hover:border-brand-600/50"
            >
              <div>
                <span className="inline-flex rounded-lg bg-brand-50 px-2 py-1 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  {tpl.category}
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {tpl.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {tpl.items.length} standardized verification checks
                </p>
              </div>
              <button
                onClick={() => startInspection(tpl.id)}
                className="safora-btn-secondary mt-4 w-full py-2 text-xs"
              >
                <ClipboardCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                Run Form
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="safora-card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inspection ID, title, area, or inspector..."
            className="safora-input pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | InspectionStatus)}
          className="safora-input w-auto py-2 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="Passed">Passed</option>
          <option value="Action Required">Action Required</option>
          <option value="Failed">Failed</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as 'newest' | 'score-desc' | 'score-asc' | 'findings')
          }
          className="safora-input w-auto py-2 text-xs font-semibold"
          aria-label="Sort inspections"
        >
          <option value="newest">Sort: Newest</option>
          <option value="score-desc">Score: High → Low</option>
          <option value="score-asc">Score: Low → High</option>
          <option value="findings">Most Findings</option>
        </select>
      </div>

      {/* Completed Inspections Table */}
      <div className="safora-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Inspection History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Inspection</th>
                <th className="px-5 py-3.5">Site / Area</th>
                <th className="px-5 py-3.5">Inspector</th>
                <th className="px-5 py-3.5">Score</th>
                <th className="px-5 py-3.5">Findings</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((ins) => (
                <tr
                  key={ins.id}
                  onClick={() => setSelected(ins)}
                  className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-bold text-slate-500">
                    {ins.id}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{ins.title}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3 w-3" /> {ins.date}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {getSiteName(ins.siteId)}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3 w-3" /> {ins.area}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {ins.inspector}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-16 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className={`h-full rounded-full ${
                            ins.score >= 90
                              ? 'bg-emerald-500'
                              : ins.score >= 75
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${ins.score}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                        {ins.score}%
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {ins.findings} {ins.findings === 1 ? 'finding' : 'findings'}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge status={ins.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(ins);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sm text-slate-400">
                    No inspections match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspection Details & Finding → CAPA Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? 'Inspection Details'}
        subtitle={
          selected
            ? `${selected.id} · ${getSiteName(selected.siteId)} (${selected.area}) · Score ${selected.score}%`
            : undefined
        }
        maxWidth="max-w-2xl"
      >
        {selected && (
          <div className="space-y-3">
            {selected.checklist.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center dark:border-slate-800"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {item.result === 'pass' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : item.result === 'fail' ? (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                    ) : (
                      <MinusCircle className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className="text-sm font-medium text-slate-900 dark:text-white">
                      {item.label}
                    </span>
                  </div>
                  {item.note && (
                    <p className="mt-1 pl-6 text-xs text-rose-600 dark:text-rose-400">
                      Finding: {item.note}
                    </p>
                  )}
                </div>
                {item.result === 'fail' && onCreateCapa && (
                  <button
                    onClick={() => createCapaFromFinding(selected, item)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-500/25 dark:text-amber-300"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" /> Create CAPA
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Interactive Checklist Runner */}
      <Modal
        open={runnerOpen}
        onClose={() => setRunnerOpen(false)}
        title={INSPECTION_TEMPLATES.find((t) => t.id === activeTemplateId)?.title ?? 'Inspection'}
        subtitle="Mark each verification item as Pass, Fail, or N/A to auto-compute the compliance score."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={submitInspection} className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
              <input value={area} onChange={(e) => setArea(e.target.value)} className="safora-input" />
            </div>
            <div>
              <label className="safora-label">Inspector</label>
              <input
                value={inspector}
                onChange={(e) => setInspector(e.target.value)}
                className="safora-input"
              />
            </div>
          </div>

          {/* Live Score Bar */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Live Compliance Score · {passCount} Passed · {failCount} Failed
            </div>
            <span
              className={`text-lg font-extrabold tabular-nums ${
                liveScore >= 90
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : liveScore >= 75
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {liveScore}%
            </span>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {item.category}
                    </span>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {item.label}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setResult(item.id, 'pass')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                        item.result === 'pass'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Pass
                    </button>
                    <button
                      type="button"
                      onClick={() => setResult(item.id, 'fail')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                        item.result === 'fail'
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Fail
                    </button>
                    <button
                      type="button"
                      onClick={() => setResult(item.id, 'na')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                        item.result === 'na'
                          ? 'bg-slate-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <MinusCircle className="h-3.5 w-3.5" /> N/A
                    </button>
                  </div>
                </div>
                {item.result === 'fail' && (
                  <input
                    value={item.note ?? ''}
                    onChange={(e) => setNote(item.id, e.target.value)}
                    placeholder="Add corrective observation or finding note..."
                    className="safora-input mt-2.5 text-xs"
                  />
                )}
              </div>
            ))}
          </div>

          {onCreateCapa && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3.5 py-2.5 text-xs font-semibold text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
              <input
                type="checkbox"
                checked={autoCreateCapa}
                onChange={(e) => setAutoCreateCapa(e.target.checked)}
                className="h-4 w-4 rounded border-amber-300 text-brand-600 focus:ring-brand-500"
              />
              Auto-generate Corrective Actions (CAPA) for all failed findings ({failCount})
            </label>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setRunnerOpen(false)} className="safora-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Complete & Save Audit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
