"use client";

import React from "react";
import { DollarSign, TrendingDown, Lightbulb, PieChart, Layers } from "lucide-react";

interface CostsViewProps {
  costsData: any;
}

export const CostsView: React.FC<CostsViewProps> = ({ costsData }) => {
  const summary = costsData?.summary || {
    total_spend: 1.1336,
    projected_monthly_spend: 34.01,
    cost_per_request: 0.00218,
    cost_per_1k_requests: 2.18,
    cost_per_successful_outcome: 2.37,
    successful_requests_count: 478,
    total_input_tokens: 728000,
    total_output_tokens: 184000,
    total_tokens: 912000,
    by_model: { "gpt-4o": 0.82, "gpt-4o-mini": 0.12, "claude-3-5-sonnet": 0.19 },
    by_prompt: { "support-copilot-v1": 0.22, "support-copilot-v2": 0.61, "support-copilot-v3": 0.30 }
  };

  const recommendations = costsData?.recommendations || [
    {
      category: "Token Optimization",
      title: "High Context Length Detected",
      description: "24.5% of requests use over 3,000 input tokens. Truncating context or system prompt can reduce monthly spend by up to 25%.",
      estimated_savings_pct: 25.0,
      severity: "MEDIUM"
    },
    {
      category: "Model Routing",
      title: "Route Short Queries to GPT-4o-mini",
      description: "Routing simple requests under 500 tokens to GPT-4o-mini will maintain >90% quality while reducing model costs by ~94%.",
      estimated_savings_pct: 35.0,
      severity: "HIGH"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-xl font-bold text-zinc-100">Cost Intelligence & Outcome Economics</h1>
        <p className="text-xs text-zinc-400">
          Track token spend, projected monthly costs, model breakdowns, and key AI PM metrics like Cost per Successful Outcome.
        </p>
      </div>

      {/* Spend Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-4">
          <span className="text-xs text-zinc-400">Total Spend (7 Days)</span>
          <div className="text-2xl font-bold text-zinc-100 mt-1">${summary.total_spend}</div>
          <p className="text-[11px] text-zinc-500 mt-1">Total tokens: {summary.total_tokens?.toLocaleString()}</p>
        </div>

        <div className="glass-panel rounded-xl p-4">
          <span className="text-xs text-zinc-400">Projected Monthly Spend</span>
          <div className="text-2xl font-bold text-emerald-400 mt-1">${summary.projected_monthly_spend}</div>
          <p className="text-[11px] text-zinc-500 mt-1">Based on 30-day run rate</p>
        </div>

        <div className="glass-panel rounded-xl p-4">
          <span className="text-xs text-zinc-400">Cost / 1K Requests</span>
          <div className="text-2xl font-bold text-zinc-200 mt-1">${summary.cost_per_1k_requests}</div>
          <p className="text-[11px] text-zinc-500 mt-1">Avg request: ${summary.cost_per_request}</p>
        </div>

        <div className="glass-panel rounded-xl p-4 bg-gradient-to-br from-zinc-900 to-emerald-950/40 border border-emerald-800/40">
          <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">Cost / Successful Outcome</span>
          <div className="text-2xl font-bold text-emerald-300 mt-1">${summary.cost_per_successful_outcome}</div>
          <p className="text-[11px] text-zinc-400 mt-1">Spend per non-failed, high-quality response</p>
        </div>
      </div>

      {/* Spend Breakdown & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Model Spend Breakdown */}
        <div className="glass-panel rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-zinc-100">Spend Breakdown by Model</h3>
          <div className="space-y-3 text-xs">
            {Object.entries(summary.by_model || {}).map(([model, cost]: [string, any]) => (
              <div key={model} className="flex justify-between items-center p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
                <span className="font-mono text-zinc-300">{model}</span>
                <span className="font-mono font-bold text-emerald-400">${cost}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Cost Optimization Recommendations */}
        <div className="glass-panel rounded-xl p-5 space-y-4 border border-emerald-800/40">
          <div className="flex items-center space-x-2">
            <Lightbulb className="h-5 w-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-zinc-100">AI PM Cost Optimization Insights</h3>
          </div>

          <div className="space-y-3">
            {recommendations.map((rec: any, idx: number) => (
              <div key={idx} className="rounded-lg bg-zinc-900 p-4 border border-zinc-800 space-y-1 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-emerald-300">{rec.title}</span>
                  <span className="rounded bg-emerald-950 text-emerald-400 px-2 py-0.5 font-bold text-[10px] border border-emerald-800">
                    Est. Savings: {rec.estimated_savings_pct}%
                  </span>
                </div>
                <p className="text-zinc-300">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
