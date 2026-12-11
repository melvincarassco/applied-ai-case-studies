import { useState } from "react";
import { ArrowRight, ExternalLink, Play, ShieldCheck } from "lucide-react";

interface CaseStudy {
  id: string;
  domain: string;
  title: string;
  system: string;
  liveUrl: string;
  repoUrl: string;
  problem: string;
  architectureSteps: string[];
  tradeoffs: { title: string; detail: string }[];
  simulationPrompt: string;
  simulationResult: string;
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "healthcare-rag",
    domain: "Healthcare Enterprise",
    title: "HIPAA-Aligned Clinical & HR Knowledge Assistant",
    system: "AtlasRAG",
    liveUrl: "https://melvincarassco.github.io/atlas-rag/",
    repoUrl: "https://github.com/melvincarassco/atlas-rag",
    problem:
      "Clinicians and engineers needed instant answers from 10,000+ SOPs and ICD-10 error codes, while HR compensation docs had to remain strictly isolated and unanswerable queries could never hallucinate.",
    architectureSteps: [
      "1. SHA-256 Deduplication",
      "2. Qdrant ACL Pre-Filter",
      "3. Dense + BM25 RRF",
      "4. Cross-Encoder Rerank",
      "5. Confidence Abstention",
    ],
    tradeoffs: [
      {
        title: "Why Hybrid (Dense + BM25) over Dense-Only",
        detail:
          "Dense embeddings miss exact medical/error codes like ICD-10 or ERR_QDRANT_409. BM25 sparse vectors surface exact tokens and RRF (k=60) merges both without score-scale mismatch.",
      },
      {
        title: "Why Pre-Filtering over Post-Filtering",
        detail:
          "Filtering tenant_id and acl_groups inside Qdrant before similarity scoring guarantees unauthorized HR chunks never enter memory or the LLM prompt.",
      },
    ],
    simulationPrompt: "Query (role=engineering): 'What is the L5 clinical lead salary band?'",
    simulationResult:
      "STATUS: ABSTAINED (no_authorized_chunks)\n\nQdrant pre-filter (acl_groups in ['public', 'engineering']) excluded 'hr_onboarding_restricted.md' before vector scoring. 0 tokens sent to LLM; 0% data leak.",
  },
  {
    id: "fintech-gateway",
    domain: "Fintech / High-Availability",
    title: "Zero-Downtime Multi-Provider LLM Router & Cost Guard",
    system: "PrismGateway",
    liveUrl: "https://melvincarassco.github.io/prism-gateway/",
    repoUrl: "https://github.com/melvincarassco/prism-gateway",
    problem:
      "A customer-facing support copilot suffered outages during upstream 429/503 spikes, while runaway retry loops drove unexpected monthly token spend.",
    architectureSteps: [
      "1. OpenAI /v1/chat/completions",
      "2. Sliding-Window RPM + USD Budget",
      "3. SHA-256 TTL Cache",
      "4. Circuit Breaker + Fallback",
      "5. Prometheus /metrics",
    ],
    tradeoffs: [
      {
        title: "Why Full-Jitter Backoff + Circuit Breakers",
        detail:
          "Fixed retries create synchronized retry storms. Full jitter spreads retries, while a 3-failure CircuitBreaker trips OPEN for 30s and fails over immediately to the backup model.",
      },
      {
        title: "Why Single-Flight HALF_OPEN Probing",
        detail:
          "Only one probe request is allowed when cooldown expires so a recovering upstream is not slammed by 50 concurrent requests.",
      },
    ],
    simulationPrompt: "Event: Primary upstream returns HTTP 503 under 10 AM traffic burst",
    simulationResult:
      "TARGET USED: openai-backup (fallback_triggered=true, X-Cache=MISS)\n\nPrimary tripped OPEN after 3 consecutive 503s. Request succeeded on backup in 284ms; subsequent identical FAQ queries served from TTL cache in 0ms.",
  },
  {
    id: "sre-agents",
    domain: "Cloud Infrastructure / SRE",
    title: "Parallel Incident Triage with Human-in-the-Loop Safety",
    system: "NexusAgents",
    liveUrl: "https://melvincarassco.github.io/nexus-agents/",
    repoUrl: "https://github.com/melvincarassco/nexus-agents",
    problem:
      "On-call engineers spent 25+ minutes correlating runbooks and SLO impact during SEV-1 pages, but fully autonomous ticket/pager mutations risked false-positive escalations.",
    architectureSteps: [
      "1. Kahn's DAG Validation",
      "2. Wave 1 Parallel Fan-Out",
      "3. SQLite WAL Checkpoint",
      "4. HITL Approval Gate",
      "5. Resume & Escalate",
    ],
    tradeoffs: [
      {
        title: "Why Deterministic DAGs + max_steps",
        detail:
          "Free-form agent chats can loop infinitely. Kahn's topological waves guarantee termination, parallelize independent lookups, and cap each node at max_steps.",
      },
      {
        title: "Why SQLite Checkpointing for HITL",
        detail:
          "Human approvals can take minutes or hours. Persisting RunState in SQLite WAL lets the workflow pause cleanly in WAITING_APPROVAL and resume only Wave 2 upon approval.",
      },
    ],
    simulationPrompt: "Trigger: SEV-1 p99 latency > 1500ms -> Runbook + SLO + Ticket",
    simulationResult:
      "STATUS: WAITING_APPROVAL -> APPROVED -> COMPLETED\n\nWave 1 (triage_runbook + impact_calc) finished concurrently in 142ms. Wave 2 paused at create_incident_ticket until human clicked Approve, then resumed from checkpoint.",
  },
];

export default function App() {
  const [selectedId, setSelectedId] = useState(CASE_STUDIES[0].id);
  const [simulated, setSimulated] = useState<Record<string, boolean>>({});

  const active = CASE_STUDIES.find((c) => c.id === selectedId) ?? CASE_STUDIES[0];

  return (
    <div className="page">
      <header className="header">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <ShieldCheck size={20} color="#0f766e" />
          <span className="badge">Applied AI Systems Architecture</span>
        </div>
        <h1>Production AI Case Studies</h1>
        <p className="muted" style={{ margin: 0 }}>
          Interactive architecture walkthroughs connecting Hybrid RAG (<strong>AtlasRAG</strong>),
          Resilient LLM Routing (<strong>PrismGateway</strong>), and Stateful Agent Orchestration (
          <strong>NexusAgents</strong>).
        </p>
      </header>

      <nav className="nav-pills">
        {CASE_STUDIES.map((cs) => (
          <button
            key={cs.id}
            className={`nav-pill ${cs.id === active.id ? "active" : ""}`}
            onClick={() => setSelectedId(cs.id)}
          >
            {cs.system}: {cs.domain}
          </button>
        ))}
      </nav>

      <article className="card">
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <span className="badge">{active.domain}</span>
            <h2 style={{ margin: "8px 0 6px", fontSize: "1.25rem" }}>{active.title}</h2>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <a className="btn" href={active.liveUrl} target="_blank" rel="noreferrer">
              Live Console <ExternalLink size={14} />
            </a>
            <a className="btn btn-outline" href={active.repoUrl} target="_blank" rel="noreferrer">
              Source Repo <ExternalLink size={14} />
            </a>
          </div>
        </div>

        <p className="muted">{active.problem}</p>

        <div className="flow">
          {active.architectureSteps.map((step, i) => (
            <span key={step} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span className="flow-step">{step}</span>
              {i < active.architectureSteps.length - 1 && <ArrowRight size={14} className="muted" />}
            </span>
          ))}
        </div>

        <div className="grid-2">
          {active.tradeoffs.map((t) => (
            <div className="subcard" key={t.title}>
              <strong style={{ fontSize: "0.92rem" }}>{t.title}</strong>
              <p className="muted" style={{ margin: "6px 0 0", fontSize: "0.84rem" }}>
                {t.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="sim-box">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <span className="mono" style={{ fontSize: "0.82rem" }}>
              {active.simulationPrompt}
            </span>
            <button
              className="btn"
              onClick={() => setSimulated((prev) => ({ ...prev, [active.id]: true }))}
            >
              <Play size={14} /> Simulate Trace
            </button>
          </div>
          {simulated[active.id] && (
            <pre
              className="mono"
              style={{
                marginTop: 12,
                padding: 12,
                background: "#ffffff",
                border: "1px solid var(--border)",
                borderRadius: 8,
                fontSize: "0.8rem",
                whiteSpace: "pre-wrap",
              }}
            >
              {active.simulationResult}
            </pre>
          )}
        </div>
      </article>
    </div>
  );
}
