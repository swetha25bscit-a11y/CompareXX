import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Shield,
  ShieldCheck,
  User as UserIcon,
  XCircle,
  Lock,
} from 'lucide-react';
import { AuthSession, StoredUserRecord, listPublicUsers, updateUserAccessLevel } from '../utils/auth';
import { AccessLevel, PERMISSION_MATRIX, hasPermission } from '../utils/rbac';

interface AdminUsersViewProps {
  currentUser: AuthSession;
  onShowToast: (msg: string) => void;
}

type PublicUser = Omit<StoredUserRecord, 'saltHex' | 'hashHex'>;

export const AccessDeniedCard: React.FC<{ title?: string; message?: string }> = ({
  title = 'Administrator Access Required',
  message = 'Your current User role does not have permission to view this module. Contact an EHS Admin to request elevated access.',
}) => (
  <div className="safora-card mx-auto flex max-w-lg flex-col items-center p-10 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
      <Lock className="h-7 w-7" />
    </div>
    <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">{title}</h2>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{message}</p>
  </div>
);

export const AdminUsersView: React.FC<AdminUsersViewProps> = ({ currentUser, onShowToast }) => {
  const [users, setUsers] = useState<PublicUser[]>([]);

  useEffect(() => {
    setUsers(listPublicUsers());
  }, []);

  if (currentUser.accessLevel !== 'admin') {
    return <AccessDeniedCard />;
  }

  const toggleRole = (user: PublicUser) => {
    if (user.id === currentUser.userId) return;
    const nextLevel: AccessLevel = user.accessLevel === 'admin' ? 'user' : 'admin';
    const updated = updateUserAccessLevel(user.id, nextLevel);
    setUsers(updated);
    onShowToast(`${user.name} is now set to ${nextLevel === 'admin' ? 'Admin' : 'User'} access.`);
  };

  const adminCount = users.filter((u) => u.accessLevel === 'admin').length;
  const userCount = users.filter((u) => u.accessLevel === 'user').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin Only
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Roles & Access Control
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage Admin and User privileges and review workspace RBAC permissions.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="safora-card px-4 py-2.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Admins</p>
            <p className="text-xl font-extrabold text-amber-600 dark:text-amber-400">{adminCount}</p>
          </div>
          <div className="safora-card px-4 py-2.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Users</p>
            <p className="text-xl font-extrabold text-sky-600 dark:text-sky-400">{userCount}</p>
          </div>
        </div>
      </div>

      {/* Registered Users Table */}
      <div className="safora-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Registered Accounts
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">Account</th>
                <th className="px-5 py-3.5">Job Title</th>
                <th className="px-5 py-3.5">Access Level</th>
                <th className="px-5 py-3.5 text-right">Role Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => {
                const isSelf = u.id === currentUser.userId;
                const isAdmin = u.accessLevel === 'admin';
                return (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-teal-700 text-xs font-bold text-white">
                          {u.initials}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {u.name}{' '}
                            {isSelf && (
                              <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                      {u.role}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`safora-badge ${
                          isAdmin
                            ? 'bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/30 dark:text-amber-300'
                            : 'bg-sky-500/15 text-sky-700 ring-1 ring-inset ring-sky-500/30 dark:text-sky-300'
                        }`}
                      >
                        {isAdmin ? <Shield className="h-3 w-3" /> : <UserIcon className="h-3 w-3" />}
                        {isAdmin ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      {isSelf ? (
                        <span className="text-xs font-medium text-slate-400">Current session</span>
                      ) : (
                        <button
                          onClick={() => toggleRole(u)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {isAdmin ? 'Demote to User' : 'Promote to Admin'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* RBAC Permission Matrix */}
      <div className="safora-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Permission Matrix (Admin vs. User)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">Capability</th>
                <th className="px-5 py-3.5 text-center">Admin</th>
                <th className="px-5 py-3.5 text-center">User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {PERMISSION_MATRIX.map((row) => (
                <tr key={row.permission} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">{row.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{row.description}</p>
                  </td>
                  <td className="px-5 py-3 text-center">
                    {hasPermission('admin', row.permission) ? (
                      <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-500" />
                    ) : (
                      <XCircle className="mx-auto h-5 w-5 text-slate-300 dark:text-slate-700" />
                    )}
                  </td>
                  <td className="px-5 py-3 text-center">
                    {hasPermission('user', row.permission) ? (
                      <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-500" />
                    ) : (
                      <XCircle className="mx-auto h-5 w-5 text-slate-300 dark:text-slate-700" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
