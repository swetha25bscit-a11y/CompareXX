import React from 'react';
import {
  Activity,
  Radio,
  AlertTriangle,
  ClipboardCheck,
  FileKey2,
  ShieldAlert,
  Scale,
  CheckSquare,
  FolderKanban,
  Gauge,
  Sparkles,
  ListTodo,
  GraduationCap,
  Wrench,
  Siren,
  BookOpen,
  BarChart3,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react';
import { ModuleId } from '../../types/safety';
import { AccessLevel } from '../../utils/rbac';

export interface NavItem {
  id: ModuleId;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface SidebarProps {
  active: ModuleId;
  onSelect: (id: ModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  counts: {
    openIncidents: number;
    pendingPermits: number;
    openCapa: number;
    overdueTraining: number;
  };
  user: {
    name: string;
    role: string;
    initials: string;
    accessLevel: AccessLevel;
  };
  onLogout: () => void;
}

export const SaforaLogo: React.FC<{ collapsed?: boolean }> = ({ collapsed }) => (
  <div className="flex items-center gap-3">
    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-600 to-teal-800 shadow-glow">
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    </div>
    {!collapsed && (
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span className="text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white">
            Safora
          </span>
          <span className="rounded bg-brand-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
            EHS
          </span>
        </div>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Safety Management
        </p>
      </div>
    )}
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({
  active,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  counts,
  user,
  onLogout,
}) => {
  const isAdmin = user.accessLevel === 'admin';

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Command Center', group: 'Core', icon: Activity },
    { id: 'monitoring', label: 'Live Monitoring', group: 'Core', icon: Radio },
    { id: 'incidents', label: 'Incidents', group: 'Core', icon: AlertTriangle, badge: counts.openIncidents },
    { id: 'inspections', label: 'Inspections', group: 'Core', icon: ClipboardCheck },
    { id: 'permits', label: 'Permit to Work', group: 'Operations', icon: FileKey2, badge: counts.pendingPermits },
    { id: 'hazards', label: 'Hazard Register', group: 'Operations', icon: ShieldAlert },
    { id: 'risk', label: 'Risk Assessment', group: 'Operations', icon: Scale },
    { id: 'capa', label: 'CAPA Actions', group: 'Operations', icon: CheckSquare, badge: counts.openCapa },
    { id: 'projects', label: 'Project Progress', group: 'Operations', icon: FolderKanban },
    { id: 'readiness', label: 'Readiness Scores', group: 'Operations', icon: Gauge },
    { id: 'followup', label: 'Follow-Up Checklist', group: 'Operations', icon: Sparkles },
    { id: 'actions', label: 'Action Plans', group: 'Operations', icon: ListTodo },
    { id: 'training', label: 'Training & Certs', group: 'People & Assets', icon: GraduationCap, badge: counts.overdueTraining },
    { id: 'assets', label: 'Safety Assets', group: 'People & Assets', icon: Wrench },
    { id: 'emergency', label: 'Emergency Resp.', group: 'People & Assets', icon: Siren },
    { id: 'resources', label: 'Safety Resources', group: 'People & Assets', icon: BookOpen },
    ...(isAdmin
      ? [
          { id: 'reports' as ModuleId, label: 'Reports & Export', group: 'Administration', icon: BarChart3 },
          { id: 'admin' as ModuleId, label: 'Access Control', group: 'Administration', icon: ShieldCheck },
        ]
      : []),
  ];

  const groups = isAdmin
    ? ['Core', 'Operations', 'People & Assets', 'Administration']
    : ['Core', 'Operations', 'People & Assets'];

  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white dark:bg-slate-925">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800/80">
        <SaforaLogo collapsed={!isMobile && collapsed} />
        {isMobile ? (
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:inline-flex dark:hover:bg-slate-800 dark:hover:text-slate-200"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group}>
            {(!collapsed || isMobile) && (
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                {group}
              </p>
            )}
            <div className="space-y-1">
              {navItems
                .filter((item) => item.group === group)
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = active === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelect(item.id);
                        if (isMobile) onCloseMobile();
                      }}
                      title={!isMobile && collapsed ? item.label : undefined}
                      className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-500/20 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-400/20'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-3 truncate">
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 transition ${
                            isActive
                              ? 'text-brand-600 dark:text-brand-400'
                              : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                          }`}
                        />
                        {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                      </span>
                      {(!collapsed || isMobile) && item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isActive
                              ? 'bg-brand-600 text-white dark:bg-brand-400 dark:text-slate-950'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {(!collapsed || isMobile) && (
        <div className="border-t border-slate-100 p-4 dark:border-slate-800/80">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-teal-700 text-xs font-bold text-white">
              {user.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {user.name}
                </p>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                    isAdmin
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                  }`}
                >
                  {isAdmin ? 'Admin' : 'User'}
                </span>
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user.role}
              </p>
            </div>
            <button
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200/80 transition-all duration-200 lg:block dark:border-slate-800/80 ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 shadow-2xl dark:border-slate-800">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
