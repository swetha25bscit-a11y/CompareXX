import React from 'react';
import { Bell, Check, Trash2, ArrowLeft, CalendarClock, Sparkles } from 'lucide-react';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'Saved Update' | 'Application Reminder';
  date: string;
  read: boolean;
}

interface NotificationsScreenProps {
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onBack: () => void;
}

export function NotificationsScreen({
  notifications,
  onMarkRead,
  onDelete,
  onClearAll,
  onBack,
}: NotificationsScreenProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-neutral-200 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {notifications.length > 0 && (
          <button
            onClick={onClearAll}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All
          </button>
        )}
      </div>

      {/* Header */}
      <div className="bg-[#111111] text-white border border-[#D4AF37]/30 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/20 flex items-center justify-center">
            <Bell className="w-5 h-5 text-[#D4AF37]" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Notifications &amp; Reminders</h2>
            <p className="text-xs text-neutral-300">
              {unreadCount} unread • {notifications.length} total
            </p>
          </div>
        </div>
      </div>

      {/* Notification List */}
      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center space-y-2">
          <Bell className="w-8 h-8 text-neutral-300 mx-auto" />
          <p className="text-sm font-bold text-neutral-800">No reminders</p>
          <p className="text-xs text-neutral-500">
            You&apos;re all caught up! Saved scheme updates and application reminders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-4 shadow-sm space-y-2 transition ${
                item.read
                  ? 'bg-white border-neutral-200/80 opacity-80'
                  : 'bg-white border-[#D4AF37]/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                    item.type === 'Saved Update'
                      ? 'bg-[#FEF6DC] text-[#9A7B1C]'
                      : 'bg-neutral-100 text-neutral-800'
                  }`}
                >
                  {item.type === 'Saved Update' ? (
                    <Sparkles className="w-3 h-3" />
                  ) : (
                    <CalendarClock className="w-3 h-3" />
                  )}
                  {item.type}
                </span>
                <span className="text-[11px] text-neutral-400">{item.date}</span>
              </div>

              <h3 className="text-sm font-bold text-neutral-900">{item.title}</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">{item.message}</p>

              <div className="flex items-center justify-end gap-2 pt-1">
                {!item.read && (
                  <button
                    onClick={() => onMarkRead(item.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    <Check className="w-3 h-3" />
                    Mark Read
                  </button>
                )}
                <button
                  onClick={() => onDelete(item.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-600 hover:text-red-600"
                >
                  <Trash2 className="w-3 h-3" />
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
