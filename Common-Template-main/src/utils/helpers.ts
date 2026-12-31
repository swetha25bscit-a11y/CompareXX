import { SITES } from '../data/seedData';
import { SiteId } from '../types/safety';

export function getSiteName(siteId: SiteId | 'global'): string {
  if (siteId === 'all') return 'All Sites';
  if (siteId === 'global') return 'Global Command';
  return SITES.find((s) => s.id === siteId)?.name ?? siteId;
}

export function getSiteShort(siteId: Exclude<SiteId, 'all'> | 'global'): string {
  if (siteId === 'global') return 'Global';
  return SITES.find((s) => s.id === siteId)?.location.split(',')[0] ?? siteId;
}

export function riskScore(likelihood: number, severity: number): number {
  return likelihood * severity;
}

export function riskLabel(score: number): {
  label: 'Critical' | 'High' | 'Medium' | 'Low';
  colorClass: string;
  cellClass: string;
} {
  if (score >= 15) {
    return {
      label: 'Critical',
      colorClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-inset ring-rose-500/25',
      cellClass: 'bg-rose-500/90 text-white hover:bg-rose-600',
    };
  }
  if (score >= 10) {
    return {
      label: 'High',
      colorClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 ring-1 ring-inset ring-orange-500/25',
      cellClass: 'bg-orange-400/90 text-white hover:bg-orange-500',
    };
  }
  if (score >= 5) {
    return {
      label: 'Medium',
      colorClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-inset ring-amber-500/25',
      cellClass: 'bg-amber-300/90 text-slate-900 hover:bg-amber-400',
    };
  }
  return {
    label: 'Low',
    colorClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-500/25',
    cellClass: 'bg-emerald-200/90 text-emerald-950 hover:bg-emerald-300 dark:bg-emerald-700/70 dark:text-emerald-50',
  };
}

export type PriorityLevel = 'P1 Urgent' | 'P2 High' | 'P3 Medium' | 'P4 Low';

export function computePriority(score: number): {
  level: PriorityLevel;
  sla: string;
  colorClass: string;
} {
  if (score >= 15) {
    return {
      level: 'P1 Urgent',
      sla: 'Immediate (<4h)',
      colorClass: 'bg-rose-600 text-white',
    };
  }
  if (score >= 10) {
    return {
      level: 'P2 High',
      sla: 'Within 24h',
      colorClass: 'bg-orange-500 text-white',
    };
  }
  if (score >= 5) {
    return {
      level: 'P3 Medium',
      sla: 'Within 7 days',
      colorClass: 'bg-amber-400 text-slate-950',
    };
  }
  return {
    level: 'P4 Low',
    sla: 'Within 30 days',
    colorClass: 'bg-emerald-500 text-white',
  };
}

export function exportCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? '';
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateId(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  return `${prefix}-${num}`;
}
