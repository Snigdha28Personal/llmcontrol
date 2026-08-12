"use client";

import React from "react";
import { Activity, ShieldAlert, Cpu, Layers, DollarSign, Terminal, GitBranch, LayoutDashboard, Compass, Settings, AlertTriangle } from "lucide-react";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  healthScore: number;
  healthGrade: string;
  hasActiveIncident: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  healthScore,
  healthGrade,
  hasActiveIncident
}) => {
  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "incident-demo", label: "Demo Incident", icon: AlertTriangle, badge: hasActiveIncident ? "CRITICAL" : "RESOLVED" },
    { id: "requests", label: "Requests & Traces", icon: Layers },
    { id: "evaluations", label: "Evaluations", icon: Activity },
    { id: "prompts", label: "Prompts", icon: GitBranch },
    { id: "models", label: "Models & Routing", icon: Cpu },
    { id: "costs", label: "Cost Intelligence", icon: DollarSign },
    { id: "incidents", label: "Incidents & Alerts", icon: ShieldAlert },
    { id: "playground", label: "Playground", icon: Terminal },
    { id: "architecture", label: "Architecture & PM Story", icon: Compass },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-md shadow-cyan-500/20">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold tracking-tight text-white text-lg">LLMControl</span>
              <span className="rounded bg-cyan-950 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-400 border border-cyan-800/50">PROD-INTEL</span>
            </div>
            <p className="text-xs text-slate-400">LLMOps Production Control Center</p>
          </div>
        </div>

        {/* System Health Status Indicator */}
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-3 rounded-full bg-slate-900 px-3.5 py-1.5 border border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400">AI Health Score:</span>
              <span className={`text-sm font-bold ${healthScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {healthScore} / 100
              </span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 font-medium">
                {healthGrade}
              </span>
            </div>
            <div className="h-3.5 w-px bg-slate-800" />
            <div className="flex items-center space-x-1.5">
              <span className={`h-2 w-2 rounded-full ${hasActiveIncident ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
              <span className="text-xs font-medium text-slate-300">
                {hasActiveIncident ? "Incident Active" : "Nominal SLAs"}
              </span>
            </div>
          </div>

          <div className="rounded-md bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1 text-xs font-mono font-medium text-cyan-300">
            DEMO MODE (PYTHON API)
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav className="flex space-x-1 overflow-x-auto no-scrollbar py-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-slate-800 text-cyan-400 shadow-sm border border-slate-700"
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`ml-1 rounded px-1.5 py-0.2 text-[9px] font-bold ${
                    tab.badge === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
