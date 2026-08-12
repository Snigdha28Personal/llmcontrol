"use client";

import React from "react";
import { Compass, GitBranch, Layers, ShieldCheck, Cpu, Award, BookOpen, CheckCircle } from "lucide-react";

export const ArchitectureView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-xl font-bold text-zinc-100">LLMControl Architecture & AI Product Management Narrative</h1>
        <p className="text-xs text-zinc-400">
          Technical system design, product metrics framework, and PM portfolio talking points.
        </p>
      </div>

      {/* End-to-End Pipeline Architecture Diagram */}
      <div className="glass-panel rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider">Production LLMOps Execution Pipeline</h3>
        
        <div className="rounded-lg bg-zinc-900 p-4 border border-zinc-800 font-mono text-xs text-emerald-300 overflow-x-auto space-y-2">
          <div className="whitespace-nowrap">
            User Request → Next.js App → FastAPI LLM Gateway → Prompt Resolver → Model Provider (OpenAI/Anthropic)
          </div>
          <div className="text-zinc-500 pl-8">↓</div>
          <div className="whitespace-nowrap pl-8">
            Waterfall Trace Capture → Python Evaluator Suite → Hallucination Detector → Safety Engine → Anomaly Engine
          </div>
          <div className="text-zinc-500 pl-16">↓</div>
          <div className="whitespace-nowrap pl-16">
            Weighted AI Health Score → Threshold Alerting → Incident Correlation → Evidence-Based Root Cause Recommendation
          </div>
        </div>
      </div>

      {/* Product Decision Framework */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-zinc-100">Why Monitor Quality & Hallucination?</h3>
          <p className="text-xs text-zinc-300 leading-relaxed">
            Traditional APM tools monitor HTTP status codes and CPU utilization. However, an LLM application can return HTTP 200 OK while hallucinating incorrect billing policies or violating brand safety rules. LLMControl evaluates outcome value.
          </p>
        </div>

        <div className="glass-panel rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-zinc-100">Why Cost per Successful Outcome?</h3>
          <p className="text-xs text-zinc-300 leading-relaxed">
            Raw cost per request is misleading if requests fail or return poor responses that force users to retry. Cost per Successful Outcome aligns engineering spend directly with user retention and business metrics.
          </p>
        </div>
      </div>

      {/* PM Interview Talking Points */}
      <div className="glass-panel rounded-xl p-6 space-y-4 border border-emerald-800/40">
        <div className="flex items-center space-x-2">
          <Award className="h-5 w-5 text-emerald-400" />
          <h3 className="text-base font-bold text-zinc-100">AI PM Portfolio Narrative & Interview Bullets</h3>
        </div>

        <div className="space-y-3 text-xs text-zinc-300">
          <div className="rounded-lg bg-zinc-900 p-3.5 border border-zinc-800 space-y-1">
            <strong className="text-emerald-300">1. Problem Identification:</strong>
            <p>Deploying an LLM feature is only step one. Production AI silently degrades over time due to prompt drift, model updates, context inflation, and hallucination spikes.</p>
          </div>

          <div className="rounded-lg bg-zinc-900 p-3.5 border border-zinc-800 space-y-1">
            <strong className="text-emerald-300">2. Technical Execution:</strong>
            <p>Built a Python/FastAPI backend powering a composite AI Health Score (Quality 30%, Reliability 20%, Latency 20%, Cost 15%, Safety 15%), statistical anomaly detection, and heuristic groundedness evaluation.</p>
          </div>

          <div className="rounded-lg bg-zinc-900 p-3.5 border border-zinc-800 space-y-1">
            <strong className="text-emerald-300">3. Incident RCA & Rollback:</strong>
            <p>Designed an automated incident engine that detected a Prompt V3 regression (-7% quality, +26% latency), isolated the root cause, and provided a one-click prompt rollback to Prompt V2.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
