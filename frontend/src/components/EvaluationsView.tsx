"use client";

import React from "react";
import { Activity, ShieldCheck, AlertCircle, ThumbsUp, CheckCircle, Scale } from "lucide-react";

interface EvaluationsViewProps {
  evaluations: any;
}

export const EvaluationsView: React.FC<EvaluationsViewProps> = ({ evaluations }) => {
  const evals = evaluations || {
    overall_quality: 0.92,
    relevance: 0.94,
    correctness: 0.91,
    groundedness: 0.93,
    hallucination_rate_pct: 3.2,
    safety_score: 0.98,
    user_satisfaction_pct: 91.0,
    by_prompt_version: {
      "support-copilot-v1": 0.87,
      "support-copilot-v2": 0.93,
      "support-copilot-v3": 0.84
    },
    by_model: {
      "gpt-4o": 0.93,
      "gpt-4o-mini": 0.89,
      "claude-3-5-sonnet": 0.94
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-xl font-bold text-zinc-100">AI Quality Evaluation Engine</h1>
        <p className="text-xs text-zinc-400">
          Automated Python evaluation metrics for Relevance, Correctness, Groundedness (Hallucinations), Safety, and User Value Correlation.
        </p>
      </div>

      {/* Evaluation KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-4">
          <span className="text-xs text-zinc-400">Overall Quality</span>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{Math.round(evals.overall_quality * 100)}%</div>
          <p className="text-[11px] text-zinc-500 mt-1">Weighted composite score</p>
        </div>

        <div className="glass-panel rounded-xl p-4">
          <span className="text-xs text-zinc-400">Groundedness</span>
          <div className="text-2xl font-bold text-teal-400 mt-1">{Math.round(evals.groundedness * 100)}%</div>
          <p className="text-[11px] text-zinc-500 mt-1">Context overlap & entity match</p>
        </div>

        <div className="glass-panel rounded-xl p-4">
          <span className="text-xs text-zinc-400">Hallucination Rate</span>
          <div className="text-2xl font-bold text-amber-400 mt-1">{evals.hallucination_rate_pct}%</div>
          <p className="text-[11px] text-zinc-500 mt-1">Heuristic claim check</p>
        </div>

        <div className="glass-panel rounded-xl p-4">
          <span className="text-xs text-zinc-400">User Satisfaction</span>
          <div className="text-2xl font-bold text-emerald-300 mt-1">{evals.user_satisfaction_pct}%</div>
          <p className="text-[11px] text-zinc-500 mt-1">Positive thumbs-up ratio</p>
        </div>
      </div>

      {/* Quality Breakdown Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* By Prompt Version */}
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-zinc-100">Quality Score by Prompt Version</h3>
          <div className="space-y-3">
            {Object.entries(evals.by_prompt_version || {}).map(([pv, score]: [string, any]) => (
              <div key={pv} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-mono text-zinc-300">{pv}</span>
                  <span className="font-bold text-emerald-400">{Math.round(score * 100)}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden">
                  <div className={`h-2 rounded-full ${score < 0.88 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${score * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Model */}
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-zinc-100">Quality Score by Model</h3>
          <div className="space-y-3">
            {Object.entries(evals.by_model || {}).map(([model, score]: [string, any]) => (
              <div key={model} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-mono text-zinc-300">{model}</span>
                  <span className="font-bold text-emerald-400">{Math.round(score * 100)}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden">
                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${score * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI PM Principle Banner */}
      <div className="glass-panel rounded-xl p-5 bg-gradient-to-r from-zinc-900 to-emerald-950/40 border border-emerald-800/40">
        <div className="flex items-start space-x-3">
          <Scale className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-emerald-200">AI PM Evaluation Principle</h4>
            <p className="text-xs text-zinc-300 mt-1">
              Automated LLM-as-a-Judge and heuristic groundedness scores provide rapid signal, but real user value must be validated by comparing automated metrics against user feedback loops.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
