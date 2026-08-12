"use client";

import React from "react";
import { Cpu, DollarSign, Zap, Scale, Layers } from "lucide-react";

interface ModelsViewProps {
  modelsData: any;
}

export const ModelsView: React.FC<ModelsViewProps> = ({ modelsData }) => {
  const models = modelsData?.models || [
    {
      model_key: "gpt-4o",
      metadata: { name: "GPT-4o", provider: "OpenAI", tier: "Flagship", input_pricing_1k: 0.0025, output_pricing_1k: 0.0100 },
      avg_quality_score: 0.93,
      avg_cost_per_request: 0.0084,
      p95_latency_ms: 1420.0,
      quality_per_dollar_index: 110.7
    },
    {
      model_key: "gpt-4o-mini",
      metadata: { name: "GPT-4o-mini", provider: "OpenAI", tier: "Efficient", input_pricing_1k: 0.00015, output_pricing_1k: 0.00060 },
      avg_quality_score: 0.89,
      avg_cost_per_request: 0.00045,
      p95_latency_ms: 850.0,
      quality_per_dollar_index: 1977.8
    },
    {
      model_key: "claude-3-5-sonnet",
      metadata: { name: "Claude 3.5 Sonnet", provider: "Anthropic", tier: "Flagship", input_pricing_1k: 0.0030, output_pricing_1k: 0.0150 },
      avg_quality_score: 0.94,
      avg_cost_per_request: 0.0098,
      p95_latency_ms: 1550.0,
      quality_per_dollar_index: 95.9
    }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-xl font-bold text-zinc-100">Model Performance & Smart Routing Registry</h1>
        <p className="text-xs text-zinc-400">
          Compare models by Quality Score, Cost Efficiency (Quality / $ Index), P95 Latency, and configure smart routing rules.
        </p>
      </div>

      {/* Model Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {models.map((m: any) => (
          <div key={m.model_key} className="glass-panel glass-panel-hover rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">{m.metadata.provider} • {m.metadata.tier}</span>
                <h3 className="text-lg font-bold text-zinc-100">{m.metadata.name}</h3>
              </div>
              <Cpu className="h-6 w-6 text-zinc-400" />
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-800 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Quality Score:</span>
                <strong className="text-emerald-400">{Math.round(m.avg_quality_score * 100)}%</strong>
              </div>

              <div className="flex justify-between">
                <span className="text-zinc-400">Avg Request Cost:</span>
                <strong className="font-mono text-zinc-200">${m.avg_cost_per_request}</strong>
              </div>

              <div className="flex justify-between">
                <span className="text-zinc-400">P95 Latency:</span>
                <strong className="font-mono text-zinc-200">{m.p95_latency_ms}ms</strong>
              </div>

              <div className="flex justify-between pt-1 border-t border-zinc-800/60">
                <span className="text-zinc-400 font-medium">Quality / $ Index:</span>
                <strong className="font-bold text-emerald-400">{m.quality_per_dollar_index}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Smart Model Routing Policy Panel */}
      <div className="glass-panel rounded-xl p-6 space-y-4 border border-emerald-800/40">
        <div className="flex items-center space-x-2">
          <Zap className="h-5 w-5 text-emerald-400" />
          <h3 className="text-base font-bold text-zinc-100">Demo Model Routing Policy</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="rounded-lg bg-zinc-900 p-4 border border-zinc-800 space-y-2">
            <span className="text-emerald-400 font-bold">Rule 1: Simple / Short Queries</span>
            <p className="text-zinc-300">
              Route queries under 500 input tokens directly to <strong className="text-zinc-100">GPT-4o-mini</strong>. Saves up to ~94% in token cost with minimal quality trade-off (89% vs 93%).
            </p>
          </div>

          <div className="rounded-lg bg-zinc-900 p-4 border border-zinc-800 space-y-2">
            <span className="text-amber-400 font-bold">Rule 2: Complex / High-Risk Requests</span>
            <p className="text-zinc-300">
              Route policy inquiries, refund disputes, and multi-step requests to <strong className="text-zinc-100">GPT-4o / Claude 3.5 Sonnet</strong> for maximum accuracy and compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
