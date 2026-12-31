import React, { useState } from 'react';
import {
  ArrowRight,
  Clock,
  LayoutGrid,
  List,
  Plus,
  User,
} from 'lucide-react';
import { CapaAction, CapaStatus, Severity, SiteId } from '../types/safety';
import { SITES } from '../data/seedData';
import { Modal, SeverityBadge, StatusBadge } from '../components/ui/Badges';
import { generateId, getSiteShort } from '../utils/helpers';

interface CapaViewProps {
  actions: CapaAction[];
  siteFilter: SiteId;
  onAdd: (action: CapaAction) => void;
  onUpdateStatus: (id: string, status: CapaStatus) => void;
  isAdmin?: boolean;
}

const COLUMNS: CapaStatus[] = ['Open', 'In Progress', 'Verification', 'Closed'];

const NEXT_STATUS: Record<CapaStatus, CapaStatus | null> = {
  Open: 'In Progress',
  'In Progress': 'Verification',
  Verification: 'Closed',
  Closed: null,
};

export const CapaView: React.FC<CapaViewProps> = ({
  actions,
  siteFilter,
  onAdd,
  onUpdateStatus,
  isAdmin = true,
}) => {
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sourceRef, setSourceRef] = useState('INS-904');
  const [siteId, setSiteId] = useState<Exclude<SiteId, 'all'>>('austin');
  const [owner, setOwner] = useState('Hannah Chen');
  const [priority, setPriority] = useState<Severity>('High');
  const [dueDate, setDueDate] = useState('2027-01-12');

  const filtered = actions.filter((a) => siteFilter === 'all' || a.siteId === siteFilter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: generateId('CAPA'),
      title: title.trim(),
      description: description.trim() || 'Corrective action assigned via Safora EHS.',
      sourceRef: sourceRef.trim() || 'MANUAL',
      siteId,
      owner: owner.trim() || 'Safety Lead',
      priority,
      status: 'Open',
      dueDate,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setTitle('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            CAPA Action Center
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track Corrective & Preventive Actions from discovery through independent verification.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'board'
                  ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Board
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'table'
                  ? 'bg-slate-900 text-white dark:bg-brand-500 dark:text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
          </div>
          {isAdmin && (
            <button onClick={() => setModalOpen(true)} className="safora-btn-primary">
              <Plus className="h-4 w-4" /> New Action
            </button>
          )}
        </div>
      </div>

      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const items = filtered.filter((a) => a.status === col);
            return (
              <div
                key={col}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-slate-100/60 p-3 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {col}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300">
                    {items.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {items.map((item) => {
                    const next = NEXT_STATUS[item.status];
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-600/50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-slate-400">
                            {item.id}
                          </span>
                          <SeverityBadge severity={item.priority} />
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                          {item.description}
                        </p>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3 w-3" /> {item.owner}
                          </span>
                          <span>{getSiteShort(item.siteId)}</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                            <Clock className="h-3 w-3" /> {item.dueDate}
                          </span>
                          {next && isAdmin && (
                            <button
                              onClick={() => onUpdateStatus(item.id, next)}
                              className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-1 text-[11px] font-bold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300"
                            >
                              {next} <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {items.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-300 px-3 py-8 text-center text-xs text-slate-400 dark:border-slate-700">
                      No actions in {col}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="safora-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3.5">ID</th>
                  <th className="px-5 py-3.5">Action Item</th>
                  <th className="px-5 py-3.5">Source</th>
                  <th className="px-5 py-3.5">Owner</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5">Due Date</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-slate-500">{item.id}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                      <p className="text-xs text-slate-500">{getSiteShort(item.siteId)}</p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">{item.sourceRef}</td>
                    <td className="px-5 py-4 text-xs text-slate-700 dark:text-slate-300">{item.owner}</td>
                    <td className="px-5 py-4"><SeverityBadge severity={item.priority} /></td>
                    <td className="px-5 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">{item.dueDate}</td>
                    <td className="px-5 py-4"><StatusBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Corrective Action (CAPA)"
        subtitle="Assign a tracked remediation task linked to an audit or incident."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="safora-label">Action Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Install machine guard interlock on Line 4"
              className="safora-input"
            />
          </div>
          <div>
            <label className="safora-label">Details</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Acceptance criteria for verifying closure..."
              className="safora-input"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
              <label className="safora-label">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Severity)}
                className="safora-input"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
            <div>
              <label className="safora-label">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="safora-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="safora-label">Assigned Owner</label>
              <input value={owner} onChange={(e) => setOwner(e.target.value)} className="safora-input" />
            </div>
            <div>
              <label className="safora-label">Linked Reference</label>
              <input value={sourceRef} onChange={(e) => setSourceRef(e.target.value)} className="safora-input" />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="safora-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Create Action
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
