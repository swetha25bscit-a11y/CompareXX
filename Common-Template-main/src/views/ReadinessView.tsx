import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  Plus,
  RotateCcw,
  TrendingUp,
  Award,
  AlertTriangle,
  ListChecks,
} from 'lucide-react';
import { ReadinessAssessment, ReadinessDomainScore, SiteId } from '../types/safety';
import { SITES } from '../data/seedData';
import { KpiCard, Modal } from '../components/ui/Badges';
import { generateId, getSiteName } from '../utils/helpers';

interface ReadinessViewProps {
  assessments: ReadinessAssessment[];
  siteFilter: SiteId;
  darkMode: boolean;
  onAdd: (assessment: ReadinessAssessment) => void;
}

const DEFAULT_DOMAINS = [
  'Policies & SOPs',
  'Equipment & Guards',
  'Workforce Competency',
  'Emergency Response',
  'PTW & LOTO',
];

function computeGrade(score: number): ReadinessAssessment['grade'] {
  if (score >= 90) return 'Ready';
  if (score >= 75) return 'Conditional';
  return 'Not Ready';
}

const CHECKLIST_STORAGE_KEY = 'safora-readiness-checklists-v1';

interface ReadinessChecklistItem {
  id: string;
  label: string;
  category: string;
  done: boolean;
}

interface ReadinessChecklist {
  id: string;
  title: string;
  subtitle: string;
  items: ReadinessChecklistItem[];
}

const DEFAULT_CHECKLISTS: ReadinessChecklist[] = [
  {
    id: 'rcl-pssr',
    title: 'Pre-Startup Safety Review (PSSR)',
    subtitle: 'Confirm equipment, guards, and procedures before energizing lines.',
    items: [
      { id: 'p1', label: 'All machine guards and E-stop interlocks verified active', category: 'Equipment', done: true },
      { id: 'p2', label: 'LOTO zero-energy tags cleared by authorized supervisor', category: 'LOTO', done: true },
      { id: 'p3', label: 'Safety data sheets (SDS) posted at point of use', category: 'HazMat', done: true },
      { id: 'p4', label: 'Operators briefed on startup SOP and emergency shutdown', category: 'Training', done: false },
      { id: 'p5', label: 'Spill containment and eyewash stations unobstructed', category: 'Emergency', done: true },
      { id: 'p6', label: 'Final EHS startup sign-off logged in permit register', category: 'Sign-off', done: false },
    ],
  },
  {
    id: 'rcl-iso',
    title: 'ISO 45001 Audit Day Readiness',
    subtitle: 'Document control and floor compliance verification before auditors arrive.',
    items: [
      { id: 'i1', label: 'OSHA 300 logs and incident records reconciled', category: 'Docs', done: true },
      { id: 'i2', label: 'Hazard & 5×5 Risk Register reviewed within last 30 days', category: 'Risk', done: true },
      { id: 'i3', label: 'High-priority CAPAs include photographic closure proof', category: 'CAPA', done: false },
      { id: 'i4', label: 'Calibration tags verified on all portable gas monitors', category: 'Assets', done: true },
      { id: 'i5', label: 'Training matrix shows zero overdue critical certs', category: 'Training', done: false },
      { id: 'i6', label: 'Emergency muster map legible at every exit door', category: 'Emergency', done: true },
    ],
  },
  {
    id: 'rcl-turnaround',
    title: 'Emergency Turnaround Readiness',
    subtitle: 'Rapid-response verification for high-risk maintenance windows.',
    items: [
      { id: 't1', label: 'Primary radio channels (CH-1 to CH-4) battery & range tested', category: 'Comms', done: true },
      { id: 't2', label: 'Standby rescue team briefed on confined space entry plan', category: 'Rescue', done: true },
      { id: 't3', label: 'Hot work fire watches assigned with charged extinguishers', category: 'Fire', done: true },
      { id: 't4', label: 'AED pads unexpired and lobby unit status indicator green', category: 'Medical', done: true },
      { id: 't5', label: 'Contractor orientation and PPE sign-in sheets complete', category: 'People', done: true },
      { id: 't6', label: 'Post-turnaround debrief meeting scheduled on calendar', category: 'Review', done: true },
    ],
  },
];

function loadChecklists(): ReadinessChecklist[] {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ReadinessChecklist[];
  } catch {
    // ignore
  }
  return DEFAULT_CHECKLISTS;
}

export const ReadinessView: React.FC<ReadinessViewProps> = ({
  assessments,
  siteFilter,
  darkMode,
  onAdd,
}) => {
  const [activeTab, setActiveTab] = useState<'scores' | 'checklists'>('scores');
  const [checklists, setChecklists] = useState<ReadinessChecklist[]>(loadChecklists);
  const [newItemText, setNewItemText] = useState<Record<string, string>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [siteId, setSiteId] = useState<Exclude<SiteId, 'all'>>('austin');
  const [assessor, setAssessor] = useState('Elena Vance');
  const [notes, setNotes] = useState('');
  const [domainScores, setDomainScores] = useState<ReadinessDomainScore[]>(
    DEFAULT_DOMAINS.map((domain) => ({ domain, score: 85 }))
  );

  const scoped = assessments.filter((a) => siteFilter === 'all' || a.siteId === siteFilter);

  const avgScore = scoped.length
    ? Math.round(scoped.reduce((sum, a) => sum + a.overallScore, 0) / scoped.length)
    : 0;
  const readyCount = scoped.filter((a) => a.grade === 'Ready').length;
  const conditionalCount = scoped.filter((a) => a.grade === 'Conditional').length;

  const chartData = useMemo(
    () =>
      [...scoped]
        .reverse()
        .map((a) => ({
          label: a.date.slice(5),
          title: a.title,
          score: a.overallScore,
        })),
    [scoped]
  );

  const liveOverall = Math.round(
    domainScores.reduce((sum, d) => sum + d.score, 0) / domainScores.length
  );
  const liveGrade = computeGrade(liveOverall);

  const setScore = (domain: string, value: number) => {
    setDomainScores((prev) =>
      prev.map((d) => (d.domain === domain ? { ...d, score: value } : d))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: generateId('RDY'),
      title: title.trim(),
      siteId,
      assessor: assessor.trim() || 'Safety Lead',
      date: new Date().toISOString().slice(0, 10),
      overallScore: liveOverall,
      grade: liveGrade,
      domains: domainScores,
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setNotes('');
    setModalOpen(false);
  };

  const saveChecklists = (next: ReadinessChecklist[]) => {
    setChecklists(next);
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleChecklistItem = (listId: string, itemId: string) => {
    saveChecklists(
      checklists.map((cl) =>
        cl.id === listId
          ? {
              ...cl,
              items: cl.items.map((it) =>
                it.id === itemId ? { ...it, done: !it.done } : it
              ),
            }
          : cl
      )
    );
  };

  const resetChecklist = (listId: string) => {
    saveChecklists(
      checklists.map((cl) =>
        cl.id === listId
          ? { ...cl, items: cl.items.map((it) => ({ ...it, done: false })) }
          : cl
      )
    );
  };

  const addChecklistItem = (listId: string) => {
    const text = (newItemText[listId] ?? '').trim();
    if (!text) return;
    saveChecklists(
      checklists.map((cl) =>
        cl.id === listId
          ? {
              ...cl,
              items: [
                ...cl.items,
                { id: `custom-${Date.now()}`, label: text, category: 'Custom', done: false },
              ],
            }
          : cl
      )
    );
    setNewItemText((prev) => ({ ...prev, [listId]: '' }));
  };

  const gradeBadge = (grade: ReadinessAssessment['grade']) => {
    if (grade === 'Ready')
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-500/25';
    if (grade === 'Conditional')
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-inset ring-amber-500/25';
    return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-inset ring-rose-500/25';
  };

  const gridStroke = darkMode ? '#1e293b' : '#e2e8f0';
  const axisTick = { fill: darkMode ? '#94a3b8' : '#64748b', fontSize: 12 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Readiness Assessment & Score Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Evaluate operational safety readiness across 5 core domains and track score progression over time.
          </p>
        </div>
        <button onClick={() => setModalOpen(true)} className="safora-btn-primary">
          <Plus className="h-4 w-4" /> New Assessment
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
        <button
          onClick={() => setActiveTab('scores')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
            activeTab === 'scores'
              ? 'bg-brand-600 text-white dark:bg-brand-500 dark:text-slate-950'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <TrendingUp className="h-3.5 w-3.5" /> Score Tracking
        </button>
        <button
          onClick={() => setActiveTab('checklists')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
            activeTab === 'checklists'
              ? 'bg-brand-600 text-white dark:bg-brand-500 dark:text-slate-950'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <ListChecks className="h-3.5 w-3.5" /> Interactive Checklists
        </button>
      </div>

      {activeTab === 'checklists' ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          {checklists.map((cl) => {
            const doneCount = cl.items.filter((i) => i.done).length;
            const total = cl.items.length;
            const pct = total ? Math.round((doneCount / total) * 100) : 0;
            const status =
              pct === 100
                ? { label: 'Complete', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' }
                : pct > 0
                ? { label: 'In Progress', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' }
                : { label: 'Not Started', cls: 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300' };

            return (
              <div key={cl.id} className="safora-card flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {cl.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {cl.subtitle}
                    </p>
                  </div>
                  <span className={`safora-badge shrink-0 ${status.cls}`}>{status.label}</span>
                </div>

                {/* Live Completion Bar */}
                <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-600 dark:text-slate-300">
                      {doneCount} / {total} completed
                    </span>
                    <span className="text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {pct}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct === 100 ? 'bg-emerald-500' : pct > 0 ? 'bg-brand-500' : 'bg-slate-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Interactive Items */}
                <div className="mt-4 flex-1 space-y-2">
                  {cl.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => toggleChecklistItem(cl.id, item.id)}
                      className="flex w-full items-start gap-2.5 rounded-xl border border-slate-100 px-3 py-2 text-left text-xs transition hover:border-brand-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                    >
                      {item.done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                      )}
                      <div className="min-w-0 flex-1">
                        <span
                          className={`block font-medium ${
                            item.done
                              ? 'text-slate-400 line-through'
                              : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {item.category}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Add custom item + Reset */}
                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <input
                    value={newItemText[cl.id] ?? ''}
                    onChange={(e) =>
                      setNewItemText((prev) => ({ ...prev, [cl.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addChecklistItem(cl.id);
                      }
                    }}
                    placeholder="Add custom check..."
                    className="safora-input py-1.5 text-xs"
                  />
                  <button
                    onClick={() => addChecklistItem(cl.id)}
                    className="shrink-0 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700 dark:bg-brand-500 dark:text-slate-950"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => resetChecklist(cl.id)}
                    title="Reset checklist"
                    className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="Average Readiness Score"
          value={`${avgScore}%`}
          subtitle={`across ${scoped.length} assessments`}
          icon={<Award className="h-5 w-5" />}
          accent="brand"
        />
        <KpiCard
          title="Ready Sites / Runs"
          value={readyCount}
          subtitle="scored 90% or higher"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="sky"
        />
        <KpiCard
          title="Conditional / Needs Work"
          value={conditionalCount}
          subtitle="require follow-up items"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {/* Score Progression Chart */}
      <div className="safora-card p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <TrendingUp className="h-4 w-4 text-brand-500" />
              Readiness Score Progression
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Historical overall scores compared against the 90% Ready threshold
            </p>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
              <YAxis domain={[50, 100]} tick={axisTick} axisLine={false} tickLine={false} />
              <ReferenceLine y={90} stroke="#10b981" strokeDasharray="4 4" strokeWidth={1.5} />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
                  backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                  fontSize: '12px',
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                name="Readiness %"
                stroke="#219b7b"
                strokeWidth={3}
                dot={{ r: 5, fill: '#219b7b' }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Assessment History Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {scoped.map((a) => (
          <div key={a.id} className="safora-card flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{a.id}</span>
                  <span className={`safora-badge ${gradeBadge(a.grade)}`}>{a.grade}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {a.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {getSiteName(a.siteId)} · {a.assessor} · {a.date}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {a.overallScore}%
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Overall
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
              {a.domains.map((d) => (
                <div key={d.domain}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600 dark:text-slate-300">{d.domain}</span>
                    <span className="tabular-nums text-slate-900 dark:text-white">{d.score}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full ${
                        d.score >= 90
                          ? 'bg-emerald-500'
                          : d.score >= 75
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${d.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {a.notes && (
              <p className="mt-3 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ClipboardList className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                {a.notes}
              </p>
            )}
          </div>
        ))}
      </div>
        </>
      )}

      {/* New Assessment Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Run Readiness Assessment"
        subtitle="Score each safety domain (0–100%) to compute the overall readiness rating."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="safora-label">Assessment Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Q1 Startup Readiness Verification"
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
              <label className="safora-label">Assessor</label>
              <input value={assessor} onChange={(e) => setAssessor(e.target.value)} className="safora-input" />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-700">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Live Calculated Score
              </span>
              <div className="flex items-center gap-2">
                <span className={`safora-badge ${gradeBadge(liveGrade)}`}>{liveGrade}</span>
                <span className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {liveOverall}%
                </span>
              </div>
            </div>
            {domainScores.map((d) => (
              <div key={d.domain}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-200">{d.domain}</span>
                  <span className="tabular-nums text-brand-700 dark:text-brand-300">{d.score}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={d.score}
                  onChange={(e) => setScore(d.domain, Number(e.target.value))}
                  className="mt-1 h-2 w-full cursor-pointer accent-brand-600"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="safora-label">Notes & Action Summary</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key blockers or sign-off observations..."
              className="safora-input"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="safora-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Save Assessment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
