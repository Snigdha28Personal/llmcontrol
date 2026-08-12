"use client";

import React from "react";
import { Activity, ArrowUpRight, ArrowDownRight, AlertTriangle, ShieldCheck, Clock, DollarSign, CheckCircle2, TrendingUp, Cpu } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface OverviewViewProps {
  healthData: any;
  incidents: any[];
  onNavigateToIncident: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  healthData,
  incidents,
  onNavigateToIncident
}) => {
  const activeIncident = incidents?.find((i) => i.status === "OPEN");

  const trendData = [
    { day: "Day 1", quality: 93, latency: 1.4, cost: 2.1, hallucination: 3.1 },
    { day: "Day 2", quality: 92, latency: 1.4, cost: 2.2, hallucination: 3.0 },
    { day: "Day 3", quality: 94, latency: 1.5, cost: 2.15, hallucination: 2.9 },
    { day: "Day 4", quality: 91, latency: 1.45, cost: 2.25, hallucination: 3.3 },
    { day: "Day 5", quality: 84, latency: 1.95, cost: 3.10, hallucination: 6.1 }, // Prompt V3 Incident
    { day: "Day 6", quality: 85, latency: 1.90, cost: 3.05, hallucination: 5.9 },
    { day: "Day 7", quality: 92, latency: 1.42, cost: 2.18, hallucination: 3.2 }  // Post Rollback
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">LLM Production Control Center</h1>
          <p className="text-sm text-slate-400">
            Real-time observability, AI quality evaluation, cost optimization, and automated incident diagnosis for AI Customer Support Copilot.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="rounded border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
            Active App: <strong className="text-cyan-400">Support Copilot</strong>
          </span>
          <span className="rounded border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
            Active Prompt: <strong className="text-cyan-400">{healthData?.active_prompt || "support-copilot-v2"}</strong>
          </span>
        </div>
      </div>

      {/* Active Incident Alert Banner */}
      {activeIncident && (
        <div className="rounded-xl border border-rose-500/40 bg-gradient-to-r from-rose-950/80 via-slate-900 to-rose-950/80 p-4 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <div className="rounded-lg bg-rose-500/20 p-2 text-rose-400">
                <AlertTriangle className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="rounded bg-rose-500/30 px-2 py-0.5 text-[10px] font-bold text-rose-300 border border-rose-500/50">
                    CRITICAL INCIDENT DETECTED
                  </span>
                  <span className="text-xs font-mono text-slate-400">{activeIncident.id}</span>
                </div>
                <h3 className="text-base font-semibold text-white mt-0.5">{activeIncident.title}</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Python Engine detected regression: Quality dropped -7%, P95 Latency spiked +26%, Hallucinations rose to 6.1%. Correlates with Prompt V3 deployment.
                </p>
              </div>
            </div>
            <button
              onClick={onNavigateToIncident}
              className="whitespace-nowrap rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-rose-500 transition"
            >
              Investigate & Execute Rollback →
            </button>
          </div>
        </div>
      )}

      {/* Main KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Composite AI Health Score */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">AI Health Score</span>
            <Activity className="h-5 w-5 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline space-x-3">
            <span className="text-4xl font-extrabold text-white">{healthData?.health_score || 87}</span>
            <span className="text-sm font-medium text-slate-400">/ 100</span>
            <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${
              (healthData?.health_score || 87) >= 80 ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
            }`}>
              {healthData?.health_grade || "Good"}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Weighted calculation: Quality (30%), Reliability (20%), Latency (20%), Cost (15%), Safety (15%)
          </p>
        </div>

        {/* Quality Score */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quality Score</span>
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white">{healthData?.components?.quality || 92}%</span>
            <div className="flex items-center text-xs font-medium text-emerald-400">
              <ArrowUpRight className="h-4 w-4 mr-0.5" />
              +3.2% vs baseline
            </div>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800">
            <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${healthData?.components?.quality || 92}%` }} />
          </div>
        </div>

        {/* P95 Latency */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">P95 Latency</span>
            <Clock className="h-5 w-5 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white">1.42s</span>
            <div className="flex items-center text-xs font-medium text-amber-400">
              <ArrowUpRight className="h-4 w-4 mr-0.5" />
              +7.1% vs target
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Target SLA: &lt; 1.50s | P50: 0.94s | P99: 2.10s
          </p>
        </div>

        {/* Cost per 1K Requests */}
        <div className="glass-panel glass-panel-hover rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cost / 1K Requests</span>
            <DollarSign className="h-5 w-5 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white">$2.18</span>
            <div className="flex items-center text-xs font-medium text-emerald-400">
              <ArrowDownRight className="h-4 w-4 mr-0.5" />
              -11.4% token optimization
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Cost per Successful Outcome: <strong className="text-slate-200">$2.37</strong>
          </p>
        </div>
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">System Reliability</span>
            <div className="text-xl font-bold text-white mt-1">98.4%</div>
          </div>
          <span className="rounded bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 text-xs text-emerald-400 font-mono">
            SLA PASS
          </span>
        </div>

        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">Hallucination Rate</span>
            <div className="text-xl font-bold text-white mt-1">3.2%</div>
          </div>
          <span className="rounded bg-cyan-500/10 border border-cyan-500/30 px-2 py-1 text-xs text-cyan-400 font-mono">
            HEURISTIC ENGINE
          </span>
        </div>

        <div className="glass-panel rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">User Satisfaction</span>
            <div className="text-xl font-bold text-white mt-1">91.0%</div>
          </div>
          <span className="rounded bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 text-xs text-emerald-400 font-mono">
            POSITIVE FEEDBACK
          </span>
        </div>
      </div>

      {/* Production Telemetry Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Quality Score Trend Chart */}
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">AI Response Quality Trend</h3>
              <p className="text-xs text-slate-400">Daily average score across 520 synthetic support requests</p>
            </div>
            <TrendingUp className="h-5 w-5 text-cyan-400" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="qualityColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis domain={[75, 100]} stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                <Area type="monotone" dataKey="quality" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#qualityColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latency and Hallucination Chart */}
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">P95 Latency & Hallucination Correlation</h3>
              <p className="text-xs text-slate-400">Latency spike correlates with hallucination increase during Prompt V3 test</p>
            </div>
            <Cpu className="h-5 w-5 text-amber-400" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="latencyColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis domain={[0, 3]} stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                <Area type="monotone" dataKey="latency" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#latencyColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
