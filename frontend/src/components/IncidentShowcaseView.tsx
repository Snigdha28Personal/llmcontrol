"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, ShieldAlert, Cpu, ArrowRight, FileText, Check, Activity } from "lucide-react";
import { rollbackPrompt } from "@/lib/api";

interface IncidentShowcaseViewProps {
  incidentDetail: any;
  onRollbackComplete: () => void;
}

export const IncidentShowcaseView: React.FC<IncidentShowcaseViewProps> = ({
  incidentDetail,
  onRollbackComplete
}) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [rollbackSuccess, setRollbackSuccess] = useState<string | null>(null);

  const incident = incidentDetail || {
    id: "INC-2026-0801",
    title: "Support Copilot Quality & Latency Degradation",
    status: "OPEN",
    severity: "CRITICAL",
    detected_at: "2026-08-12T10:32:00Z",
    affected_prompt: "support-copilot-v3",
    previous_prompt: "support-copilot-v2",
    symptoms: [
      "Quality dropped by -7% (91% -> 84%)",
      "P95 Latency increased by +26% (1.5s -> 1.9s)",
      "Hallucination rate spiked to 6.1%",
      "Error rate rose to 3.4%"
    ],
    root_cause_analysis: {
      likely_cause: "Deployment of prompt version 'support-copilot-v3' correlates directly with system degradation.",
      confidence: 0.89,
      evidence: [
        "Quality dropped immediately following deployment of support-copilot-v3.",
        "Hallucination rate increased by +2.9% (3.2% -> 6.1%).",
        "P95 Latency spiked by +26% (1.5s -> 1.9s).",
        "Model configuration (gpt-4o) remained constant throughout the incident window.",
        "Baseline performance under support-copilot-v2 was within normal SLAs."
      ],
      primary_recommendation: "Rollback active prompt version to 'support-copilot-v2' and perform offline evaluation on 'support-copilot-v3'."
    }
  };

  const isResolved = incident.status === "RESOLVED" || rollbackSuccess !== null;

  const handleExecuteRollback = async () => {
    setIsExecuting(true);
    try {
      const res = await rollbackPrompt(incident.id, "support-copilot-v2");
      setRollbackSuccess(res.message || "Rollback executed successfully.");
      onRollbackComplete();
    } catch (err: any) {
      alert("Rollback failed: " + err.message);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className={`rounded px-2 py-0.5 text-xs font-bold ${
              isResolved ? "bg-emerald-950 text-emerald-400 border border-emerald-800" : "bg-rose-950 text-rose-400 border border-rose-800 animate-pulse"
            }`}>
              {isResolved ? "INCIDENT RESOLVED" : "ACTIVE CRITICAL INCIDENT"}
            </span>
            <span className="text-xs font-mono text-zinc-400">{incident.id}</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-100 mt-1">{incident.title}</h1>
        </div>

        <div className="flex items-center space-x-3">
          {!isResolved ? (
            <button
              onClick={handleExecuteRollback}
              disabled={isExecuting}
              className="flex items-center space-x-2 rounded-lg bg-rose-700 hover:bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition border border-rose-600/50 disabled:opacity-50"
            >
              <RotateCcw className={`h-4 w-4 ${isExecuting ? "animate-spin" : ""}`} />
              <span>{isExecuting ? "Executing Rollback..." : "Rollback to support-copilot-v2"}</span>
            </button>
          ) : (
            <div className="flex items-center space-x-2 rounded-lg bg-emerald-950/80 border border-emerald-800 px-4 py-2 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>Prompt V2 Restored (SLAs Recovered)</span>
            </div>
          )}
        </div>
      </div>

      {/* Incident Narrative Lifecycle Flow */}
      <div className="glass-panel rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Incident Lifecycle & Telemetry Trace</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-lg bg-zinc-900/90 p-4 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
              <span>1. Baseline State</span>
              <Check className="h-4 w-4" />
            </div>
            <p className="text-xs font-mono text-zinc-300">support-copilot-v2</p>
            <p className="text-[11px] text-zinc-400">Quality: 92% | Latency: 1.4s | Hallucination: 3.2%</p>
          </div>

          <div className="rounded-lg bg-amber-950/40 p-4 border border-amber-800/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-amber-400">
              <span>2. Deployment</span>
              <AlertTriangle className="h-4 w-4" />
            </div>
            <p className="text-xs font-mono text-zinc-300">support-copilot-v3</p>
            <p className="text-[11px] text-amber-200">Deployed at 10:30 AM for policy expansion.</p>
          </div>

          <div className="rounded-lg bg-rose-950/40 p-4 border border-rose-800/50 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-rose-400">
              <span>3. Detection & Alert</span>
              <ShieldAlert className="h-4 w-4" />
            </div>
            <p className="text-xs font-mono text-zinc-300">Anomalies Fired</p>
            <p className="text-[11px] text-rose-200">Quality drop (-7%), P95 Latency (+26%), Hallucinations (+2.9%).</p>
          </div>

          <div className={`rounded-lg p-4 border space-y-2 ${
            isResolved ? "bg-emerald-950/40 border-emerald-800 text-emerald-300" : "bg-zinc-900 border-zinc-800 text-zinc-400"
          }`}>
            <div className="flex items-center justify-between text-xs font-bold">
              <span>4. Recovery</span>
              <RotateCcw className="h-4 w-4" />
            </div>
            <p className="text-xs font-mono">{isResolved ? "v2 Restored" : "Pending Rollback"}</p>
            <p className="text-[11px]">{isResolved ? "SLAs fully restored to 92% Quality." : "Awaiting action."}</p>
          </div>
        </div>
      </div>

      {/* Root-Cause Analysis Evidence Logs (Generated by Python Engine) */}
      <div className="glass-panel rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-emerald-400" />
            <h3 className="text-base font-bold text-zinc-100">Python Root-Cause Analysis (RCA)</h3>
          </div>
          <span className="rounded bg-emerald-950 px-2.5 py-1 text-xs font-mono text-emerald-300 border border-emerald-800">
            Confidence: {incident.root_cause_analysis?.confidence * 100}%
          </span>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Likely Cause</h4>
          <div className="rounded-lg bg-zinc-900 p-3.5 border border-zinc-800 text-sm font-medium text-zinc-200">
            {incident.root_cause_analysis?.likely_cause}
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Empirical Telemetry Evidence</h4>
          <div className="rounded-lg bg-zinc-900 p-4 border border-zinc-800 space-y-2">
            {incident.root_cause_analysis?.evidence?.map((item: string, idx: number) => (
              <div key={idx} className="flex items-start space-x-2 text-xs text-zinc-300 font-mono">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Actionable Product Recommendation</h4>
          <div className="rounded-lg bg-emerald-950/30 p-4 border border-emerald-800/60 flex items-start space-x-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-emerald-200">
                {incident.root_cause_analysis?.primary_recommendation}
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Executed via LLMControl Automated Deployment Gateway. Updates active prompt version reference instantly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
