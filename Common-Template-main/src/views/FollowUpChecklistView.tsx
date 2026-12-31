import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ModuleId, SaforaState, Severity, SiteId } from '../types/safety';
import { AuthSession } from '../utils/auth';
import { getSiteName, riskScore } from '../utils/helpers';
import { KpiCard, SeverityBadge } from '../components/ui/Badges';

type FocusMode = 'role' | 'audit' | 'incident' | 'shift';

interface FollowUpItem {
  id: string;
  title: string;
  reason: string;
  prepAction: string;
  priority: Severity;
  module: ModuleId;
  done: boolean;
  custom?: boolean;
}

interface FollowUpChecklistViewProps {
  state: SaforaState;
  user: AuthSession;
  siteFilter: SiteId;
  onNavigate: (module: ModuleId) => void;
}

function generateRecommendations(
  state: SaforaState,
  user: AuthSession,
  siteFilter: SiteId,
  focus: FocusMode
): FollowUpItem[] {
  const inSite = <T extends { siteId: string }>(arr: T[]) =>
    arr.filter((item) => siteFilter === 'all' || item.siteId === siteFilter);

  const incidents = inSite(state.incidents);
  const permits = inSite(state.permits);
  const hazards = inSite(state.hazards);
  const capa = inSite(state.capa);
  const training = inSite(state.training);
  const assets = inSite(state.assets);
  const readiness = inSite(state.readiness);

  const items: FollowUpItem[] = [];

  const criticalOpen = incidents.filter((i) => i.severity === 'Critical' && i.status !== 'Closed');
  if (criticalOpen.length > 0) {
    items.push({
      id: 'rec-crit-inc',
      title: `Review ${criticalOpen.length} open critical incident${criticalOpen.length === 1 ? '' : 's'} (${criticalOpen[0].id})`,
      reason: `Driven by active critical event at ${getSiteName(criticalOpen[0].siteId)}`,
      prepAction: 'Gather witness notes, lockout tags, and hazard photos before the daily safety huddle.',
      priority: 'Critical',
      module: 'incidents',
      done: false,
    });
  }

  const pendingPermits = permits.filter((p) => p.status === 'Pending');
  if (pendingPermits.length > 0) {
    items.push({
      id: 'rec-ptw-pending',
      title: `Prepare sign-off for ${pendingPermits.length} pending permit${pendingPermits.length === 1 ? '' : 's'} (${pendingPermits[0].id})`,
      reason: `${pendingPermits[0].type} awaiting authorization`,
      prepAction: 'Verify gas test logs, standby rescue roster, and required PPE checklist before approving.',
      priority: 'High',
      module: 'permits',
      done: false,
    });
  }

  const highRisks = hazards.filter((h) => riskScore(h.likelihood, h.severity) >= 15);
  if (highRisks.length > 0) {
    items.push({
      id: 'rec-risk-p1',
      title: `Re-verify controls for ${highRisks.length} P1 Urgent hazard${highRisks.length === 1 ? '' : 's'}`,
      reason: `Highest inherent score: ${riskScore(highRisks[0].likelihood, highRisks[0].severity)}/25`,
      prepAction: 'Confirm engineering barriers, warning decals, and escalation paths are visibly in place.',
      priority: 'High',
      module: 'risk',
      done: false,
    });
  }

  const openCapa = capa.filter((c) => c.status !== 'Closed');
  if (openCapa.length > 0) {
    items.push({
      id: 'rec-capa-queue',
      title: `Follow up on ${openCapa.length} open CAPA corrective action${openCapa.length === 1 ? '' : 's'}`,
      reason: `Next due: ${openCapa[0].dueDate} (${openCapa[0].owner})`,
      prepAction: 'Request completion evidence or photo proof from owners before closing verification stage.',
      priority: openCapa.some((c) => c.priority === 'Critical') ? 'Critical' : 'Medium',
      module: 'capa',
      done: false,
    });
  }

  const overdueTraining = training.filter((t) => t.status === 'Overdue');
  const expiringTraining = training.filter((t) => t.status === 'Expiring Soon');
  if (overdueTraining.length > 0 || expiringTraining.length > 0) {
    items.push({
      id: 'rec-training',
      title: `Address ${overdueTraining.length} overdue & ${expiringTraining.length} expiring certifications`,
      reason: 'Workforce compliance alert',
      prepAction: 'Schedule refresher sessions and restrict high-risk tasks until credentials are renewed.',
      priority: overdueTraining.length > 0 ? 'High' : 'Medium',
      module: 'training',
      done: false,
    });
  }

  const assetIssues = assets.filter((a) => a.status !== 'Operational');
  if (assetIssues.length > 0) {
    items.push({
      id: 'rec-assets',
      title: `Inspect ${assetIssues.length} safety asset${assetIssues.length === 1 ? '' : 's'} flagged Due Soon / Out of Service`,
      reason: `Includes ${assetIssues[0].name}`,
      prepAction: 'Stage replacement tags, calibration cylinders, or backup units prior to inspection.',
      priority: assetIssues.some((a) => a.status === 'Out of Service') ? 'High' : 'Medium',
      module: 'assets',
      done: false,
    });
  }

  const lowReadiness = readiness.filter((r) => r.overallScore < 90);
  if (lowReadiness.length > 0 && (focus === 'audit' || focus === 'role')) {
    items.push({
      id: 'rec-readiness',
      title: `Close readiness gap for ${lowReadiness[0].title} (${lowReadiness[0].overallScore}%)`,
      reason: `Below 90% Ready benchmark at ${getSiteName(lowReadiness[0].siteId)}`,
      prepAction: 'Review the lowest-scoring domain first and complete pre-audit checklist verification.',
      priority: 'Medium',
      module: 'readiness',
      done: false,
    });
  }

  // Focus-specific tailored preparation items
  if (focus === 'audit') {
    items.push({
      id: 'rec-focus-audit',
      title: 'Assemble ISO 45001 & OSHA 300 evidence binder',
      reason: 'Personalized for Site Audit Prep',
      prepAction: 'Export latest Incident, Inspection, and Training CSV summaries and verify signature dates.',
      priority: 'High',
      module: 'reports',
      done: false,
    });
  } else if (focus === 'shift') {
    items.push({
      id: 'rec-focus-shift',
      title: 'Run 5-minute pre-shift toolbox safety briefing',
      reason: 'Personalized for Shift Startup Brief',
      prepAction: 'Share active permits, hot work boundaries, weather/slip hazards, and Radio CH-1 check.',
      priority: 'Low',
      module: 'resources',
      done: false,
    });
  } else if (focus === 'incident') {
    items.push({
      id: 'rec-focus-inc',
      title: 'Verify emergency response kit & eyewash readiness',
      reason: 'Personalized for Incident Follow-Up',
      prepAction: 'Confirm first-aid trauma kit seals, AED green indicator, and updated Muster Point rosters.',
      priority: 'Medium',
      module: 'resources',
      done: false,
    });
  }

  // Role personalization item
  items.push({
    id: 'rec-role-personal',
    title:
      user.accessLevel === 'admin'
        ? `Confirm RBAC & pending approvals for ${user.name}`
        : `Submit daily floor hazard observation as ${user.role}`,
    reason: `Tailored for ${user.accessLevel === 'admin' ? 'Admin' : 'User'} role (${user.role})`,
    prepAction:
      user.accessLevel === 'admin'
        ? 'Check Access Control accounts and sign off any high-severity status transitions.'
        : 'Walk your assigned zone, confirm PPE compliance, and log any near-miss immediately.',
    priority: 'Low',
    module: user.accessLevel === 'admin' ? 'admin' : 'inspections',
    done: false,
  });

  const weight: Record<Severity, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
  return items.sort((a, b) => weight[a.priority] - weight[b.priority]);
}

export const FollowUpChecklistView: React.FC<FollowUpChecklistViewProps> = ({
  state,
  user,
  siteFilter,
  onNavigate,
}) => {
  const storageKey = `safora-followup-${user.userId}`;
  const [focus, setFocus] = useState<FocusMode>('role');
  const [customInput, setCustomInput] = useState('');
  const [customPrep, setCustomPrep] = useState('');

  const generatedDefaults = useMemo(
    () => generateRecommendations(state, user, siteFilter, focus),
    [state, user, siteFilter, focus]
  );

  const [items, setItems] = useState<FollowUpItem[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw) as FollowUpItem[];
    } catch {
      // ignore
    }
    return generatedDefaults;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, storageKey]);

  const regenerate = (nextFocus: FocusMode = focus) => {
    const fresh = generateRecommendations(state, user, siteFilter, nextFocus);
    const customItems = items.filter((i) => i.custom);
    const prevDoneIds = new Set(items.filter((i) => i.done).map((i) => i.id));
    setItems([
      ...fresh.map((f) => ({ ...f, done: prevDoneIds.has(f.id) })),
      ...customItems,
    ]);
  };

  const handleFocusChange = (next: FocusMode) => {
    setFocus(next);
    regenerate(next);
  };

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    setItems((prev) => [
      {
        id: `custom-${Date.now()}`,
        title: customInput.trim(),
        reason: `Added personally by ${user.name}`,
        prepAction: customPrep.trim() || 'Complete preparation step and confirm before sign-off.',
        priority: 'Medium',
        module: 'actions',
        done: false,
        custom: true,
      },
      ...prev,
    ]);
    setCustomInput('');
    setCustomPrep('');
  };

  const resetChecks = () => {
    setItems((prev) => prev.map((it) => ({ ...it, done: false })));
  };

  const doneCount = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
  const criticalLeft = items.filter((i) => !i.done && i.priority === 'Critical').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-bold text-brand-700 dark:text-brand-300">
            <Sparkles className="h-3.5 w-3.5" /> Personalized for {user.name} ({user.role})
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Follow-Up Checklist & Prep Actions
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Auto-generated from live incidents, permits, hazards, training, and readiness gaps in your scope.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={resetChecks} className="safora-btn-secondary text-xs">
            <RotateCcw className="h-3.5 w-3.5" /> Reset Checks
          </button>
          <button onClick={() => regenerate()} className="safora-btn-primary text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Recommendations
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="Checklist Completion"
          value={`${pct}%`}
          subtitle={`${doneCount} of ${items.length} prep actions done`}
          icon={<ClipboardCheck className="h-5 w-5" />}
          accent="brand"
        />
        <KpiCard
          title="Critical Follow-Ups"
          value={criticalLeft}
          subtitle="high-urgency items remaining"
          icon={<Sparkles className="h-5 w-5" />}
          accent="rose"
        />
        <KpiCard
          title="Active Profile"
          value={user.accessLevel === 'admin' ? 'Admin' : 'User'}
          subtitle={`Scope: ${getSiteName(siteFilter)}`}
          icon={<UserCheck className="h-5 w-5" />}
          accent="sky"
        />
      </div>

      {/* Focus Selector + Progress Bar */}
      <div className="safora-card space-y-4 p-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'role', label: 'My Role Focus' },
                { id: 'audit', label: 'Site Audit Prep' },
                { id: 'incident', label: 'Incident Follow-Up' },
                { id: 'shift', label: 'Shift Startup Brief' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleFocusChange(opt.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  focus === opt.id
                    ? 'bg-brand-600 text-white shadow-sm dark:bg-brand-500 dark:text-slate-950'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="text-sm font-extrabold tabular-nums text-brand-600 dark:text-brand-400">
            {doneCount}/{items.length} ({pct}%)
          </span>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              pct === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-brand-500 to-teal-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`safora-card flex flex-col justify-between gap-4 p-4 transition sm:flex-row sm:items-start ${
              item.done ? 'opacity-70' : 'hover:border-brand-300 dark:hover:border-brand-600/50'
            }`}
          >
            <button
              onClick={() => toggleItem(item.id)}
              className="flex flex-1 items-start gap-3 text-left"
            >
              {item.done ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
              ) : (
                <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300 dark:text-slate-600" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-sm font-bold ${
                      item.done
                        ? 'text-slate-400 line-through'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {item.title}
                  </span>
                  <SeverityBadge severity={item.priority} />
                </div>
                <p className="mt-1 text-xs font-semibold text-brand-700 dark:text-brand-300">
                  {item.reason}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-700 dark:text-slate-300">Recommended prep:</strong>{' '}
                  {item.prepAction}
                </p>
              </div>
            </button>

            <button
              onClick={() => onNavigate(item.module)}
              className="inline-flex shrink-0 items-center gap-1 self-end rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 sm:self-center dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Open <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Add Personal Prep Item */}
      <form onSubmit={addCustom} className="safora-card space-y-3 p-5">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Add Personal Follow-Up Item
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_auto]">
          <input
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Follow-up action title..."
            className="safora-input py-2 text-xs"
          />
          <input
            value={customPrep}
            onChange={(e) => setCustomPrep(e.target.value)}
            placeholder="Recommended preparation step (optional)..."
            className="safora-input py-2 text-xs"
          />
          <button type="submit" className="safora-btn-primary py-2 text-xs">
            <Plus className="h-4 w-4" /> Add Item
          </button>
        </div>
      </form>
    </div>
  );
};
