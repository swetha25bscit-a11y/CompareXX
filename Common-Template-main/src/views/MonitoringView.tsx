import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Gauge,
  Pause,
  Play,
  Radio,
  RefreshCw,
  ShieldCheck,
  Thermometer,
  Volume2,
  Wind,
  Zap,
} from 'lucide-react';
import { SITES } from '../data/seedData';
import { SiteId } from '../types/safety';
import { getSiteShort } from '../utils/helpers';

interface SensorReading {
  id: string;
  siteId: Exclude<SiteId, 'all'>;
  zone: string;
  metric: 'VOC Air Quality' | 'Noise Level' | 'Ambient Temp' | 'Combustible Gas (LEL)' | 'Arc-Flash Relay';
  value: number;
  unit: string;
  threshold: number;
  status: 'Normal' | 'Caution' | 'Alert';
  acknowledged: boolean;
}

interface MonitoringViewProps {
  siteFilter: SiteId;
  onEscalateAlert: (title: string, siteId: Exclude<SiteId, 'all'>, area: string) => void;
}

const INITIAL_SENSORS: SensorReading[] = [
  { id: 'SNS-101', siteId: 'austin', zone: 'Paint Line A', metric: 'VOC Air Quality', value: 18, unit: 'ppm', threshold: 25, status: 'Normal', acknowledged: false },
  { id: 'SNS-102', siteId: 'austin', zone: 'Assembly Bay 2', metric: 'Noise Level', value: 82, unit: 'dB', threshold: 85, status: 'Caution', acknowledged: false },
  { id: 'SNS-103', siteId: 'houston', zone: 'Substation East', metric: 'Arc-Flash Relay', value: 94, unit: '% health', threshold: 100, status: 'Alert', acknowledged: false },
  { id: 'SNS-104', siteId: 'houston', zone: 'Tank Farm North', metric: 'Combustible Gas (LEL)', value: 4, unit: '% LEL', threshold: 10, status: 'Normal', acknowledged: false },
  { id: 'SNS-105', siteId: 'denver', zone: 'Cold Storage Aisle 12', metric: 'Ambient Temp', value: 2.4, unit: '°C', threshold: 6, status: 'Normal', acknowledged: false },
  { id: 'SNS-106', siteId: 'detroit', zone: 'Stamping Bay B', metric: 'Noise Level', value: 87, unit: 'dB', threshold: 85, status: 'Alert', acknowledged: false },
  { id: 'SNS-107', siteId: 'detroit', zone: 'Robotics Cell 4', metric: 'VOC Air Quality', value: 12, unit: 'ppm', threshold: 25, status: 'Normal', acknowledged: false },
  { id: 'SNS-108', siteId: 'denver', zone: 'Loading Dock 1–3', metric: 'VOC Air Quality', value: 14, unit: 'ppm', threshold: 25, status: 'Normal', acknowledged: false },
];

export const MonitoringView: React.FC<MonitoringViewProps> = ({
  siteFilter,
  onEscalateAlert,
}) => {
  const [sensors, setSensors] = useState<SensorReading[]>(INITIAL_SENSORS);
  const [live, setLive] = useState(true);
  const [lastSync, setLastSync] = useState<string>(new Date().toLocaleTimeString());

  const jitterSensors = () => {
    setSensors((prev) =>
      prev.map((s) => {
        if (s.metric === 'Arc-Flash Relay') return s;
        const delta = s.metric === 'Ambient Temp' ? (Math.random() - 0.5) * 0.4 : (Math.random() - 0.5) * 2;
        const nextVal = Math.max(0, Number((s.value + delta).toFixed(s.metric === 'Ambient Temp' ? 1 : 0)));
        let status: SensorReading['status'] = 'Normal';
        if (nextVal > s.threshold) status = 'Alert';
        else if (nextVal >= s.threshold * 0.88) status = 'Caution';
        return { ...s, value: nextVal, status };
      })
    );
    setLastSync(new Date().toLocaleTimeString());
  };

  useEffect(() => {
    if (!live) return;
    const timer = setInterval(jitterSensors, 5000);
    return () => clearInterval(timer);
  }, [live]);

  const scopedSensors = sensors.filter((s) => siteFilter === 'all' || s.siteId === siteFilter);
  const normalCount = scopedSensors.filter((s) => s.status === 'Normal').length;
  const cautionCount = scopedSensors.filter((s) => s.status === 'Caution').length;
  const alertCount = scopedSensors.filter((s) => s.status === 'Alert').length;

  const ackSensor = (id: string) => {
    setSensors((prev) => prev.map((s) => (s.id === id ? { ...s, acknowledged: true } : s)));
  };

  const iconForMetric = (metric: SensorReading['metric']) => {
    if (metric === 'VOC Air Quality') return <Wind className="h-4 w-4 text-sky-500" />;
    if (metric === 'Noise Level') return <Volume2 className="h-4 w-4 text-violet-500" />;
    if (metric === 'Ambient Temp') return <Thermometer className="h-4 w-4 text-amber-500" />;
    if (metric === 'Combustible Gas (LEL)') return <Gauge className="h-4 w-4 text-orange-500" />;
    return <Zap className="h-4 w-4 text-rose-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <span className={`h-2 w-2 rounded-full bg-emerald-500 ${live ? 'animate-pulse' : ''}`} />
            {live ? 'Live Telemetry Active' : 'Feed Paused'} · Updated {lastSync}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Safety Status Monitoring
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Continuous environmental, noise, gas, and electrical safety telemetry across active sites.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setLive((v) => !v)}
            className="safora-btn-secondary text-xs"
          >
            {live ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {live ? 'Pause Live' : 'Resume Live'}
          </button>
          <button onClick={jitterSensors} className="safora-btn-primary text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Now
          </button>
        </div>
      </div>

      {/* Status Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="safora-card flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Normal Zones</p>
            <p className="mt-1 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {normalCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
        <div className="safora-card flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Caution Watch</p>
            <p className="mt-1 text-3xl font-extrabold text-amber-600 dark:text-amber-400">
              {cautionCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Radio className="h-5 w-5" />
          </div>
        </div>
        <div className="safora-card flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Alerts</p>
            <p className="mt-1 text-3xl font-extrabold text-rose-600 dark:text-rose-400">
              {alertCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Site Operational Status Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SITES.filter((s) => siteFilter === 'all' || s.id === siteFilter).map((site) => {
          const siteAlerts = sensors.filter((x) => x.siteId === site.id && x.status === 'Alert').length;
          const siteCaution = sensors.filter((x) => x.siteId === site.id && x.status === 'Caution').length;
          const overall = siteAlerts > 0 ? 'Alert' : siteCaution > 0 ? 'Caution' : 'Normal';
          return (
            <div key={site.id} className="safora-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{site.name}</p>
                  <p className="text-xs text-slate-500">{site.location}</p>
                </div>
                <span
                  className={`safora-badge ${
                    overall === 'Normal'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : overall === 'Caution'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {overall}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-500" /> {site.compliance}% compliant
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {site.workers} on-site
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Sensor Telemetry Table */}
      <div className="safora-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-brand-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Real-Time Sensor Feed & Thresholds
            </h2>
          </div>
          <span className="text-xs text-slate-400">{scopedSensors.length} monitored zones</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                <th className="px-5 py-3.5">Sensor Zone</th>
                <th className="px-5 py-3.5">Metric</th>
                <th className="px-5 py-3.5">Reading vs. Limit</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scopedSensors.map((s) => {
                const pct = Math.min(100, Math.round((s.value / s.threshold) * 100));
                return (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{s.zone}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {s.id} · {getSiteShort(s.siteId)}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span className="inline-flex items-center gap-2">
                        {iconForMetric(s.metric)} {s.metric}
                      </span>
                    </td>
                    <td className="min-w-[180px] px-5 py-4">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-900 dark:text-white">
                          {s.value} {s.unit}
                        </span>
                        <span className="text-slate-400">Limit: {s.threshold} {s.unit}</span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            s.status === 'Alert'
                              ? 'bg-rose-500'
                              : s.status === 'Caution'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`safora-badge ${
                          s.status === 'Normal'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : s.status === 'Caution'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      {s.status !== 'Normal' ? (
                        <div className="inline-flex items-center gap-2">
                          {!s.acknowledged && (
                            <button
                              onClick={() => ackSensor(s.id)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                            >
                              Acknowledge
                            </button>
                          )}
                          <button
                            onClick={() =>
                              onEscalateAlert(
                                `${s.metric} threshold exceeded (${s.value} ${s.unit})`,
                                s.siteId,
                                s.zone
                              )
                            }
                            className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            Escalate
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Nominal</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
