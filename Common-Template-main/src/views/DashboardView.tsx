import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ReferenceLine,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  FileKey2,
  ShieldCheck,
  TrendingDown,
  Clock,
  Plus,
  Target,
  Award,
  Wrench,
  GraduationCap,
  Building2,
} from 'lucide-react';
import { ModuleId, SaforaState, SiteId } from '../types/safety';
import { SITES, TREND_DATA } from '../data/seedData';
import { KpiCard, SeverityBadge, StatusBadge } from '../components/ui/Badges';
import { getSiteShort } from '../utils/helpers';

interface DashboardViewProps {
  state: SaforaState;
  siteFilter: SiteId;
  onNavigate: (module: ModuleId) => void;
  onOpenReportModal: () => void;
  darkMode: boolean;
}

type TimeRange = '3M' | '6M' | '12M';

const PIE_COLORS = ['#147d64', '#0ea5e9', '#f59e0b', '#f43f5e', '#8b5cf6', '#64748b'];

const ProgressRing: React.FC<{
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
}> = ({ value, size = 104, stroke = 9, color = '#219b7b', label }) => {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-white/15"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 600ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-extrabold tabular-nums text-white">{Math.round(clamped)}%</span>
        {label && <span className="text-[9px] font-bold uppercase tracking-wider text-brand-200">{label}</span>}
      </div>
    </div>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  siteFilter,
  onNavigate,
  onOpenReportModal,
  darkMode,
}) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('12M');

  const incidents = state.incidents.filter((i) => siteFilter === 'all' || i.siteId === siteFilter);
  const permits = state.permits.filter((p) => siteFilter === 'all' || p.siteId === siteFilter);
  const capa = state.capa.filter((c) => siteFilter === 'all' || c.siteId === siteFilter);
  const inspections = state.inspections.filter((i) => siteFilter === 'all' || i.siteId === siteFilter);
  const training = state.training.filter((t) => siteFilter === 'all' || t.siteId === siteFilter);
  const assets = state.assets.filter((a) => siteFilter === 'all' || a.siteId === siteFilter);

  const openIncidents = incidents.filter((i) => i.status !== 'Closed').length;
  const activePermits = permits.filter((p) => p.status === 'Active').length;
  const pendingPermits = permits.filter((p) => p.status === 'Pending').length;

  const avgAuditNum = inspections.length
    ? inspections.reduce((acc, i) => acc + i.score, 0) / inspections.length
    : 96;
  const avgScore = avgAuditNum.toFixed(1);

  const capaClosedPct = capa.length
    ? Math.round((capa.filter((c) => c.status === 'Closed').length / capa.length) * 100)
    : 100;
  const capaActivePct = capa.length
    ? Math.round(
        (capa.filter((c) => c.status === 'Closed' || c.status === 'Verification').length / capa.length) * 100
      )
    : 100;

  const trainingValidPct = training.length
    ? Math.round((training.filter((t) => t.status === 'Valid').length / training.length) * 100)
    : 100;

  const assetReadyPct = assets.length
    ? Math.round((assets.filter((a) => a.status === 'Operational').length / assets.length) * 100)
    : 100;

  const inspectionPassPct = inspections.length
    ? Math.round((inspections.filter((i) => i.status === 'Passed').length / inspections.length) * 100)
    : 100;

  const overallReadiness = Math.round(
    avgAuditNum * 0.35 + trainingValidPct * 0.25 + assetReadyPct * 0.2 + inspectionPassPct * 0.2
  );

  const daysSafe =
    siteFilter === 'all'
      ? Math.max(...SITES.map((s) => s.daysSafe))
      : SITES.find((s) => s.id === siteFilter)?.daysSafe ?? 0;

  const trendSlice = useMemo(() => {
    if (timeRange === '3M') return TREND_DATA.slice(-3);
    if (timeRange === '6M') return TREND_DATA.slice(-6);
    return TREND_DATA;
  }, [timeRange]);

  const typeCounts: Record<string, number> = {};
  incidents.forEach((i) => {
    typeCounts[i.type] = (typeCounts[i.type] || 0) + 1;
  });
  const pieData = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));

  const siteComplianceData = SITES.map((s) => ({
    name: s.location.split(',')[0],
    compliance: s.compliance,
    daysSafe: s.daysSafe,
  }));

  const progressStats = [
    {
      label: 'Inspection Pass Rate',
      value: inspectionPassPct,
      detail: `${inspections.filter((i) => i.status === 'Passed').length}/${inspections.length} passed`,
      bar: 'bg-emerald-500',
      icon: ClipboardCheck,
      module: 'inspections' as ModuleId,
    },
    {
      label: 'Workforce Certifications',
      value: trainingValidPct,
      detail: `${training.filter((t) => t.status === 'Valid').length}/${training.length} valid`,
      bar: 'bg-sky-500',
      icon: GraduationCap,
      module: 'training' as ModuleId,
    },
    {
      label: 'Safety Asset Readiness',
      value: assetReadyPct,
      detail: `${assets.filter((a) => a.status === 'Operational').length}/${assets.length} operational`,
      bar: 'bg-violet-500',
      icon: Wrench,
      module: 'assets' as ModuleId,
    },
    {
      label: 'CAPA Verification & Closure',
      value: capaActivePct,
      detail: `${capa.filter((c) => c.status === 'Closed' || c.status === 'Verification').length}/${capa.length} verified/closed`,
      bar: 'bg-amber-500',
      icon: CheckCircle2,
      module: 'capa' as ModuleId,
    },
  ];

  const goals = [
    {
      title: 'Zero Recordable LTI Streak',
      current: `${daysSafe} / 365 days`,
      pct: Math.min(100, Math.round((daysSafe / 365) * 100)),
      status: daysSafe >= 200 ? 'On Track' : 'In Progress',
      tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    },
    {
      title: 'Audit Compliance Target (95%)',
      current: `${avgScore}% avg`,
      pct: Math.min(100, Math.round(avgAuditNum)),
      status: avgAuditNum >= 95 ? 'Achieved' : 'Close',
      tone:
        avgAuditNum >= 95
          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    },
    {
      title: 'Monthly Floor Walks Completed',
      current: `${trendSlice[trendSlice.length - 1]?.inspections ?? 82} / 80`,
      pct: 100,
      status: 'Ahead',
      tone: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    },
    {
      title: 'CAPA Action Closure Goal',
      current: `${capaClosedPct}% closed`,
      pct: capaClosedPct,
      status: capaClosedPct >= 75 ? 'On Track' : 'Attention',
      tone:
        capaClosedPct >= 75
          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    },
  ];

  const gridStroke = darkMode ? '#1e293b' : '#e2e8f0';
  const axisTick = { fill: darkMode ? '#94a3b8' : '#64748b', fontSize: 12 };

  return (
    <div className="space-y-6">
      {/* Hero Banner with Live Readiness Ring */}
      <div className="relative overflow-hidden rounded-2xl border border-brand-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-brand-950 p-6 text-white shadow-soft sm:p-7">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              All Safety Systems Nominal
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Safora Safety & Progress Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Live operational readiness across{' '}
              <span className="font-semibold text-white">
                {siteFilter === 'all'
                  ? '4 industrial sites (1,133 workers)'
                  : SITES.find((s) => s.id === siteFilter)?.name}
              </span>
              . Track safety trends, compliance progress, and open actions in real time.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={onOpenReportModal}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-brand-400"
              >
                <Plus className="h-4 w-4" /> Log Event
              </button>
              <button
                onClick={() => onNavigate('inspections')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <ClipboardCheck className="h-4 w-4" /> Start Audit
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3.5 backdrop-blur-sm">
              <ProgressRing value={overallReadiness} label="Ready" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-300">
                  Safety Index
                </p>
                <p className="mt-0.5 text-sm font-semibold text-white">
                  {overallReadiness >= 85 ? 'Strong Readiness' : 'Needs Focus'}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-300">
                  <Award className="h-3.5 w-3.5 text-amber-400" />
                  {daysSafe} days LTI-free
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="TRIR Rate"
          value="0.42"
          trend="-18%"
          trendPositive={true}
          subtitle="vs. 0.51 last quarter"
          icon={<TrendingDown className="h-5 w-5" />}
          accent="brand"
        />
        <KpiCard
          title="Open Incidents"
          value={openIncidents}
          trend={`${incidents.filter((i) => i.severity === 'Critical' && i.status !== 'Closed').length} critical`}
          trendPositive={openIncidents === 0}
          subtitle="awaiting closure"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="rose"
        />
        <KpiCard
          title="Audit Score Avg"
          value={`${avgScore}%`}
          trend="+2.4%"
          trendPositive={true}
          subtitle="across recent walks"
          icon={<ShieldCheck className="h-5 w-5" />}
          accent="sky"
        />
        <KpiCard
          title="Active Permits"
          value={activePermits}
          trend={`${pendingPermits} pending`}
          trendPositive={true}
          subtitle="live PTW today"
          icon={<FileKey2 className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {/* Progress Statistics Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Program Readiness Bars */}
        <div className="safora-card p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Safety Program Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time completion rates computed directly from active Safora records
              </p>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              {overallReadiness}% Overall
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {progressStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <button
                  key={stat.label}
                  onClick={() => onNavigate(stat.module)}
                  className="group rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-left transition hover:border-brand-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-brand-600/50 dark:hover:bg-slate-800/70"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                      <Icon className="h-4 w-4 text-slate-400 group-hover:text-brand-500" />
                      {stat.label}
                    </span>
                    <span className="text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {stat.value}%
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/80">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${stat.bar}`}
                      style={{ width: `${stat.value}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {stat.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quarterly Safety Goals */}
        <div className="safora-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-brand-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Quarterly Safety Goals
            </h2>
          </div>
          <div className="space-y-4">
            {goals.map((g) => (
              <div key={g.title}>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-200">
                    {g.title}
                  </p>
                  <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${g.tone}`}>
                    {g.status}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-teal-400 transition-all duration-500"
                    style={{ width: `${g.pct}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{g.current}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Trend Area Chart */}
        <div className="safora-card p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Safety Performance Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Incidents vs. proactive near-miss reporting ({timeRange})
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-3 text-xs font-medium text-slate-500 sm:flex dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Near-Misses
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Incidents
                </span>
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                {(['3M', '6M', '12M'] as TimeRange[]).map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                      timeRange === range
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-brand-300'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSlice} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="nearMissGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#219b7b" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#219b7b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="incidentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    color: darkMode ? '#f8fafc' : '#0f172a',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="nearMiss"
                  name="Near-Misses"
                  stroke="#219b7b"
                  strokeWidth={2.5}
                  fill="url(#nearMissGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="incidents"
                  name="Incidents"
                  stroke="#f43f5e"
                  strokeWidth={2.5}
                  fill="url(#incidentGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Donut with Center Total */}
        <div className="safora-card flex flex-col p-5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Incidents by Type
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Classification distribution for selected scope
            </p>
          </div>
          <div className="relative mt-2 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {incidents.length}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total
              </span>
            </div>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
            {pieData.map((entry, idx) => (
              <div
                key={entry.name}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs dark:bg-slate-800/60"
              >
                <span className="flex items-center gap-1.5 truncate text-slate-600 dark:text-slate-300">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="truncate">{entry.name}</span>
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Site Compliance + Recent Incidents + Open CAPA */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Site Compliance Bar with Target Line */}
        <div className="safora-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Site Compliance Index
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                vs. 95% benchmark target
              </p>
            </div>
            <Building2 className="h-4 w-4 text-slate-400" />
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={siteComplianceData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis domain={[85, 100]} tick={axisTick} axisLine={false} tickLine={false} />
                <ReferenceLine y={95} stroke="#f59e0b" strokeDasharray="4 4" strokeWidth={1.5} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
                    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="compliance" name="Compliance %" fill="#219b7b" radius={[8, 8, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {SITES.map((s) => (
              <div
                key={s.id}
                className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] dark:bg-slate-800/50"
              >
                <p className="font-bold text-slate-800 dark:text-slate-200">{s.location.split(',')[0]}</p>
                <p className="text-slate-500">{s.daysSafe}d safe · {s.workers} staff</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="safora-card flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Events
            </h2>
            <button
              onClick={() => onNavigate('incidents')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {incidents.slice(0, 4).map((inc) => (
              <div
                key={inc.id}
                onClick={() => onNavigate('incidents')}
                className="flex cursor-pointer items-start justify-between gap-3 py-3 transition hover:opacity-80"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-400">{inc.id}</span>
                    <SeverityBadge severity={inc.severity} />
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {inc.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {getSiteShort(inc.siteId)} · {inc.area}
                  </p>
                </div>
                <StatusBadge status={inc.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Priority CAPA Actions */}
        <div className="safora-card flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Priority CAPA Queue
            </h2>
            <button
              onClick={() => onNavigate('capa')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Open board <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {capa
              .filter((c) => c.status !== 'Closed')
              .slice(0, 4)
              .map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigate('capa')}
                  className="cursor-pointer rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-brand-600/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-400">
                      {item.id} · {item.sourceRef}
                    </span>
                    <SeverityBadge severity={item.priority} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Owner: {item.owner}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                      <Clock className="h-3 w-3" /> Due {item.dueDate}
                    </span>
                  </div>
                </div>
              ))}
            {capa.filter((c) => c.status !== 'Closed').length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  All corrective actions closed!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
