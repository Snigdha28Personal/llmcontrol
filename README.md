# LLMControl — LLMOps Production Intelligence Platform

> **Operate AI like a production system.**  
> Monitor quality, cost, latency, reliability, safety, prompt performance, model efficiency, and automated incident diagnosis for production LLM applications.

- 🌐 **Live Vercel Application**: [https://frontend-hqs3r8wq6-snigdham28-3422s-projects.vercel.app](https://frontend-hqs3r8wq6-snigdham28-3422s-projects.vercel.app)
- 📦 **GitHub Repository**: [https://github.com/Snigdha28Personal/llmcontrol](https://github.com/Snigdha28Personal/llmcontrol)

---

## 🎯 Problem Statement

Building an LLM feature is only 10% of the journey. Once deployed, production AI systems silently degrade because:

1. **Prompt Drift & Context Inflation**: Prompts evolve, adding hidden system instructions that increase context length and cost without boosting quality.
2. **Silent Hallucination Spikes**: Traditional monitoring (HTTP 200s, CPU/memory) passes even when an LLM returns factually inaccurate policy guarantees.
3. **Latency Regressions**: Model routing changes or expanded system prompts cause P95 latency spikes, hurting user conversion.
4. **Unbounded Cost Growth**: Token spend balloons without visibility into **Cost per Successful Outcome**.

Standard application performance monitoring (APM) tools answer *"Is the server running?"*  
**LLMControl** answers: **"Is our AI product delivering value efficiently and accurately?"**

---

## 💡 Product Solution

LLMControl connects every stage of the production AI lifecycle:

```
[ User Request ] ──> [ LLM Gateway ] ──> [ Trace Waterfall ] ──> [ Python Evaluator Suite ]
                                                                        │
[ Actionable Rollback ] <── [ RCA Recommendation ] <── [ Incident Engine ] <── [ Health Score & Alerts ]
```

---

## 📊 Core Product Story & Simulated Demo Incident

LLMControl features an interactive **Prompt V3 Deployment Incident Showcase**:

```mermaid
timeline
    title Prompt V3 Deployment Incident & Recovery Lifecycle
    Day 1-4 : Baseline (support-copilot-v2) : Quality 92% | Latency 1.4s | Hallucinations 3.2% | Cost/1K $2.20
    Day 5 : Prompt V3 Deployed : Policy expansion instructions added to prompt
    Day 5 : Anomaly Detected : Quality drops to 84% (-7%) | Latency spikes to 1.95s (+26%) | Hallucinations rise to 6.1%
    Day 6 : Incident Created : INC-2026-0801 triggered | Python RCA identifies Prompt V3 as Likely Cause (0.89 Confidence)
    Day 7 : Rollback Executed : Automated Rollback to support-copilot-v2 executed | System SLAs fully recover
```

---

## 🏗️ Architecture & Python LLMOps Engine

The core intelligence is powered by **pure Python backend logic (FastAPI)**:

### Python Engine Services:

1. **`app/services/health_engine.py`**: Calculates configurable weighted **AI Health Score**:
   $$\text{Health Score} = 0.30 \cdot \text{Quality} + 0.20 \cdot \text{Reliability} + 0.20 \cdot \text{Latency} + 0.15 \cdot \text{Cost} + 0.15 \cdot \text{Safety}$$
2. **`app/services/cost_engine.py`**: Computes input/output token costs, monthly projections, and **Cost per Successful AI Outcome**.
3. **`app/services/latency_engine.py`**: Computes P50, P90, P95, P99 percentile statistics and detects latency regressions.
4. **`app/services/quality_engine.py`**: Evaluates Relevance, Correctness, Completeness, Conciseness, and Safety.
5. **`app/services/hallucination_detector.py`**: Heuristic & n-gram groundedness evaluator matching output against reference context.
6. **`app/privacy/redactor.py`**: Regex-based PII Redactor masking Emails, Phone Numbers, Credit Cards, and SSNs.
7. **`app/services/anomaly_detector.py` & `regression.py`**: Statistical Z-Score and rolling window anomaly detection.
8. **`app/services/incident_engine.py` & `recommendation_engine.py`**: Correlates firing alerts, generates empirical evidence logs, and recommends automated prompt rollbacks.

---

## 📐 Key Product Decisions & Frameworks

| Decision | Traditional Monitoring | LLMControl Approach | Rationale |
| :--- | :--- | :--- | :--- |
| **Quality Metric** | HTTP 200 Success Rate | Multi-factor Quality & Groundedness Score | HTTP 200 does not mean response correctness. |
| **Cost Metric** | Total Spend ($) | **Cost per Successful Outcome** | Evaluates spend against actual non-failed, high-quality AI outputs. |
| **Prompt Mgmt** | Git commit logs | Prompt Versioning & Side-by-Side Diffs | Enables direct telemetry correlation between prompt changes and metrics. |
| **Alerting** | Raw CPU/Memory spikes | Grouped Incident RCA with Confidence | Reduces alert fatigue by connecting correlated metric anomalies to recent deployments. |

---

## 🚀 How to Run Locally

### 1. Run Python FastAPI Backend
```bash
cd backend
python -m venv venv
# Windows:
.\venv\bin\python.exe -m pip install fastapi uvicorn pydantic httpx python-dotenv pytest
# Run FastAPI server:
.\venv\bin\python.exe -m uvicorn app.main:app --reload --port 8000
```
Backend API will run at `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`).

### 2. Run Next.js Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 🧪 Testing

### Python Backend Unit Tests
```bash
$env:PYTHONPATH="backend"; backend/venv/bin/python.exe -m pytest backend/tests
```
*Passes 8 unit tests covering health score math, token costs, latency percentiles, hallucination scoring, PII redaction, and rollback execution.*

---

## 💼 Portfolio & PM Interview Deliverables

### Suggested LinkedIn Post Template
> 🚀 Excited to share **LLMControl**, an LLMOps Production Intelligence Platform built to answer a critical AI Product question: *"Is our production AI healthy and delivering value?"*
> 
> Building an LLM feature is only 10% of the work. LLMControl monitors quality, cost, latency, reliability, safety, and hallucination rates in real time. Powered by a Python/FastAPI telemetry engine, it correlates metric regressions directly to prompt deployments and generates evidence-based rollback recommendations.
> 
> 🔗 GitHub: https://github.com/username/llmcontrol

### Resume Bullet
> *"Built **LLMControl**, a Python/FastAPI LLMOps platform that monitors production AI quality, cost, latency, reliability, and safety; implemented automated regression detection, prompt/model comparison, incident analysis, and evidence-based rollback recommendations."*

### 5 PM Interview Talking Points
1. **Problem Framing**: Explaining why AI features fail silently post-deployment due to prompt drift and context inflation.
2. **Metric Strategy**: Establishing *Cost per Successful Outcome* as the North Star over simple token count.
3. **System Architecture**: Designing the end-to-end telemetry pipeline from trace waterfall to root-cause recommendation.
4. **Data-Driven Incident RCA**: Demonstrating how Prompt V3 regression was detected and resolved via automated rollback.
5. **Trade-off Balancing**: Balancing Quality vs Latency vs Cost using configurable health weights.

---

## 📜 License
MIT License
