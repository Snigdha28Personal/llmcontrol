"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { OverviewView } from "@/components/OverviewView";
import { IncidentShowcaseView } from "@/components/IncidentShowcaseView";
import { RequestsView } from "@/components/RequestsView";
import { EvaluationsView } from "@/components/EvaluationsView";
import { PromptsView } from "@/components/PromptsView";
import { ModelsView } from "@/components/ModelsView";
import { CostsView } from "@/components/CostsView";
import { IncidentsView } from "@/components/IncidentsView";
import { PlaygroundView } from "@/components/PlaygroundView";
import { ArchitectureView } from "@/components/ArchitectureView";
import { SettingsView } from "@/components/SettingsView";
import {
  fetchHealth,
  fetchRequests,
  fetchEvaluations,
  fetchPrompts,
  fetchModels,
  fetchCosts,
  fetchIncidents,
  fetchAlerts
} from "@/lib/api";

export default function Home() {
  const [activeTab, setActiveTab] = useState("overview");
  const [healthData, setHealthData] = useState<any>(null);
  const [requestsData, setRequestsData] = useState<any[]>([]);
  const [evaluationsData, setEvaluationsData] = useState<any>(null);
  const [promptsData, setPromptsData] = useState<any[]>([]);
  const [modelsData, setModelsData] = useState<any>(null);
  const [costsData, setCostsData] = useState<any>(null);
  const [incidentsData, setIncidentsData] = useState<any[]>([]);
  const [alertsData, setAlertsData] = useState<any[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<any>(null);
  const [customWeights, setCustomWeights] = useState<any>(null);

  const loadAllData = async (weights?: any) => {
    try {
      const [h, r, e, p, m, c, inc, alt] = await Promise.all([
        fetchHealth(weights),
        fetchRequests({ limit: 100 }),
        fetchEvaluations(),
        fetchPrompts(),
        fetchModels(),
        fetchCosts(),
        fetchIncidents(),
        fetchAlerts()
      ]);

      setHealthData(h);
      setRequestsData(r.requests || []);
      setEvaluationsData(e);
      setPromptsData(p.prompts || []);
      setModelsData(m);
      setCostsData(c);
      setIncidentsData(inc.incidents || []);
      setAlertsData(alt.alerts || []);

      if (inc.incidents && inc.incidents.length > 0) {
        setSelectedIncident(inc.incidents[0]);
      }
    } catch (err) {
      console.error("Error connecting to Python FastAPI backend: ", err);
    }
  };

  useEffect(() => {
    loadAllData(customWeights);
  }, []);

  const handleRollbackComplete = () => {
    loadAllData(customWeights);
  };

  const handleWeightsChange = (newWeights: any) => {
    setCustomWeights(newWeights);
    loadAllData(newWeights);
  };

  const hasActiveIncident = incidentsData?.some((i) => i.status === "OPEN");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        healthScore={healthData?.health_score || 87}
        healthGrade={healthData?.health_grade || "Good"}
        hasActiveIncident={hasActiveIncident}
      />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-6">
        {activeTab === "overview" && (
          <OverviewView
            healthData={healthData}
            incidents={incidentsData}
            onNavigateToIncident={() => setActiveTab("incident-demo")}
          />
        )}

        {activeTab === "incident-demo" && (
          <IncidentShowcaseView
            incidentDetail={selectedIncident}
            onRollbackComplete={handleRollbackComplete}
          />
        )}

        {activeTab === "requests" && <RequestsView requests={requestsData} />}

        {activeTab === "evaluations" && <EvaluationsView evaluations={evaluationsData} />}

        {activeTab === "prompts" && <PromptsView prompts={promptsData} />}

        {activeTab === "models" && <ModelsView modelsData={modelsData} />}

        {activeTab === "costs" && <CostsView costsData={costsData} />}

        {activeTab === "incidents" && (
          <IncidentsView
            incidents={incidentsData}
            alerts={alertsData}
            onSelectIncident={(inc) => {
              setSelectedIncident(inc);
              setActiveTab("incident-demo");
            }}
          />
        )}

        {activeTab === "playground" && <PlaygroundView />}

        {activeTab === "architecture" && <ArchitectureView />}

        {activeTab === "settings" && <SettingsView onWeightsChange={handleWeightsChange} />}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        LLMControl — LLMOps Production Intelligence Platform • Python FastAPI Backend + Next.js Frontend
      </footer>
    </div>
  );
}
