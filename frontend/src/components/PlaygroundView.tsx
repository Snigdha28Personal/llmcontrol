"use client";

import React, { useState } from "react";
import { Terminal, Play, ShieldCheck, Clock, DollarSign, Lock, Sparkles } from "lucide-react";
import { runPlayground } from "@/lib/api";

export const PlaygroundView: React.FC = () => {
  const [userInput, setUserInput] = useState("I was charged twice for my subscription. Can you refund one of the charges?");
  const [promptVersion, setPromptVersion] = useState("support-copilot-v2");
  const [model, setModel] = useState("gpt-4o");
  const [result, setResult] = useState<any | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const data = await runPlayground(userInput, promptVersion, model);
      setResult(data);
    } catch (err: any) {
      alert("Playground run failed: " + err.message);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-white">Interactive LLM Telemetry Playground</h1>
        <p className="text-xs text-slate-400">
          Execute test customer support queries against different prompt versions and models to inspect real-time Python quality, cost, latency, and PII telemetry.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input & Controls Column */}
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Terminal className="h-4 w-4 text-cyan-400" />
              <span>Request Configuration</span>
            </h3>
            <span className="rounded bg-cyan-950 px-2 py-0.5 text-[10px] text-cyan-300 font-mono">FASTAPI PIPELINE</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Select Prompt Version</label>
              <select
                value={promptVersion}
                onChange={(e) => setPromptVersion(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-slate-200"
              >
                <option value="support-copilot-v2">support-copilot-v2 (Grounded Production Baseline)</option>
                <option value="support-copilot-v3">support-copilot-v3 (Experimental Verbose Flawed)</option>
                <option value="support-copilot-v1">support-copilot-v1 (Initial Baseline)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Select Model Provider</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-slate-200"
              >
                <option value="gpt-4o">gpt-4o (Flagship)</option>
                <option value="gpt-4o-mini">gpt-4o-mini (Cost Efficient)</option>
                <option value="claude-3-5-sonnet">claude-3-5-sonnet (High Reasoning)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Customer Support Question</label>
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                rows={4}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 p-3 text-slate-200 font-mono text-xs focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <button
              onClick={handleRun}
              disabled={isRunning}
              className="w-full flex items-center justify-center space-x-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 p-3 text-xs font-bold text-white shadow-lg transition disabled:opacity-50"
            >
              <Play className={`h-4 w-4 ${isRunning ? "animate-spin" : ""}`} />
              <span>{isRunning ? "Running Python Gateway..." : "Execute Request & Compute Telemetry"}</span>
            </button>
          </div>
        </div>

        {/* Real-time Output & Telemetry Column */}
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span>Computed Python Telemetry</span>
          </h3>

          {result ? (
            <div className="space-y-4 text-xs">
              {/* Metric Badges Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-lg bg-slate-900 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-500">Quality Score</span>
                  <div className="text-base font-bold text-emerald-400">{Math.round(result.quality_score * 100)}%</div>
                </div>

                <div className="rounded-lg bg-slate-900 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-500">Latency</span>
                  <div className="text-base font-bold text-amber-400">{result.latency_ms}ms</div>
                </div>

                <div className="rounded-lg bg-slate-900 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-500">Cost</span>
                  <div className="text-base font-bold text-cyan-400">${result.cost}</div>
                </div>

                <div className="rounded-lg bg-slate-900 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-500">Groundedness</span>
                  <div className="text-base font-bold text-purple-400">{Math.round(result.groundedness * 100)}%</div>
                </div>
              </div>

              {/* Tokens & PII */}
              <div className="flex justify-between items-center text-slate-400 font-mono text-[11px] px-1">
                <span>Tokens: In {result.input_tokens} / Out {result.output_tokens} (Total {result.total_tokens})</span>
                <span className={result.pii_detected ? "text-amber-400 font-bold" : "text-emerald-400"}>
                  {result.pii_detected ? "PII REDACTED" : "No PII"}
                </span>
              </div>

              {/* Response Body */}
              <div className="rounded-lg bg-slate-900 p-4 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-500 font-mono uppercase">Generated AI Response</span>
                <p className="text-xs font-mono text-slate-200 leading-relaxed">{result.response}</p>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500 text-xs font-mono border border-dashed border-slate-800 rounded-lg">
              Click &quot;Execute Request&quot; to test prompt and view live Python scores.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
