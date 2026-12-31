import React from 'react';
import { Download, FileSpreadsheet, FileText, ShieldCheck } from 'lucide-react';
import { SaforaState } from '../types/safety';
import { exportCsv, getSiteName, riskScore } from '../utils/helpers';

interface ReportsViewProps {
  state: SaforaState;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ state }) => {
  const reports = [
    {
      id: 'rep-inc',
      title: 'OSHA 300 / Incident Log Export',
      description: 'Complete register of workplace injuries, near-misses, severities, and containment actions.',
      count: `${state.incidents.length} records`,
      icon: FileText,
      action: () =>
        exportCsv(
          'safora-osha-incident-log.csv',
          state.incidents.map((i) => ({
            ID: i.id,
            Title: i.title,
            Site: getSiteName(i.siteId),
            Area: i.area,
            Type: i.type,
            Severity: i.severity,
            Status: i.status,
            Injuries: i.injuries,
            Recordable: i.recordable ? 'Yes' : 'No',
            ReportedBy: i.reportedBy,
            ReportedAt: i.reportedAt,
          }))
        ),
    },
    {
      id: 'rep-ins',
      title: 'ISO 45001 Inspection Summary',
      description: 'Audit pass rates, total findings, and verification status across all completed safety walks.',
      count: `${state.inspections.length} audits`,
      icon: ShieldCheck,
      action: () =>
        exportCsv(
          'safora-inspections-summary.csv',
          state.inspections.map((i) => ({
            ID: i.id,
            Title: i.title,
            Template: i.template,
            Site: getSiteName(i.siteId),
            Area: i.area,
            Inspector: i.inspector,
            Date: i.date,
            ScorePct: i.score,
            Findings: i.findings,
            Status: i.status,
          }))
        ),
    },
    {
      id: 'rep-haz',
      title: 'Hazard & Risk Register Matrix',
      description: 'Inherent vs. residual risk scores, hierarchy of controls, and assigned hazard owners.',
      count: `${state.hazards.length} hazards`,
      icon: FileSpreadsheet,
      action: () =>
        exportCsv(
          'safora-hazard-register.csv',
          state.hazards.map((h) => ({
            ID: h.id,
            Hazard: h.title,
            Category: h.category,
            Site: getSiteName(h.siteId),
            InherentScore: riskScore(h.likelihood, h.severity),
            ResidualScore: riskScore(h.residualLikelihood, h.residualSeverity),
            ControlType: h.controlType,
            Controls: h.controls,
            Owner: h.owner,
            LastReviewed: h.lastReviewed,
          }))
        ),
    },
    {
      id: 'rep-trn',
      title: 'Workforce Training Compliance',
      description: 'Certification matrix showing valid, expiring, and overdue employee safety credentials.',
      count: `${state.training.length} records`,
      icon: FileSpreadsheet,
      action: () =>
        exportCsv(
          'safora-training-compliance.csv',
          state.training.map((t) => ({
            ID: t.id,
            Worker: t.workerName,
            Role: t.role,
            Department: t.department,
            Site: getSiteName(t.siteId),
            Course: t.course,
            Completed: t.completedDate,
            Expiry: t.expiryDate,
            Status: t.status,
          }))
        ),
    },
  ];

  const totalOpenActions = state.capa.filter((c) => c.status !== 'Closed').length;
  const avgAuditScore = state.inspections.length
    ? (state.inspections.reduce((s, i) => s + i.score, 0) / state.inspections.length).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Reports & Compliance Export
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Download audit-ready CSV extracts directly from live Safora operational data.
        </p>
      </div>

      {/* Executive Summary Banner */}
      <div className="safora-card grid grid-cols-2 gap-4 p-6 md:grid-cols-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Events</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {state.incidents.length}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Audit Score</p>
          <p className="mt-1 text-2xl font-extrabold text-brand-600 dark:text-brand-400">
            {avgAuditScore}%
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Open CAPAs</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {totalOpenActions}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Safety Assets</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {state.assets.length}
          </p>
        </div>
      </div>

      {/* Downloadable Reports */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {reports.map((rep) => {
          const Icon = rep.icon;
          return (
            <div key={rep.id} className="safora-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {rep.count}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {rep.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {rep.description}
                </p>
              </div>
              <div className="mt-5 flex justify-end border-t border-slate-100 pt-3.5 dark:border-slate-800">
                <button onClick={rep.action} className="safora-btn-primary text-xs">
                  <Download className="h-4 w-4" /> Export CSV
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
