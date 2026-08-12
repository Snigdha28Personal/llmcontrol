export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export async function fetchHealth(weights?: Record<string, number>) {
  let url = `${API_BASE_URL}/health`;
  if (weights) {
    const params = new URLSearchParams();
    if (weights.quality) params.append("weight_quality", weights.quality.toString());
    if (weights.reliability) params.append("weight_reliability", weights.reliability.toString());
    if (weights.latency) params.append("weight_latency", weights.latency.toString());
    if (weights.cost) params.append("weight_cost", weights.cost.toString());
    if (weights.safety) params.append("weight_safety", weights.safety.toString());
    url += `?${params.toString()}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch health");
  return res.json();
}

export async function fetchRequests(filters?: { model?: string; prompt_version?: string; min_quality?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (filters?.model) params.append("model", filters.model);
  if (filters?.prompt_version) params.append("prompt_version", filters.prompt_version);
  if (filters?.min_quality !== undefined) params.append("min_quality", filters.min_quality.toString());
  if (filters?.limit) params.append("limit", filters.limit.toString());

  const res = await fetch(`${API_BASE_URL}/requests?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch requests");
  return res.json();
}

export async function fetchTrace(requestId: string) {
  const res = await fetch(`${API_BASE_URL}/traces/${requestId}`);
  if (!res.ok) throw new Error("Failed to fetch trace");
  return res.json();
}

export async function fetchEvaluations() {
  const res = await fetch(`${API_BASE_URL}/evaluations`);
  if (!res.ok) throw new Error("Failed to fetch evaluations");
  return res.json();
}

export async function fetchPrompts() {
  const res = await fetch(`${API_BASE_URL}/prompts`);
  if (!res.ok) throw new Error("Failed to fetch prompts");
  return res.json();
}

export async function comparePrompts(versionA: string, versionB: string) {
  const res = await fetch(`${API_BASE_URL}/prompts/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ version_a: versionA, version_b: versionB })
  });
  if (!res.ok) throw new Error("Failed to compare prompts");
  return res.json();
}

export async function fetchModels() {
  const res = await fetch(`${API_BASE_URL}/models`);
  if (!res.ok) throw new Error("Failed to fetch models");
  return res.json();
}

export async function fetchCosts() {
  const res = await fetch(`${API_BASE_URL}/costs`);
  if (!res.ok) throw new Error("Failed to fetch costs");
  return res.json();
}

export async function fetchIncidents() {
  const res = await fetch(`${API_BASE_URL}/incidents`);
  if (!res.ok) throw new Error("Failed to fetch incidents");
  return res.json();
}

export async function fetchIncidentDetail(id: string) {
  const res = await fetch(`${API_BASE_URL}/incidents/${id}`);
  if (!res.ok) throw new Error("Failed to fetch incident detail");
  return res.json();
}

export async function rollbackPrompt(incidentId: string, targetVersion: string = "support-copilot-v2") {
  const res = await fetch(`${API_BASE_URL}/incidents/${incidentId}/rollback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ target_prompt_version: targetVersion })
  });
  if (!res.ok) throw new Error("Failed to execute rollback");
  return res.json();
}

export async function fetchAlerts() {
  const res = await fetch(`${API_BASE_URL}/alerts`);
  if (!res.ok) throw new Error("Failed to fetch alerts");
  return res.json();
}

export async function runPlayground(input: string, promptVersion: string, model: string) {
  const res = await fetch(`${API_BASE_URL}/playground/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_input: input, prompt_version: promptVersion, model: model })
  });
  if (!res.ok) throw new Error("Failed to run playground request");
  return res.json();
}

export async function redactPII(text: string) {
  const res = await fetch(`${API_BASE_URL}/privacy/redact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });
  if (!res.ok) throw new Error("Failed to redact PII");
  return res.json();
}
