import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  FolderKanban,
  Plus,
  Search,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { ProjectMilestone, SafetyProject, SiteId } from '../types/safety';
import { SITES } from '../data/seedData';
import { KpiCard, Modal } from '../components/ui/Badges';
import { generateId, getSiteName } from '../utils/helpers';

const TEAM_ROSTER = [
  'Elena Vance',
  'Marcus Thorne',
  'Priya Nair',
  'David Kowalski',
  'Hannah Chen',
  'Carlos Mendez',
  'Nadia Al-Mansoor',
  'Liam Gallagher',
  'Rachel Kim',
  'Samuel Ortiz',
  'Jason Reid',
  'Tomoko Sato',
  'Omar Farooq',
];

function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function completionPct(project: SafetyProject): number {
  if (!project.milestones.length) return 0;
  const done = project.milestones.filter((m) => m.done).length;
  return Math.round((done / project.milestones.length) * 100);
}

interface ProjectsViewProps {
  projects: SafetyProject[];
  siteFilter: SiteId;
  isAdmin: boolean;
  onAddProject: (project: SafetyProject) => void;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
  onUpdateProject: (projectId: string, updater: (project: SafetyProject) => SafetyProject) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  siteFilter,
  isAdmin,
  onAddProject,
  onToggleMilestone,
  onUpdateProject,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState('all');

  // Create Project form
  const [title, setTitle] = useState('');
  const [siteId, setSiteId] = useState<Exclude<SiteId, 'all'>>('austin');
  const [owner, setOwner] = useState('Elena Vance');
  const [selectedTeam, setSelectedTeam] = useState<string[]>(['Elena Vance', 'Rachel Kim']);
  const [category, setCategory] = useState('Safety Improvement');
  const [dueDate, setDueDate] = useState('2027-02-01');
  const [milestoneText, setMilestoneText] = useState(
    'Complete site scoping\nProcure safety hardware\nInstall & verify controls\nFinal EHS sign-off'
  );

  // Per-project inline milestone & team draft state
  const [draftMsTitle, setDraftMsTitle] = useState<Record<string, string>>({});
  const [draftMsAssignee, setDraftMsAssignee] = useState<Record<string, string>>({});
  const [draftMsDue, setDraftMsDue] = useState<Record<string, string>>({});
  const [draftMember, setDraftMember] = useState<Record<string, string>>({});

  const scoped = projects.filter((p) => {
    const matchSite = siteFilter === 'all' || p.siteId === siteFilter;
    const teamList = p.team?.length ? p.team : [p.owner];
    const matchSearch =
      !search.trim() ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.owner.toLowerCase().includes(search.toLowerCase());
    const matchMember =
      memberFilter === 'all' ||
      teamList.includes(memberFilter) ||
      p.milestones.some((m) => m.assignee === memberFilter);
    return matchSite && matchSearch && matchMember;
  });

  const avgCompletion = scoped.length
    ? Math.round(scoped.reduce((sum, p) => sum + completionPct(p), 0) / scoped.length)
    : 0;
  const completedProjects = scoped.filter((p) => completionPct(p) === 100).length;
  const totalDoneMilestones = scoped.reduce(
    (sum, p) => sum + p.milestones.filter((m) => m.done).length,
    0
  );
  const totalMilestones = scoped.reduce((sum, p) => sum + p.milestones.length, 0);
  const uniqueMembers = new Set(
    scoped.flatMap((p) => [...(p.team?.length ? p.team : [p.owner])])
  ).size;

  const workloadByMember = (() => {
    const map = new Map<string, { total: number; done: number }>();
    scoped.forEach((p) => {
      p.milestones.forEach((m) => {
        const who = m.assignee || p.owner;
        const curr = map.get(who) ?? { total: 0, done: 0 };
        map.set(who, { total: curr.total + 1, done: curr.done + (m.done ? 1 : 0) });
      });
    });
    return Array.from(map.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.total - b.done - (a.total - a.done));
  })();

  const toggleCreateTeamMember = (member: string) => {
    setSelectedTeam((prev) =>
      prev.includes(member) ? prev.filter((m) => m !== member) : [...prev, member]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const lines = milestoneText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    const team = selectedTeam.length ? Array.from(new Set([owner, ...selectedTeam])) : [owner];
    onAddProject({
      id: generateId('PRJ'),
      title: title.trim(),
      siteId,
      owner,
      team,
      category: category.trim() || 'Safety',
      dueDate,
      milestones: lines.map((label, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        label,
        done: false,
        assignee: team[idx % team.length],
        dueDate,
      })),
    });
    setTitle('');
    setModalOpen(false);
  };

  const handleAddMember = (projectId: string) => {
    const candidate = draftMember[projectId];
    if (!candidate) return;
    onUpdateProject(projectId, (p) => {
      const current = p.team?.length ? p.team : [p.owner];
      if (current.includes(candidate)) return p;
      return { ...p, team: [...current, candidate] };
    });
    setDraftMember((prev) => ({ ...prev, [projectId]: '' }));
  };

  const handleRemoveMember = (projectId: string, member: string) => {
    onUpdateProject(projectId, (p) => {
      const current = p.team?.length ? p.team : [p.owner];
      if (current.length <= 1 || member === p.owner) return p;
      return { ...p, team: current.filter((m) => m !== member) };
    });
  };

  const handleUpdateMilestoneAssignee = (projectId: string, milestoneId: string, assignee: string) => {
    onUpdateProject(projectId, (p) => ({
      ...p,
      milestones: p.milestones.map((m) => (m.id === milestoneId ? { ...m, assignee } : m)),
    }));
  };

  const handleAddMilestone = (project: SafetyProject) => {
    const label = (draftMsTitle[project.id] ?? '').trim();
    if (!label) return;
    const team = project.team?.length ? project.team : [project.owner];
    const newMs: ProjectMilestone = {
      id: `m-${Date.now()}`,
      label,
      done: false,
      assignee: draftMsAssignee[project.id] || team[0],
      dueDate: draftMsDue[project.id] || project.dueDate,
    };
    onUpdateProject(project.id, (p) => ({ ...p, milestones: [...p.milestones, newMs] }));
    setDraftMsTitle((prev) => ({ ...prev, [project.id]: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Project Management & Milestones
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Coordinate safety initiatives with milestone ownership, team rosters, deadlines, and live progress.
          </p>
        </div>
        {isAdmin && (
          <button onClick={() => setModalOpen(true)} className="safora-btn-primary">
            <Plus className="h-4 w-4" /> New Project
          </button>
        )}
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Average Completion"
          value={`${avgCompletion}%`}
          subtitle={`across ${scoped.length} active projects`}
          icon={<FolderKanban className="h-5 w-5" />}
          accent="brand"
        />
        <KpiCard
          title="Completed Projects"
          value={`${completedProjects} / ${scoped.length}`}
          subtitle="at 100% milestone sign-off"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="sky"
        />
        <KpiCard
          title="Milestones Delivered"
          value={`${totalDoneMilestones} / ${totalMilestones}`}
          subtitle="live checklist progress"
          icon={<Calendar className="h-5 w-5" />}
          accent="violet"
        />
        <KpiCard
          title="Assigned Team Members"
          value={uniqueMembers}
          subtitle="active project contributors"
          icon={<Users className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {/* Team Workload Breakdown */}
      {workloadByMember.length > 0 && (
        <div className="safora-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Users className="h-4 w-4 text-brand-500" />
              Team Milestone Workload
            </h2>
            <span className="text-xs text-slate-400">
              Click any member to filter their projects
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {workloadByMember.map((w) => {
              const pct = w.total ? Math.round((w.done / w.total) * 100) : 0;
              const isSelected = memberFilter === w.name;
              return (
                <button
                  key={w.name}
                  type="button"
                  onClick={() => setMemberFilter(isSelected ? 'all' : w.name)}
                  className={`rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-500/10'
                      : 'border-slate-100 bg-slate-50/70 hover:border-brand-300 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-teal-700 text-[9px] font-bold text-white">
                        {initialsOf(w.name)}
                      </span>
                      <span className="truncate">{w.name}</span>
                    </span>
                    <span className="text-[11px] font-bold tabular-nums text-brand-600 dark:text-brand-400">
                      {w.done}/{w.total}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full ${pct === 100 ? 'bg-emerald-500' : 'bg-brand-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Team Filter */}
      <div className="safora-card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, categories, or project leads..."
            className="safora-input pl-9"
          />
        </div>
        <select
          value={memberFilter}
          onChange={(e) => setMemberFilter(e.target.value)}
          className="safora-input w-auto py-2 text-xs font-semibold"
        >
          <option value="all">All Team Members</option>
          {TEAM_ROSTER.map((member) => (
            <option key={member} value={member}>
              {member}
            </option>
          ))}
        </select>
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {scoped.map((project) => {
          const pct = completionPct(project);
          const team = project.team?.length ? project.team : [project.owner];
          const availableToAdd = TEAM_ROSTER.filter((m) => !team.includes(m));
          const status =
            pct === 100
              ? { label: 'Completed', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' }
              : pct >= 60
              ? { label: 'On Track', cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' }
              : pct >= 30
              ? { label: 'In Progress', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' }
              : { label: 'Starting', cls: 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300' };

          const barColor =
            pct === 100
              ? 'bg-emerald-500'
              : pct >= 60
              ? 'bg-brand-500'
              : pct >= 30
              ? 'bg-amber-500'
              : 'bg-slate-400';

          return (
            <div key={project.id} className="safora-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">{project.id}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {project.category}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                    {project.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {getSiteName(project.siteId)} · Lead: <span className="font-semibold text-slate-700 dark:text-slate-200">{project.owner}</span>
                  </p>
                </div>
                <span className={`safora-badge shrink-0 ${status.cls}`}>{status.label}</span>
              </div>

              {/* Percentage Completion Bar */}
              <div className="mt-4 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-300">
                    Progress ({project.milestones.filter((m) => m.done).length}/{project.milestones.length} milestones)
                  </span>
                  <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {pct}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Team Assignment Roster */}
              <div className="mt-4 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Users className="h-3.5 w-3.5" /> Assigned Team ({team.length})
                  </span>
                  {availableToAdd.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={draftMember[project.id] ?? ''}
                        onChange={(e) =>
                          setDraftMember((prev) => ({ ...prev, [project.id]: e.target.value }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <option value="">+ Add member</option>
                        {availableToAdd.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAddMember(project.id)}
                        disabled={!draftMember[project.id]}
                        className="rounded-lg bg-brand-600 p-1.5 text-white transition hover:bg-brand-700 disabled:opacity-40 dark:bg-brand-500 dark:text-slate-950"
                        title="Assign member to project"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {team.map((member) => {
                    const isLead = member === project.owner;
                    return (
                      <span
                        key={member}
                        className={`inline-flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-[11px] font-semibold ${
                          isLead
                            ? 'bg-brand-500/15 text-brand-800 ring-1 ring-inset ring-brand-500/25 dark:text-brand-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-teal-700 text-[9px] font-bold text-white">
                          {initialsOf(member)}
                        </span>
                        {member}
                        {!isLead && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(project.id, member)}
                            className="ml-0.5 text-slate-400 hover:text-rose-500"
                            aria-label={`Remove ${member}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Milestones with Assignee & Due Date */}
              <div className="mt-4 space-y-2">
                {project.milestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2.5 transition hover:border-brand-300 sm:flex-row sm:items-center dark:border-slate-800"
                  >
                    <button
                      onClick={() => onToggleMilestone(project.id, m.id)}
                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                    >
                      {m.done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                      )}
                      <span
                        className={`text-xs font-medium ${
                          m.done
                            ? 'text-slate-400 line-through'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {m.label}
                      </span>
                    </button>

                    <div className="flex shrink-0 flex-wrap items-center gap-2 pl-6 sm:pl-0">
                      <select
                        value={m.assignee || project.owner}
                        onChange={(e) =>
                          handleUpdateMilestoneAssignee(project.id, m.id, e.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        aria-label="Milestone assignee"
                      >
                        {team.map((member) => (
                          <option key={member} value={member}>
                            {member}
                          </option>
                        ))}
                      </select>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Calendar className="h-3 w-3" /> {m.dueDate || project.dueDate}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Inline Add Milestone */}
              <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row dark:border-slate-800">
                <input
                  value={draftMsTitle[project.id] ?? ''}
                  onChange={(e) =>
                    setDraftMsTitle((prev) => ({ ...prev, [project.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddMilestone(project);
                    }
                  }}
                  placeholder="Add milestone..."
                  className="safora-input flex-1 py-1.5 text-xs"
                />
                <select
                  value={draftMsAssignee[project.id] ?? team[0]}
                  onChange={(e) =>
                    setDraftMsAssignee((prev) => ({ ...prev, [project.id]: e.target.value }))
                  }
                  className="safora-input w-full py-1.5 text-xs sm:w-36"
                >
                  {team.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={draftMsDue[project.id] ?? project.dueDate}
                  onChange={(e) =>
                    setDraftMsDue((prev) => ({ ...prev, [project.id]: e.target.value }))
                  }
                  className="safora-input w-full py-1.5 text-xs sm:w-32"
                />
                <button
                  type="button"
                  onClick={() => handleAddMilestone(project)}
                  className="safora-btn-secondary shrink-0 py-1.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" /> Lead: {project.owner}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Calendar className="h-3.5 w-3.5" /> Target: {project.dueDate}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Project Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Safety Project"
        subtitle="Assign a project lead, select team members, and define initial milestones."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="safora-label">Project Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Automated Spill Containment Upgrade"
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
              <label className="safora-label">Category</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} className="safora-input" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="safora-label">Project Lead</label>
              <select
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="safora-input"
              >
                {TEAM_ROSTER.map((m) => (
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
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="safora-input"
              />
            </div>
          </div>
          <div>
            <label className="safora-label">Assign Team Members</label>
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
              {TEAM_ROSTER.map((member) => {
                const active = member === owner || selectedTeam.includes(member);
                return (
                  <button
                    key={member}
                    type="button"
                    onClick={() => toggleCreateTeamMember(member)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-brand-600 text-white dark:bg-brand-500 dark:text-slate-950'
                        : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {member}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="safora-label">Milestones (one per line) *</label>
            <textarea
              rows={4}
              required
              value={milestoneText}
              onChange={(e) => setMilestoneText(e.target.value)}
              className="safora-input font-mono text-xs"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="safora-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="safora-btn-primary">
              Create Project
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
