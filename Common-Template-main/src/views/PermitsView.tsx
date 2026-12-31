import React, { useState } from 'react';
import {
  CheckCircle2,
  Flame,
  PauseCircle,
  Plus,
  Users,
  Clock,
  Wind,
  Shield,
  XCircle,
} from 'lucide-react';
import {
  Permit,
  PermitStatus,
  PermitType,
  Severity,
  SiteId,
} from '../types/safety';
import { SITES } from '../data/seedData';
import { Modal, SeverityBadge, StatusBadge } from '../components/ui/Badges';
import { generateId, getSiteName } from '../utils/helpers';

interface PermitsViewProps {
  permits: Permit[];
  siteFilter: SiteId;
  onAdd: (permit: Permit) => void;
  onUpdateStatus: (id: string, status: PermitStatus) => void;
  isAdmin?: boolean;
}

export const PermitsView: React.FC<PermitsViewProps> = ({
  permits,
  siteFilter,
  onAdd,
  onUpdateStatus,
  isAdmin = true,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [statusTab, setStatusTab] = useState<'all' | PermitStatus>('all');

  // Form
  const [title, setTitle] = useState('');
  const [type, setType] = useState<PermitType>('Hot Work');
  const [siteId, setSiteId] = useState<Exclude<SiteId, 'all'>>('houston');
  const [zone, setZone] = useState('');
  const [requester, setRequester] = useState('Carlos Mendez');
  const [riskLevel, setRiskLevel] = useState<Severity>('High');
  const [gasTestRequired, setGasTestRequired] = useState(true);
  const [workersCount, setWorkersCount] = useState(3);

  const filtered = permits.filter((p) => {
    const matchSite = siteFilter === 'all' || p.siteId === siteFilter;
    const matchStatus = statusTab === 'all' || p.status === statusTab;
    return matchSite && matchStatus;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !zone.trim()) return;
    const now = new Date();
    const later = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    onAdd({
      id: generateId('PTW'),
      title: title.trim(),
      type,
      siteId,
      zone: zone.trim(),
      requester: requester.trim() || 'Technician',
      approver: 'Elena Vance',
      validFrom: now.toISOString().slice(0, 16).replace('T', ' '),
      validUntil: later.toISOString().slice(0, 16).replace('T', ' '),
      status: 'Pending',
      riskLevel,
      gasTestRequired,
      ppeRequired: ['Hard Hat', 'Safety Glasses', 'Hi-Vis Vest', 'Gloves'],
      workersCount,
    });
    setTitle('');
    setZone('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Permit to Work (PTW)
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Authorize, monitor, and isolate high-risk work across all active operational zones.
          </p>
        </div>
        <button onClick={() => setModalOpen(true)} className="safora-btn-primary">
          <Plus className="h-4 w-4" /> Request Permit
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'Pending', 'Active', 'Suspended', 'Closed'] as const).map((tab) => {
          const count =
            tab === 'all'
              ? permits.filter((p) => siteFilter === 'all' || p.siteId === siteFilter).length
              : permits.filter((p) => (siteFilter === 'all' || p.siteId === siteFilter) && p.status === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setStatusTab(tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                statusTab === tab
                  ? 'bg-brand-600 text-white shadow-sm dark:bg-brand-500 dark:text-slate-950'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {tab === 'all' ? 'All Permits' : tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Permits Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((permit) => (
          <div key={permit.id} className="safora-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{permit.id}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <Flame className="h-3 w-3 text-orange-500" />
                    {permit.type}
                  </span>
                  <SeverityBadge severity={permit.riskLevel} />
                </div>
                <StatusBadge status={permit.status} />
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                {permit.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {getSiteName(permit.siteId)} · <span className="font-medium text-slate-700 dark:text-slate-300">{permit.zone}</span>
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{permit.validFrom.slice(11)} – {permit.validUntil.slice(11)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  <span>{permit.workersCount} personnel</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Shield className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">By {permit.requester}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wind className={`h-3.5 w-3.5 ${permit.gasTestRequired ? 'text-amber-500' : 'text-slate-400'}`} />
                  <span className={permit.gasTestRequired ? 'font-semibold text-amber-700 dark:text-amber-300' : 'text-slate-500'}>
                    {permit.gasTestRequired ? 'Gas Test Required' : 'No Gas Test'}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {permit.ppeRequired.map((ppe) => (
                  <span
                    key={ppe}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {ppe}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
              {!isAdmin ? (
                <span className="text-xs font-medium text-slate-400">
                  Admin approval required for status changes
                </span>
              ) : (
                <>
                  {permit.status === 'Pending' && (
                    <button
                      onClick={() => onUpdateStatus(permit.id, 'Active')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve & Activate
                    </button>
                  )}
                  {permit.status === 'Active' && (
                    <>
                      <button
                        onClick={() => onUpdateStatus(permit.id, 'Suspended')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                      >
                        <PauseCircle className="h-3.5 w-3.5" /> Suspend
                      </button>
                      <button
                        onClick={() => onUpdateStatus(permit.id, 'Closed')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Close Permit
                      </button>
                    </>
                  )}
                  {permit.status === 'Suspended' && (
                    <button
                      onClick={() => onUpdateStatus(permit.id, 'Active')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Resume
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Request Permit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Request Permit to Work"
        subtitle="New high-risk work requests enter Pending status for EHS authorization."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="safora-label">Work Activity Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Overhead valve welding on Line 2"
              className="safora-input"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="safora-label">Permit Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PermitType)}
                className="safora-input"
              >
                <option>Hot Work</option>
                <option>Confined Space</option>
                <option>Working at Height</option>
                <option>Electrical LOTO</option>
                <option>Excavation</option>
              </select>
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
            <div className="sm:col-span-2">
              <label className="safora-label">Work Zone *</label>
              <input
                required
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                placeholder="e.g., Unit 2 Mezzanine"
                className="safora-input"
              />
            </div>
            <div>
              <label className="safora-label">Workers</label>
              <input
                type="number"
                min={1}
                value={workersCount}
                onChange={(e) => setWorkersCount(Number(e.target.value))}
                className="safora-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="safora-label">Risk Level</label>
              <select
                value={riskLevel}
                onChange={(e) => setRiskLevel(e.target.value as Severity)}
                className="safora-input"
              >
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
            <div>
              <label className="safora-label">Requester</label>
              <input
                value={requester}
                onChange={(e) => setRequester(e.target.value)}
                className="safora-input"
              />
            </div>
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={gasTestRequired}
              onChange={(e) => setGasTestRequired(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Continuous atmospheric gas test required before entry / ignition
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="safora-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
