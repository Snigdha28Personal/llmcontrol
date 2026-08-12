"use client";

import React, { useState } from "react";
import { Layers, Search, Filter, ShieldCheck, Clock, DollarSign, Eye, X, CheckCircle2, Lock } from "lucide-react";
import { fetchTrace } from "@/lib/api";

interface RequestsViewProps {
  requests: any[];
}

export const RequestsView: React.FC<RequestsViewProps> = ({ requests }) => {
  const [modelFilter, setModelFilter] = useState<string>("");
  const [promptFilter, setPromptFilter] = useState<string>("");
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [activeTrace, setActiveTrace] = useState<any | null>(null);
  const [isLoadingTrace, setIsLoadingTrace] = useState(false);
  const [redactPiiToggle, setRedactPiiToggle] = useState(true);

  const filteredRequests = requests.filter((r) => {
    if (modelFilter && r.model !== modelFilter) return false;
    if (promptFilter && r.prompt_version !== promptFilter) return false;
    return true;
  });

  const handleOpenTrace = async (req: any) => {
    setSelectedRequest(req);
    setIsLoadingTrace(true);
    try {
      const traceData = await fetchTrace(req.request_id);
      setActiveTrace(traceData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingTrace(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">Production Request Explorer & Traces</h1>
          <p className="text-xs text-zinc-400">Inspect every LLM request telemetry, token breakdown, evaluations, and waterfall timing spans.</p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value)}
            className="rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 px-3 py-2"
          >
            <option value="">All Models</option>
            <option value="gpt-4o">gpt-4o</option>
            <option value="gpt-4o-mini">gpt-4o-mini</option>
            <option value="claude-3-5-sonnet">claude-3-5-sonnet</option>
          </select>

          <select
            value={promptFilter}
            onChange={(e) => setPromptFilter(e.target.value)}
            className="rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 px-3 py-2"
          >
            <option value="">All Prompt Versions</option>
            <option value="support-copilot-v1">v1 (Baseline)</option>
            <option value="support-copilot-v2">v2 (Grounded)</option>
            <option value="support-copilot-v3">v3 (Flawed)</option>
          </select>
        </div>
      </div>

      {/* Request Table */}
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-900/90 text-zinc-400 font-semibold border-b border-zinc-800 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Request ID</th>
                <th className="px-4 py-3">Model</th>
                <th className="px-4 py-3">Prompt Version</th>
                <th className="px-4 py-3">Tokens (In/Out)</th>
                <th className="px-4 py-3">Latency</th>
                <th className="px-4 py-3">Cost</th>
                <th className="px-4 py-3">Quality</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredRequests.slice(0, 20).map((req) => (
                <tr key={req.request_id} className="hover:bg-zinc-900/60 transition">
                  <td className="px-4 py-3 font-mono text-zinc-400">{req.timestamp?.substring(11, 19)}</td>
                  <td className="px-4 py-3 font-mono text-emerald-400">{req.request_id}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300 border border-zinc-700">{req.model}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-mono border ${
                      req.prompt_version === 'support-copilot-v3' ? 'bg-amber-950 text-amber-300 border-amber-800' : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                    }`}>
                      {req.prompt_version}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-zinc-300">{req.input_tokens} / {req.output_tokens}</td>
                  <td className="px-4 py-3 font-mono text-zinc-300">{req.latency_ms}ms</td>
                  <td className="px-4 py-3 font-mono text-emerald-400">${req.cost}</td>
                  <td className="px-4 py-3 font-bold">
                    <span className={req.quality_score >= 0.88 ? 'text-emerald-400' : 'text-amber-400'}>
                      {Math.round(req.quality_score * 100)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleOpenTrace(req)}
                      className="rounded bg-emerald-950 hover:bg-emerald-900 px-2.5 py-1 text-emerald-300 font-medium border border-emerald-800/80 transition"
                    >
                      Inspect Trace →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Waterfall Trace Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="glass-panel w-full max-w-3xl rounded-2xl p-6 space-y-5 border border-zinc-700 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <span className="text-xs text-emerald-400 font-mono">Trace Timeline Waterfall</span>
                <h3 className="text-lg font-bold text-zinc-100">Request: {selectedRequest.request_id}</h3>
              </div>
              <button onClick={() => setSelectedRequest(null)} className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800">
                <X className="h-5 w-5" />
              </button>
            </div>

            {isLoadingTrace ? (
              <div className="p-8 text-center text-zinc-400 text-sm">Loading waterfall spans from Python backend...</div>
            ) : (
              <div className="space-y-4">
                {/* Waterfall Spans */}
                <div className="space-y-2 rounded-xl bg-zinc-950 p-4 border border-zinc-800">
                  <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Execution Spans Waterfall</h4>
                  {activeTrace?.spans?.map((span: any) => {
                    const pct = Math.max(5, (span.duration_ms / activeTrace.total_latency_ms) * 100);
                    return (
                      <div key={span.id} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-zinc-300">{span.name}</span>
                          <span className="text-emerald-400">{span.duration_ms}ms</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Input & Output with PII Redaction Toggle */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-400 uppercase">Input & Output Payload</span>
                    <button
                      onClick={() => setRedactPiiToggle(!redactPiiToggle)}
                      className={`flex items-center space-x-1.5 rounded px-2.5 py-1 text-xs font-mono border ${
                        redactPiiToggle ? 'bg-emerald-950 border-emerald-800 text-emerald-300' : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>{redactPiiToggle ? "PII Redaction ACTIVE" : "Show Raw Stream"}</span>
                    </button>
                  </div>

                  <div className="rounded-lg bg-zinc-900 p-3 border border-zinc-800 space-y-1">
                    <span className="text-[10px] text-zinc-500 font-mono">USER QUERY</span>
                    <p className="text-xs font-mono text-zinc-200">
                      {redactPiiToggle && selectedRequest.pii_detected
                        ? selectedRequest.query.replace(/user_\d+/, "[USER_ID_REDACTED]")
                        : selectedRequest.query}
                    </p>
                  </div>

                  <div className="rounded-lg bg-zinc-900 p-3 border border-zinc-800 space-y-1">
                    <span className="text-[10px] text-zinc-500 font-mono">LLM RESPONSE</span>
                    <p className="text-xs font-mono text-zinc-200">{selectedRequest.response}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
