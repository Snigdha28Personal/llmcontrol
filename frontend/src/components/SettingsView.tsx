"use client";

import React, { useState } from "react";
import { Settings, Save, Sliders, DollarSign, CheckCircle2 } from "lucide-react";

interface SettingsViewProps {
  onWeightsChange: (weights: any) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onWeightsChange }) => {
  const [qualityW, setQualityW] = useState(0.30);
  const [reliabilityW, setReliabilityW] = useState(0.20);
  const [latencyW, setLatencyW] = useState(0.20);
  const [costW, setCostW] = useState(0.15);
  const [safetyW, setSafetyW] = useState(0.15);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const totalW = qualityW + reliabilityW + latencyW + costW + safetyW;

  const handleSave = () => {
    onWeightsChange({
      quality: qualityW,
      reliability: reliabilityW,
      latency: latencyW,
      cost: costW,
      safety: safetyW
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-xl font-bold text-zinc-100">Platform Settings & Health Weight Configurations</h1>
        <p className="text-xs text-zinc-400">
          Customize composite AI Health Score weights, alert thresholds, model pricing tables, and PII redaction preferences.
        </p>
      </div>

      {/* Health Weights Configuration */}
      <div className="glass-panel rounded-xl p-6 space-y-5 border border-emerald-800/40">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center space-x-2">
            <Sliders className="h-5 w-5 text-emerald-400" />
            <h3 className="text-base font-bold text-zinc-100">Configurable AI Health Score Weights</h3>
          </div>
          <span className={`text-xs font-mono font-bold ${Math.abs(totalW - 1.0) < 0.01 ? 'text-emerald-400' : 'text-amber-400'}`}>
            Total Weight: {(totalW * 100).toFixed(0)}%
          </span>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <div className="flex justify-between text-zinc-300 font-semibold mb-1">
              <span>Quality Weight ({Math.round(qualityW * 100)}%)</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.60"
              step="0.05"
              value={qualityW}
              onChange={(e) => setQualityW(parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-zinc-300 font-semibold mb-1">
              <span>Reliability Weight ({Math.round(reliabilityW * 100)}%)</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.50"
              step="0.05"
              value={reliabilityW}
              onChange={(e) => setReliabilityW(parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-zinc-300 font-semibold mb-1">
              <span>Latency Weight ({Math.round(latencyW * 100)}%)</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.50"
              step="0.05"
              value={latencyW}
              onChange={(e) => setLatencyW(parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-zinc-300 font-semibold mb-1">
              <span>Cost Efficiency Weight ({Math.round(costW * 100)}%)</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.40"
              step="0.05"
              value={costW}
              onChange={(e) => setCostW(parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-zinc-300 font-semibold mb-1">
              <span>Safety Weight ({Math.round(safetyW * 100)}%)</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.40"
              step="0.05"
              value={safetyW}
              onChange={(e) => setSafetyW(parseFloat(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div className="pt-3 flex items-center space-x-3">
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-md transition border border-emerald-600/50"
            >
              <Save className="h-4 w-4" />
              <span>Apply Custom Weights to Python Engine</span>
            </button>

            {savedSuccess && (
              <span className="flex items-center space-x-1 text-xs text-emerald-400 font-bold">
                <CheckCircle2 className="h-4 w-4" />
                <span>Updated FastAPI Health Calculations!</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
