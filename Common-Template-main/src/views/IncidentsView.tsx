import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  Eye,
  Plus,
  Search,
  MapPin,
  User,
  Calendar,
  X,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import {
  CapaAction,
  Incident,
  IncidentStatus,
  IncidentType,
  Severity,
  SiteId,
} from '../types/safety';
import { SITES } from '../data/seedData';
import { Modal, SeverityBadge, StatusBadge } from '../components/ui/Badges';
import { exportCsv, generateId, getSiteName } from '../utils/helpers';

interface IncidentsViewProps {
  incidents: Incident[];
  siteFilter: SiteId;
  onAdd: (incident: Incident) => void;
  onUpdateStatus: (id: string, status: IncidentStatus) => void;
  onUpdateRootCause?: (id: string, rootCause: string) => void;
  onEscalateCapa?: (action: CapaAction) => void;
  reportModalOpen: boolean;
  setReportModalOpen: (open: boolean) => void;
  isAdmin?: boolean;
}

export const IncidentsView: React.FC<IncidentsViewProps> = ({
  incidents,
  siteFilter,
  onAdd,
  onUpdateStatus,
  onUpdateRootCause,
  onEscalateCapa,
  reportModalOpen,
  setReportModalOpen,
  isAdmin = true,
}) => {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'severity' | 'id' | 'status'>('newest');
  const [selected, setSelected] = useState<Incident | null>(null);
  const [rootCauseDraft, setRootCauseDraft] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [siteId, setSiteId] = useState<Exclude<SiteId, 'all'>>('austin');
  const [area, setArea] = useState('');
  const [type, setType] = useState<IncidentType>('Near-Miss');
  const [severity, setSeverity] = useState<Severity>('Medium');
  const [reportedBy, setReportedBy] = useState('Elena Vance');
  const [description, setDescription] = useState('');
  const [immediateAction, setImmediateAction] = useState('');

  const scopedIncidents = incidents.filter((inc) => siteFilter === 'all' || inc.siteId === siteFilter);
  const statusCounts: Record<IncidentStatus, number> = {
    Open: scopedIncidents.filter((i) => i.status === 'Open').length,
    Investigating: scopedIncidents.filter((i) => i.status === 'Investigating').length,
    'Pending CAPA': scopedIncidents.filter((i) => i.status === 'Pending CAPA').length,
    Closed: scopedIncidents.filter((i) => i.status === 'Closed').length,
  };

  const openDetail = (inc: Incident) => {
    setSelected(inc);
    setRootCauseDraft(inc.rootCause ?? '');
  };

  const sevWeight: Record<Severity, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

  const filtered = scopedIncidents
    .filter((inc) => {
      const matchSearch =
        inc.title.toLowerCase().includes(search.toLowerCase()) ||
        inc.id.toLowerCase().includes(search.toLowerCase()) ||
        inc.area.toLowerCase().includes(search.toLowerCase());
      const matchSev = severityFilter === 'all' || inc.severity === severityFilter;
      const matchStatus = statusFilter === 'all' || inc.status === statusFilter;
      return matchSearch && matchSev && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'severity') return sevWeight[a.severity] - sevWeight[b.severity];
      if (sortBy === 'id') return b.id.localeCompare(a.id);
      if (sortBy === 'status') return a.status.localeCompare(b.status);
      return b.reportedAt.localeCompare(a.reportedAt);
    });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !area.trim()) return;
    const newInc: Incident = {
      id: generateId('INC'),
      title: title.trim(),
      siteId,
      area: area.trim(),
      type,
      severity,
      status: 'Open',
      reportedBy: reportedBy.trim() || 'Safety Officer',
      reportedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      description: description.trim() || 'Reported via Safora quick incident intake.',
      immediateAction: immediateAction.trim() || 'Area secured and supervisor notified.',
      injuries: type === 'Injury' ? 1 : 0,
      recordable: type === 'Injury' && (severity === 'High' || severity === 'Critical'),
    };
    onAdd(newInc);
    setTitle('');
    setArea('');
    setDescription('');
    setImmediateAction('');
    setReportModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Incidents & Near-Misses
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Log, investigate, and close workplace safety events with full root-cause tracking.
          </p>
        </div>
        <div className="flex gap-2.5">
          {isAdmin && (
            <button
              onClick={() =>
                exportCsv(
                  'safora-incidents.csv',
                  filtered.map((i) => ({
                    ID: i.id,
                    Title: i.title,
                    Site: getSiteName(i.siteId),
                    Area: i.area,
                    Type: i.type,
                    Severity: i.severity,
                    Status: i.status,
                    ReportedBy: i.reportedBy,
                    ReportedAt: i.reportedAt,
                  }))
                )
              }
              className="safora-btn-secondary"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          )}
          <button onClick={() => setReportModalOpen(true)} className="safora-btn-primary">
            <Plus className="h-4 w-4" /> Report Incident
          </button>
        </div>
      </div>

      {/* Clickable Incident Tracking Stage Strip */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {(
          [
            { status: 'Open', dot: 'bg-rose-500', ring: 'ring-rose-500/30 border-rose-400/50' },
            { status: 'Investigating', dot: 'bg-amber-500', ring: 'ring-amber-500/30 border-amber-400/50' },
            { status: 'Pending CAPA', dot: 'bg-sky-500', ring: 'ring-sky-500/30 border-sky-400/50' },
            { status: 'Closed', dot: 'bg-emerald-500', ring: 'ring-emerald-500/30 border-emerald-400/50' },
          ] as const
        ).map((card) => {
          const active = statusFilter === card.status;
          return (
            <button
              key={card.status}
              onClick={() => setStatusFilter(active ? 'all' : card.status)}
              className={`safora-card border p-4 text-left transition hover:scale-[1.01] ${
                active ? `ring-2 ${card.ring}` : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.status}
                </span>
                <span className={`h-2.5 w-2.5 rounded-full ${card.dot}`} />
              </div>
              <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {statusCounts[card.status]}
              </p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="safora-card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, title, or area..."
            className="safora-input pl-9"
          />
        </div>
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as Severity | 'all')}
          className="safora-input w-auto"
        >
          <option value="all">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | 'all')}
          className="safora-input w-auto"
        >
          <option value="all">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Pending CAPA">Pending CAPA</option>
          <option value="Closed">Closed</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'severity' | 'id' | 'status')}
          className="safora-input w-auto"
          aria-label="Sort incidents"
        >
          <option value="newest">Sort: Newest</option>
          <option value="severity">Sort: Severity</option>
          <option value="status">Sort: Status</option>
          <option value="id">Sort: Event ID</option>
        </select>
      </div>

      {/* Table */}
      <div className="safora-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">Event ID</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Site / Area</th>
                <th className="px-5 py-3.5">Severity</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((inc) => (
                <tr
                  key={inc.id}
                  onClick={() => openDetail(inc)}
                  className="cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                    {inc.id}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{inc.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Reported by {inc.reportedBy} · {inc.reportedAt}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {inc.type}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {getSiteName(inc.siteId)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{inc.area}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <SeverityBadge severity={inc.severity} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusBadge status={inc.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetail(inc);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3.5 w-3.5" /> Review
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-400">
                    No incidents match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{selected.id}</span>
                  <SeverityBadge severity={selected.severity} />
                  <StatusBadge status={selected.status} />
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {selected.title}
                </h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-800/50">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>{getSiteName(selected.siteId)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <AlertTriangle className="h-4 w-4 text-slate-400" />
                  <span>{selected.type}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <User className="h-4 w-4 text-slate-400" />
                  <span>{selected.reportedBy}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>{selected.reportedAt}</span>
                </div>
              </div>

              <div>
                <h4 className="safora-label">Event Summary</h4>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {selected.description}
                </p>
              </div>

              <div>
                <h4 className="safora-label">Immediate Containment</h4>
                <p className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-3.5 text-sm text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                  {selected.immediateAction}
                </p>
              </div>

              <div>
                <h4 className="safora-label">Tracking Timeline</h4>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Open', 'Investigating', 'Pending CAPA', 'Closed'] as IncidentStatus[]).map((stage, idx) => {
                    const order = ['Open', 'Investigating', 'Pending CAPA', 'Closed'];
                    const activeIdx = order.indexOf(selected.status);
                    const reached = idx <= activeIdx;
                    return (
                      <div key={stage} className="text-center">
                        <div
                          className={`h-1.5 rounded-full ${
                            reached ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        />
                        <p
                          className={`mt-1 text-[10px] font-bold ${
                            reached ? 'text-brand-700 dark:text-brand-300' : 'text-slate-400'
                          }`}
                        >
                          {stage}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="safora-label">Root Cause Analysis</h4>
                {isAdmin && onUpdateRootCause ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={rootCauseDraft}
                      onChange={(e) => setRootCauseDraft(e.target.value)}
                      placeholder="Record verified root cause finding..."
                      className="safora-input text-xs"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateRootCause(selected.id, rootCauseDraft.trim());
                          setSelected({ ...selected, rootCause: rootCauseDraft.trim() });
                        }}
                        className="safora-btn-secondary py-1.5 text-xs"
                      >
                        Save Root Cause
                      </button>
                      {onEscalateCapa && (
                        <button
                          type="button"
                          onClick={() => {
                            const due = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                              .toISOString()
                              .slice(0, 10);
                            onEscalateCapa({
                              id: generateId('CAPA'),
                              title: `Corrective action for ${selected.title}`,
                              description: rootCauseDraft.trim() || selected.description,
                              sourceRef: selected.id,
                              siteId: selected.siteId,
                              owner: selected.reportedBy,
                              priority: selected.severity,
                              status: 'Open',
                              dueDate: due,
                              createdAt: new Date().toISOString().slice(0, 10),
                            });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-500/25 dark:text-amber-300"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" /> Escalate to CAPA
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {selected.rootCause || 'Investigation in progress.'}
                  </p>
                )}
              </div>

              <div>
                <h4 className="safora-label">Update Investigation Stage</h4>
                {isAdmin ? (
                  <div className="grid grid-cols-2 gap-2">
                    {(['Open', 'Investigating', 'Pending CAPA', 'Closed'] as IncidentStatus[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => {
                          onUpdateStatus(selected.id, st);
                          setSelected({ ...selected, status: st });
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          selected.status === st
                            ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {selected.status === st && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {st}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                    Admin role required to change investigation status or close incidents.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Incident Modal */}
      <Modal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Incident or Near-Miss"
        subtitle="Capture key details immediately to notify site EHS leadership."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="safora-label">Incident Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Slippery oil patch near Loading Bay 3"
              className="safora-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="safora-label">Site Location</label>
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
              <label className="safora-label">Specific Zone / Area *</label>
              <input
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Bay B / Aisle 4"
                className="safora-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="safora-label">Category</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as IncidentType)}
                className="safora-input"
              >
                <option>Near-Miss</option>
                <option>Injury</option>
                <option>Property Damage</option>
                <option>Environmental</option>
                <option>Electrical</option>
                <option>Fire/Spill</option>
              </select>
            </div>
            <div>
              <label className="safora-label">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className="safora-input"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
            <div>
              <label className="safora-label">Reported By</label>
              <input
                value={reportedBy}
                onChange={(e) => setReportedBy(e.target.value)}
                className="safora-input"
              />
            </div>
          </div>

          <div>
            <label className="safora-label">What Happened?</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the sequence of events, equipment involved, and observed conditions..."
              className="safora-input"
            />
          </div>

          <div>
            <label className="safora-label">Immediate Action Taken</label>
            <input
              value={immediateAction}
              onChange={(e) => setImmediateAction(e.target.value)}
              placeholder="e.g., Barricaded area, applied absorbent, locked out machine..."
              className="safora-input"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setReportModalOpen(false)}
              className="safora-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Submit Safety Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
