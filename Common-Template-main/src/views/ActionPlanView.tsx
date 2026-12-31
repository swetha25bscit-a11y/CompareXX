import React, { useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ListTodo,
  Plus,
  User,
} from 'lucide-react';
import { Severity, SiteId } from '../types/safety';
import { SITES } from '../data/seedData';
import { KpiCard, Modal } from '../components/ui/Badges';
import { generateId, getSiteName } from '../utils/helpers';

type TaskStatus = 'To Do' | 'In Progress' | 'Review' | 'Done';

interface ActionTask {
  id: string;
  title: string;
  owner: string;
  priority: Severity;
  status: TaskStatus;
  dueDate: string;
  done: boolean;
}

interface ActionPlan {
  id: string;
  title: string;
  objective: string;
  siteId: Exclude<SiteId, 'all'>;
  owner: string;
  targetDate: string;
  tasks: ActionTask[];
}

interface ActionPlanViewProps {
  siteFilter: SiteId;
  isAdmin: boolean;
}

const STORAGE_KEY = 'safora-action-plans-v1';

const TEAM_MEMBERS = [
  'Elena Vance',
  'Marcus Thorne',
  'Priya Nair',
  'David Kowalski',
  'Hannah Chen',
  'Carlos Mendez',
  'Nadia Al-Mansoor',
  'Liam Gallagher',
  'Rachel Kim',
  'Omar Farooq',
  'Tomoko Sato',
];

const INITIAL_PLANS: ActionPlan[] = [
  {
    id: 'APL-104',
    title: 'Q1 Zero-Incident Floor Action Plan',
    objective: 'Eliminate top 5 slip, trip, and pinch-point findings across production bays.',
    siteId: 'austin',
    owner: 'Elena Vance',
    targetDate: '2027-01-20',
    tasks: [
      { id: 't1', title: 'Apply epoxy aisle striping in Forklift Lane 2', owner: 'Hannah Chen', priority: 'Medium', status: 'In Progress', dueDate: '2026-12-29', done: false },
      { id: 't2', title: 'Issue ANSI A4 cut-resistant gloves to Dock 4', owner: 'Omar Farooq', priority: 'High', status: 'Done', dueDate: '2027-01-03', done: true },
      { id: 't3', title: 'Verify paint booth exhaust damper sequence', owner: 'Rachel Kim', priority: 'High', status: 'Review', dueDate: '2027-01-10', done: false },
    ],
  },
  {
    id: 'APL-103',
    title: 'Electrical & Arc-Flash Remediation Plan',
    objective: 'Close NFPA 70E compliance gaps in Substation East before turnaround.',
    siteId: 'houston',
    owner: 'Marcus Thorne',
    targetDate: '2027-01-12',
    tasks: [
      { id: 't4', title: 'Apply permanent arc-flash label on MCC-04', owner: 'Nadia Al-Mansoor', priority: 'Critical', status: 'In Progress', dueDate: '2026-12-31', done: false },
      { id: 't5', title: 'Restock Class 0 insulated gloves in crib', owner: 'Carlos Mendez', priority: 'High', status: 'Done', dueDate: '2027-01-05', done: true },
      { id: 't6', title: 'Repair West Exit panic bar latch force', owner: 'Marcus Thorne', priority: 'Medium', status: 'To Do', dueDate: '2027-01-08', done: false },
    ],
  },
  {
    id: 'APL-102',
    title: 'Cold Storage Collision Prevention',
    objective: 'Reduce forklift-pedestrian near-misses to zero inside Aisle 12.',
    siteId: 'denver',
    owner: 'Priya Nair',
    targetDate: '2027-01-18',
    tasks: [
      { id: 't7', title: 'Install heated ultrasonic rear sensor shields', owner: 'Liam Gallagher', priority: 'High', status: 'Done', dueDate: '2027-01-04', done: true },
      { id: 't8', title: 'Mount convex blind-corner mirrors at Bay 3', owner: 'Tomoko Sato', priority: 'Medium', status: 'Done', dueDate: '2027-01-14', done: true },
    ],
  },
];

function loadPlans(): ActionPlan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ActionPlan[];
      return parsed.map((p) => ({
        ...p,
        tasks: p.tasks.map((t) => ({
          ...t,
          status: t.status ?? (t.done ? 'Done' : 'To Do'),
          done: (t.status ?? (t.done ? 'Done' : 'To Do')) === 'Done',
        })),
      }));
    }
  } catch {
    // ignore
  }
  return INITIAL_PLANS;
}

function deadlineMeta(dueDate: string, done: boolean): { label: string; cls: string; isOverdue: boolean } {
  if (done) {
    return {
      label: `Done (${dueDate})`,
      cls: 'text-emerald-600 dark:text-emerald-400',
      isOverdue: false,
    };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDate}T00:00:00`);
  const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: `Overdue ${Math.abs(diffDays)}d`,
      cls: 'font-bold text-rose-600 dark:text-rose-400',
      isOverdue: true,
    };
  }
  if (diffDays === 0) {
    return {
      label: 'Due Today',
      cls: 'font-bold text-amber-600 dark:text-amber-400',
      isOverdue: false,
    };
  }
  if (diffDays <= 7) {
    return {
      label: `${diffDays}d left`,
      cls: 'font-semibold text-amber-600 dark:text-amber-400',
      isOverdue: false,
    };
  }
  return {
    label: dueDate,
    cls: 'text-slate-500 dark:text-slate-400',
    isOverdue: false,
  };
}

const STATUS_STYLES: Record<TaskStatus, string> = {
  'To Do': 'bg-slate-200/80 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  'In Progress': 'bg-sky-500/15 text-sky-700 border-sky-500/30 dark:text-sky-300',
  Review: 'bg-violet-500/15 text-violet-700 border-violet-500/30 dark:text-violet-300',
  Done: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
};

const PRIORITY_STYLES: Record<Severity, string> = {
  Critical: 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300',
  High: 'bg-orange-500/15 text-orange-700 border-orange-500/30 dark:text-orange-300',
  Medium: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  Low: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
};

export const ActionPlanView: React.FC<ActionPlanViewProps> = ({ siteFilter, isAdmin }) => {
  const [plans, setPlans] = useState<ActionPlan[]>(loadPlans);
  const [planModalOpen, setPlanModalOpen] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [bucketFilter, setBucketFilter] = useState<'all' | 'pending' | 'ongoing' | 'overdue' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Severity>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');

  // Add Plan form
  const [planTitle, setPlanTitle] = useState('');
  const [planObjective, setPlanObjective] = useState('');
  const [planSite, setPlanSite] = useState<Exclude<SiteId, 'all'>>('austin');
  const [planOwner, setPlanOwner] = useState('Elena Vance');
  const [planTargetDate, setPlanTargetDate] = useState('2027-02-01');

  // Inline Add Task state per plan
  const [draftTaskTitle, setDraftTaskTitle] = useState<Record<string, string>>({});
  const [draftTaskOwner, setDraftTaskOwner] = useState<Record<string, string>>({});
  const [draftTaskDue, setDraftTaskDue] = useState<Record<string, string>>({});
  const [draftTaskPrio, setDraftTaskPrio] = useState<Record<string, Severity>>({});

  const persist = (next: ActionPlan[]) => {
    setPlans(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const updateTask = (
    planId: string,
    taskId: string,
    patch: Partial<Pick<ActionTask, 'status' | 'priority' | 'owner'>>
  ) => {
    persist(
      plans.map((p) =>
        p.id === planId
          ? {
              ...p,
              tasks: p.tasks.map((t) => {
                if (t.id !== taskId) return t;
                const nextStatus = patch.status ?? t.status;
                return {
                  ...t,
                  ...patch,
                  status: nextStatus,
                  done: nextStatus === 'Done',
                };
              }),
            }
          : p
      )
    );
  };

  const addTask = (planId: string) => {
    const title = (draftTaskTitle[planId] ?? '').trim();
    if (!title) return;
    const dueDate = draftTaskDue[planId] || '2027-01-15';
    const priority = draftTaskPrio[planId] || 'Medium';
    const owner = draftTaskOwner[planId] || TEAM_MEMBERS[0];
    persist(
      plans.map((p) =>
        p.id === planId
          ? {
              ...p,
              tasks: [
                ...p.tasks,
                {
                  id: `task-${Date.now()}`,
                  title,
                  owner,
                  priority,
                  status: 'To Do',
                  dueDate,
                  done: false,
                },
              ],
            }
          : p
      )
    );
    setDraftTaskTitle((prev) => ({ ...prev, [planId]: '' }));
  };

  const createPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planTitle.trim()) return;
    persist([
      {
        id: generateId('APL'),
        title: planTitle.trim(),
        objective: planObjective.trim() || 'Targeted risk mitigation action plan.',
        siteId: planSite,
        owner: planOwner.trim() || 'Safety Lead',
        targetDate: planTargetDate,
        tasks: [],
      },
      ...plans,
    ]);
    setPlanTitle('');
    setPlanObjective('');
    setPlanModalOpen(false);
  };

  const scoped = plans.filter((p) => siteFilter === 'all' || p.siteId === siteFilter);
  const allTasks = scoped.flatMap((p) => p.tasks);

  const getBucket = (t: ActionTask): 'pending' | 'ongoing' | 'overdue' | 'completed' => {
    if (t.status === 'Done') return 'completed';
    if (deadlineMeta(t.dueDate, false).isOverdue) return 'overdue';
    if (t.status === 'In Progress' || t.status === 'Review') return 'ongoing';
    return 'pending';
  };

  const pendingCount = allTasks.filter((t) => getBucket(t) === 'pending').length;
  const ongoingCount = allTasks.filter((t) => getBucket(t) === 'ongoing').length;
  const overdueCount = allTasks.filter((t) => getBucket(t) === 'overdue').length;
  const completedCount = allTasks.filter((t) => getBucket(t) === 'completed').length;
  const totalCount = allTasks.length || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Action Plans, Assignments & Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage task priorities, team member assignments, workflow statuses, and deadlines.
          </p>
        </div>
        {isAdmin && (
          <button onClick={() => setPlanModalOpen(true)} className="safora-btn-primary">
            <Plus className="h-4 w-4" /> New Action Plan
          </button>
        )}
      </div>

      {/* Clickable 4-Bucket Task Tracking Strip */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {(
          [
            { key: 'pending', label: 'Pending', count: pendingCount, sub: 'To Do (on schedule)', bar: 'bg-slate-400', ring: 'ring-slate-400/40 border-slate-300 dark:border-slate-600' },
            { key: 'ongoing', label: 'Ongoing', count: ongoingCount, sub: 'In Progress & Review', bar: 'bg-sky-500', ring: 'ring-sky-500/30 border-sky-400/50' },
            { key: 'overdue', label: 'Overdue', count: overdueCount, sub: 'Past target deadline', bar: 'bg-rose-500', ring: 'ring-rose-500/30 border-rose-400/50' },
            { key: 'completed', label: 'Completed', count: completedCount, sub: 'Verified & Done', bar: 'bg-emerald-500', ring: 'ring-emerald-500/30 border-emerald-400/50' },
          ] as const
        ).map((b) => {
          const active = bucketFilter === b.key;
          return (
            <button
              key={b.key}
              onClick={() => setBucketFilter(active ? 'all' : b.key)}
              className={`safora-card border p-5 text-left transition hover:scale-[1.01] ${
                active ? `ring-2 ${b.ring}` : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {b.label}
                </span>
                <span className={`h-2.5 w-2.5 rounded-full ${b.bar}`} />
              </div>
              <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                {b.count}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {Math.round((b.count / totalCount) * 100)}% · {b.sub}
              </p>
            </button>
          );
        })}
      </div>

      {/* Segmented Distribution Bar */}
      <div className="safora-card p-4">
        <div className="mb-2 flex items-center justify-between text-xs font-bold">
          <span className="text-slate-600 dark:text-slate-300">
            Task Lifecycle Distribution ({allTasks.length} total tasks)
          </span>
          {bucketFilter !== 'all' && (
            <button
              onClick={() => setBucketFilter('all')}
              className="text-brand-600 hover:underline dark:text-brand-400"
            >
              Show all tasks
            </button>
          )}
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${(completedCount / totalCount) * 100}%` }} title={`Completed: ${completedCount}`} />
          <div className="h-full bg-sky-500 transition-all duration-500" style={{ width: `${(ongoingCount / totalCount) * 100}%` }} title={`Ongoing: ${ongoingCount}`} />
          <div className="h-full bg-slate-400 transition-all duration-500" style={{ width: `${(pendingCount / totalCount) * 100}%` }} title={`Pending: ${pendingCount}`} />
          <div className="h-full bg-rose-500 transition-all duration-500" style={{ width: `${(overdueCount / totalCount) * 100}%` }} title={`Overdue: ${overdueCount}`} />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-4 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Completed ({completedCount})</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky-500" /> Ongoing ({ongoingCount})</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-400" /> Pending ({pendingCount})</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" /> Overdue ({overdueCount})</span>
        </div>
      </div>

      {/* Global Task Filter Bar */}
      <div className="safora-card flex flex-wrap items-center gap-3 p-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
          className="safora-input w-auto py-2 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Review">Review</option>
          <option value="Done">Done</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as 'all' | Severity)}
          className="safora-input w-auto py-2 text-xs font-semibold"
        >
          <option value="all">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          className="safora-input w-auto py-2 text-xs font-semibold"
        >
          <option value="all">All Assignees</option>
          {TEAM_MEMBERS.map((member) => (
            <option key={member} value={member}>
              {member}
            </option>
          ))}
        </select>
      </div>

      {/* Plans List */}
      <div className="space-y-5">
        {scoped.map((plan) => {
          const done = plan.tasks.filter((t) => t.status === 'Done').length;
          const pct = plan.tasks.length ? Math.round((done / plan.tasks.length) * 100) : 0;

          const visibleTasks = plan.tasks.filter((t) => {
            const matchBucket = bucketFilter === 'all' || getBucket(t) === bucketFilter;
            const matchSt = statusFilter === 'all' || t.status === statusFilter;
            const matchPrio = priorityFilter === 'all' || t.priority === priorityFilter;
            const matchOwner = assigneeFilter === 'all' || t.owner === assigneeFilter;
            return matchBucket && matchSt && matchPrio && matchOwner;
          });

          return (
            <div key={plan.id} className="safora-card p-5">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">{plan.id}</span>
                    <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      {getSiteName(plan.siteId)}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                    {plan.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {plan.objective}
                  </p>
                </div>

                <div className="min-w-[180px] text-left sm:text-right">
                  <p className="text-xs font-semibold text-slate-500">
                    Target: <span className="text-slate-800 dark:text-slate-200">{plan.targetDate}</span>
                  </p>
                  <div className="mt-2 flex items-center gap-2 sm:justify-end">
                    <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          pct === 100 ? 'bg-emerald-500' : 'bg-brand-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {pct}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Tasks with Inline Priority, Assignee & Status Controls */}
              <div className="mt-4 space-y-2.5">
                {visibleTasks.map((task) => {
                  const dl = deadlineMeta(task.dueDate, task.status === 'Done');
                  return (
                    <div
                      key={task.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3 xl:flex-row xl:items-center dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-semibold ${
                            task.status === 'Done'
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className={`mt-0.5 inline-flex items-center gap-1 text-[11px] ${dl.cls}`}>
                          <CalendarClock className="h-3 w-3" /> {dl.label}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Assignee */}
                        <div className="relative flex items-center">
                          <User className="pointer-events-none absolute left-2.5 h-3 w-3 text-slate-400" />
                          <select
                            value={task.owner}
                            onChange={(e) => updateTask(plan.id, task.id, { owner: e.target.value })}
                            className="rounded-lg border border-slate-200 bg-white py-1 pl-7 pr-2 text-xs font-medium text-slate-700 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            aria-label="Assign task"
                          >
                            {TEAM_MEMBERS.map((member) => (
                              <option key={member} value={member}>
                                {member}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Priority */}
                        <select
                          value={task.priority}
                          onChange={(e) =>
                            updateTask(plan.id, task.id, { priority: e.target.value as Severity })
                          }
                          className={`rounded-lg border px-2 py-1 text-xs font-bold outline-none ${PRIORITY_STYLES[task.priority]}`}
                          aria-label="Task priority"
                        >
                          <option value="Critical">Critical</option>
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>

                        {/* Status */}
                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateTask(plan.id, task.id, { status: e.target.value as TaskStatus })
                          }
                          className={`rounded-lg border px-2 py-1 text-xs font-bold outline-none ${STATUS_STYLES[task.status]}`}
                          aria-label="Task status"
                        >
                          <option value="To Do">To Do</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Review">Review</option>
                          <option value="Done">Done</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
                {visibleTasks.length === 0 && (
                  <p className="rounded-xl border border-dashed border-slate-200 py-5 text-center text-xs text-slate-400 dark:border-slate-700">
                    No tasks match your active filters.
                  </p>
                )}
              </div>

              {/* Inline Add Task */}
              <div className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3.5 sm:grid-cols-2 xl:grid-cols-[1fr_160px_115px_140px_auto] dark:border-slate-800">
                <input
                  value={draftTaskTitle[plan.id] ?? ''}
                  onChange={(e) =>
                    setDraftTaskTitle((prev) => ({ ...prev, [plan.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTask(plan.id);
                    }
                  }}
                  placeholder="Add task to this action plan..."
                  className="safora-input py-2 text-xs"
                />
                <select
                  value={draftTaskOwner[plan.id] ?? plan.owner}
                  onChange={(e) =>
                    setDraftTaskOwner((prev) => ({ ...prev, [plan.id]: e.target.value }))
                  }
                  className="safora-input py-2 text-xs"
                >
                  {TEAM_MEMBERS.map((member) => (
                    <option key={member} value={member}>
                      {member}
                    </option>
                  ))}
                </select>
                <select
                  value={draftTaskPrio[plan.id] ?? 'Medium'}
                  onChange={(e) =>
                    setDraftTaskPrio((prev) => ({
                      ...prev,
                      [plan.id]: e.target.value as Severity,
                    }))
                  }
                  className="safora-input py-2 text-xs"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
                <input
                  type="date"
                  value={draftTaskDue[plan.id] ?? '2027-01-15'}
                  onChange={(e) =>
                    setDraftTaskDue((prev) => ({ ...prev, [plan.id]: e.target.value }))
                  }
                  className="safora-input py-2 text-xs"
                />
                <button
                  onClick={() => addTask(plan.id)}
                  className="safora-btn-primary shrink-0 py-2 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Task
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Action Plan Modal */}
      <Modal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title="Create Safety Action Plan"
        subtitle="Define the objective and target deadline, then assign tasks inline."
      >
        <form onSubmit={createPlan} className="space-y-4">
          <div>
            <label className="safora-label">Plan Title *</label>
            <input
              required
              value={planTitle}
              onChange={(e) => setPlanTitle(e.target.value)}
              placeholder="e.g., Confined Space Rescue Readiness Plan"
              className="safora-input"
            />
          </div>
          <div>
            <label className="safora-label">Objective</label>
            <textarea
              rows={2}
              value={planObjective}
              onChange={(e) => setPlanObjective(e.target.value)}
              placeholder="Measurable safety goal for this action plan..."
              className="safora-input"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="safora-label">Site</label>
              <select
                value={planSite}
                onChange={(e) => setPlanSite(e.target.value as Exclude<SiteId, 'all'>)}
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
              <label className="safora-label">Owner</label>
              <select
                value={planOwner}
                onChange={(e) => setPlanOwner(e.target.value)}
                className="safora-input"
              >
                {TEAM_MEMBERS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="safora-label">Target Date</label>
              <input
                type="date"
                value={planTargetDate}
                onChange={(e) => setPlanTargetDate(e.target.value)}
                className="safora-input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setPlanModalOpen(false)} className="safora-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Create Plan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
