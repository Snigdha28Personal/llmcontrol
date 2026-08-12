"use client";

import React from "react";
import { ShieldAlert, AlertTriangle, CheckCircle2, Bell } from "lucide-react";

interface IncidentsViewProps {
  incidents: any[];
  alerts: any[];
  onSelectIncident: (inc: any) => void;
}

export const IncidentsView: React.FC<IncidentsViewProps> = ({ incidents, alerts, onSelectIncident }) => {
  const incList = incidents || [];
  const alertList = alerts || [];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-white">Incidents & Threshold Alerts</h1>
        <p className="text-xs text-slate-400">
          Automated alert evaluation and incident correlation engine grouping metric anomalies into actionable incidents.
        </p>
      </div>

      {/* Incidents Table */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white">Active & Past Incidents</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800 uppercase">
              <tr>
                <th className="px-4 py-2.5">ID</th>
                <th className="px-4 py-2.5">Title</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Severity</th>
                <th className="px-4 py-2.5">Detected At</th>
                <th className="px-4 py-2.5">Affected Prompt</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {incList.map((inc) => (
                <tr key={inc.id} className="hover:bg-slate-900/50">
                  <td className="px-4 py-3 font-mono font-bold text-cyan-400">{inc.id}</td>
                  <td className="px-4 py-3 font-medium text-white">{inc.title}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      inc.status === 'OPEN' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {inc.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-rose-400">{inc.severity}</td>
                  <td className="px-4 py-3 font-mono text-slate-400">{inc.detected_at?.substring(0, 16)}</td>
                  <td className="px-4 py-3 font-mono text-slate-300">{inc.affected_prompt}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onSelectIncident(inc)}
                      className="rounded bg-rose-950 hover:bg-rose-900 px-3 py-1 text-rose-300 font-medium border border-rose-800/50 transition"
                    >
                      Inspect RCA →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Threshold Alerts List */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <div className="flex items-center space-x-2">
          <Bell className="h-5 w-5 text-amber-400" />
          <h3 className="text-sm font-bold text-white">System Alert Rules & Firing Status</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {alertList.map((alt, idx) => (
            <div key={idx} className="rounded-lg bg-slate-900 p-4 border border-slate-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-200">{alt.metric}</span>
                <span className={`rounded px-1.5 py-0.2 text-[9px] font-bold ${
                  alt.status === 'FIRING' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-400'
                }`}>
                  {alt.status}
                </span>
              </div>
              <p className="text-slate-400 font-mono">Threshold: {alt.threshold} | Current: <strong className="text-white">{alt.current_value}</strong></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
