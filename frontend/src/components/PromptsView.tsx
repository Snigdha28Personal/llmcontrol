"use client";

import React, { useState } from "react";
import { GitBranch, ArrowRight, CheckCircle2, AlertTriangle, Layers } from "lucide-react";
import { comparePrompts } from "@/lib/api";

interface PromptsViewProps {
  prompts: any[];
}

export const PromptsView: React.FC<PromptsViewProps> = ({ prompts }) => {
  const [versionA, setVersionA] = useState("support-copilot-v2");
  const [versionB, setVersionB] = useState("support-copilot-v3");
  const [comparisonResult, setComparisonResult] = useState<any | null>(null);
  const [isComparing, setIsComparing] = useState(false);

  const promptList = prompts || [];

  const handleCompare = async () => {
    setIsComparing(true);
    try {
      const res = await comparePrompts(versionA, versionB);
      setComparisonResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-white">Prompt Version Management & Regression Comparison</h1>
        <p className="text-xs text-slate-400">
          Track prompt iterations, template states (Draft, Testing, Production, Archived), and perform side-by-side metric comparison.
        </p>
      </div>

      {/* Prompt Registry Table */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white">Prompt Version Registry</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800 uppercase">
              <tr>
                <th className="px-4 py-2.5">Version</th>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Quality</th>
                <th className="px-4 py-2.5">Groundedness</th>
                <th className="px-4 py-2.5">P95 Latency</th>
                <th className="px-4 py-2.5">Cost / 1K</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {promptList.map((p) => (
                <tr key={p.id} className="hover:bg-slate-900/50">
                  <td className="px-4 py-3 font-mono font-bold text-cyan-400">{p.version}</td>
                  <td className="px-4 py-3 font-medium text-white">{p.name}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      p.status === 'PRODUCTION' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
                      p.status === 'TESTING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-200">{Math.round((p.metrics?.quality_score || 0.9) * 100)}%</td>
                  <td className="px-4 py-3 text-slate-300">{Math.round((p.metrics?.groundedness || 0.9) * 100)}%</td>
                  <td className="px-4 py-3 font-mono text-slate-300">{p.metrics?.p95_latency_ms}ms</td>
                  <td className="px-4 py-3 font-mono text-emerald-400">${p.metrics?.cost_per_1k}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Side-by-Side Prompt Comparator */}
      <div className="glass-panel rounded-xl p-6 space-y-5 border border-cyan-500/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white">Side-by-Side Version Comparator</h3>
            <p className="text-xs text-slate-400">Evaluate metric diffs between baseline and treatment prompt versions</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={versionA}
              onChange={(e) => setVersionA(e.target.value)}
              className="rounded bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
            >
              {promptList.map((p) => (
                <option key={p.version} value={p.version}>{p.version}</option>
              ))}
            </select>
            <span className="text-xs font-bold text-slate-500">VS</span>
            <select
              value={versionB}
              onChange={(e) => setVersionB(e.target.value)}
              className="rounded bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
            >
              {promptList.map((p) => (
                <option key={p.version} value={p.version}>{p.version}</option>
              ))}
            </select>
            <button
              onClick={handleCompare}
              disabled={isComparing}
              className="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-4 py-1.5 text-xs font-bold text-white shadow-md transition"
            >
              {isComparing ? "Comparing..." : "Compare Diffs"}
            </button>
          </div>
        </div>

        {comparisonResult && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
              <div className="rounded-lg bg-slate-900 p-4 border border-slate-800 space-y-2">
                <span className="text-cyan-400 font-bold">{comparisonResult.prompt_a.version} (Control)</span>
                <p className="text-slate-300">{comparisonResult.prompt_a.template}</p>
              </div>

              <div className="rounded-lg bg-slate-900 p-4 border border-slate-800 space-y-2">
                <span className="text-amber-400 font-bold">{comparisonResult.prompt_b.version} (Treatment)</span>
                <p className="text-slate-300">{comparisonResult.prompt_b.template}</p>
              </div>
            </div>

            <div className="rounded-lg bg-slate-900 p-4 border border-slate-800 space-y-2">
              <h4 className="text-xs font-semibold text-slate-400 uppercase">Python Metrics Delta</h4>
              <div className="grid grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Quality Point Diff:</span>
                  <div className={`font-bold ${comparisonResult.comparison.quality_diff_points >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {comparisonResult.comparison.quality_diff_points} points
                  </div>
                </div>

                <div>
                  <span className="text-slate-500">P95 Latency Change:</span>
                  <div className={`font-bold ${comparisonResult.comparison.latency_diff_pct <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    +{comparisonResult.comparison.latency_diff_pct}%
                  </div>
                </div>

                <div>
                  <span className="text-slate-500">Cost / 1K Change:</span>
                  <div className={`font-bold ${comparisonResult.comparison.cost_diff_pct <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    +{comparisonResult.comparison.cost_diff_pct}%
                  </div>
                </div>

                <div>
                  <span className="text-slate-500">Hallucination Delta:</span>
                  <div className={`font-bold ${comparisonResult.comparison.hallucination_diff_points <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    +{comparisonResult.comparison.hallucination_diff_points} points
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-cyan-950/40 p-4 border border-cyan-500/30 text-xs text-cyan-200 font-medium">
              💡 <strong>PM Recommendation:</strong> {comparisonResult.recommendation}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
