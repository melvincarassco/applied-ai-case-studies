export type CaseStudyId = "atlas-rag" | "prism-gateway" | "nexus-agents";

export interface TraceLine {
  stepIdx: number;
  tag: string;
  text: string;
  highlight?: boolean;
  pauseHere?: boolean;
}

export interface CaseStudy {
  id: CaseStudyId;
  name: string;
  domain: string;
  title: string;
  description: string;
  repoUrl: string;
  liveConsoleUrl: string;
  techStack: string[];
  highlights: { value: string; label: string }[];
  diagramTitle: string;
  diagramType: "linear-6" | "branch-gateway" | "parallel-dag";
  steps: { title: string; detail: string }[];
  rationale: { title: string; body: string }[];
  trace: {
    input: string;
    requiresHitl: boolean;
    finalStatus: string;
    lines: TraceLine[];
    resumeLines?: TraceLine[];
  };
}

export const CASE_STUDIES: Record<CaseStudyId, CaseStudy> = {
  "atlas-rag": {
    id: "atlas-rag",
    name: "AtlasRAG",
    domain: "Healthcare Enterprise",
    title: "HIPAA-Aligned Clinical & HR Knowledge Assistant",
    description:
      "Clinicians and engineers needed instant answers from 10,000+ SOPs and ICD-10 error codes, while HR compensation docs had to remain strictly isolated and unanswerable queries could never hallucinate.",
    repoUrl: "https://github.com/melvincarassco/atlas-rag",
    liveConsoleUrl: "https://melvincarassco.github.io/atlas-rag/",
    techStack: [
      "FastAPI",
      "Qdrant",
      "Dense + BM25 RRF",
      "Cross-Encoder",
      "Ollama",
      "Eval CI Gate",
      "React",
    ],
    highlights: [
      { value: "10,000+ Docs", label: "Clinical SOPs & ICD-10 error codes indexed" },
      { value: "0% Data Leak", label: "Strict tenant & role ACL pre-filtering" },
      { value: "100% Local", label: "Self-hosted Qdrant + Ollama inference" },
    ],
    diagramTitle: "AtlasRAG Pipeline",
    diagramType: "linear-6",
    steps: [
      {
        title: "SHA-256 Deduplication",
        detail:
          "Normalizes and fingerprints incoming documents and queries with SHA-256 to avoid redundant indexing and duplicate chunk retrieval.",
      },
      {
        title: "Qdrant ACL Pre-Filter",
        detail:
          "Applies tenant and role access controls inside Qdrant before vector similarity scoring so restricted HR compensation chunks are never candidates.",
      },
      {
        title: "Dense + BM25 RRF",
        detail:
          "Combines semantic dense vectors with lexical BM25 exact matching via Reciprocal Rank Fusion (RRF) so exact ICD-10 codes and clinical concepts both rank accurately.",
      },
      {
        title: "Cross-Encoder Rerank",
        detail:
          "Scores top fused candidates with a cross-encoder reranker to sharpen precision before passing context to the local LLM.",
      },
      {
        title: "Confidence Abstention",
        detail:
          "Enforces a strict confidence gate: when zero authorized chunks clear the threshold, the pipeline abstains with 0 tokens sent to Ollama and 0% data leak.",
      },
    ],
    rationale: [
      {
        title: "Why Hybrid (Dense + BM25) over Dense-Only",
        body: "Dense embeddings capture clinical intent well but frequently miss exact alphanumeric identifiers like ICD-10 error codes and SOP numbers. Fusing BM25 with dense vectors via RRF preserves both semantic recall and exact lexical precision.",
      },
      {
        title: "Why Pre-Filtering over Post-Filtering",
        body: "Filtering permissions after top-k retrieval risks starving the final context window or leaking existence signals across tenants. Enforcing ACL filters inside Qdrant pre-search guarantees strict tenant isolation before scoring begins.",
      },
    ],
    trace: {
      input: "Query (role=engineering): 'What is the L5 clinical lead salary band?'",
      requiresHitl: false,
      finalStatus: "ABSTAINED",
      lines: [
        { stepIdx: 0, tag: "DEDUP", text: "SHA-256 query fingerprint computed; role=engineering attached." },
        {
          stepIdx: 1,
          tag: "ACL  ",
          text: "Qdrant pre-filter applied: tenant=clinical_eng (HR compensation namespace excluded).",
        },
        {
          stepIdx: 2,
          tag: "RRF  ",
          text: "Hybrid Dense + BM25 search executed over authorized clinical/SOP partitions -> 0 matching chunks.",
        },
        { stepIdx: 3, tag: "GATE ", text: "Confidence gate triggered: authorized_chunks == 0." },
        {
          stepIdx: 4,
          tag: "DONE ",
          text: "STATUS: ABSTAINED (no_authorized_chunks) | 0 tokens sent to LLM; 0% data leak.",
          highlight: true,
        },
      ],
    },
  },
  "prism-gateway": {
    id: "prism-gateway",
    name: "PrismGateway",
    domain: "Fintech / High-Availability",
    title: "Zero-Downtime Multi-Provider LLM Router & Cost Guard",
    description:
      "A customer-facing support copilot suffered outages during upstream 429/503 spikes, while runaway retry loops drove unexpected monthly token spend.",
    repoUrl: "https://github.com/melvincarassco/prism-gateway",
    liveConsoleUrl: "https://melvincarassco.github.io/prism-gateway/",
    techStack: [
      "OpenAI-Compatible API",
      "Circuit Breakers",
      "RPM & USD Budgets",
      "SHA-256 TTL Cache",
      "Ollama",
      "Prometheus",
    ],
    highlights: [
      { value: "429 / 503 Guard", label: "Automatic failover from primary to backup" },
      { value: "RPM & USD Caps", label: "Pre-flight rate and monthly spend limits" },
      { value: "3-State Breaker", label: "CLOSED, HALF_OPEN, and OPEN routing" },
    ],
    diagramTitle: "PrismGateway LLM Routing Pipeline",
    diagramType: "branch-gateway",
    steps: [
      {
        title: "OpenAI /v1/chat/completions",
        detail:
          "Accepts drop-in OpenAI-compatible SDK traffic so application teams adopt resilient routing without rewriting client code.",
      },
      {
        title: "RPM & USD Budget Guard",
        detail:
          "Validates per-tenant requests-per-minute and cumulative USD spend ceilings before any upstream provider call is dispatched.",
      },
      {
        title: "SHA-256 TTL Cache",
        detail:
          "Serves deterministic repeated prompts directly from an in-memory/TTL cache keyed by SHA-256, cutting latency and token spend.",
      },
      {
        title: "Circuit Breaker + Fallback",
        detail:
          "Tracks upstream 429/503 failures across CLOSED, HALF_OPEN, and OPEN states, automatically failing over from Primary Ollama to OpenAI Backup.",
      },
      {
        title: "Prometheus /metrics",
        detail:
          "Exports structured latency, cache-hit, failover, and token-budget counters to Prometheus for real-time alerting and SLO dashboards.",
      },
    ],
    rationale: [
      {
        title: "Why Full-Jitter Backoff + Circuit Breakers",
        body: "Synchronized retries during a 429/503 spike amplify upstream outages (thundering herd) and burn token budgets. Pairing full-jitter backoff with a circuit breaker isolates unhealthy providers immediately and shifts traffic to the healthy fallback.",
      },
      {
        title: "Why Single-Flight HALF_OPEN Probing",
        body: "When a tripped provider cools down, allowing all concurrent requests to probe it at once can re-trigger an outage. Single-flight HALF_OPEN probing sends exactly one canary request to verify recovery before closing the circuit.",
      },
    ],
    trace: {
      input: "Event: Primary upstream returns HTTP 503 under 10 AM traffic burst",
      requiresHitl: false,
      finalStatus: "FAILOVER OK",
      lines: [
        { stepIdx: 0, tag: "INGRS", text: "POST /v1/chat/completions received from Support Copilot SDK." },
        { stepIdx: 1, tag: "GUARD", text: "RPM & USD budget check passed; within tenant ceiling." },
        { stepIdx: 2, tag: "CACHE", text: "SHA-256 TTL cache miss -> forwarding to Circuit Breaker Router." },
        {
          stepIdx: 3,
          tag: "ROUTE",
          text: "Primary (Ollama) returned HTTP 503 -> Circuit Breaker tripped CLOSED -> OPEN -> rerouted to Fallback (OpenAI Backup).",
        },
        {
          stepIdx: 4,
          tag: "METRC",
          text: "STATUS: 200 OK via Fallback | Prometheus /metrics incremented failover_total.",
          highlight: true,
        },
      ],
    },
  },
  "nexus-agents": {
    id: "nexus-agents",
    name: "NexusAgents",
    domain: "Cloud Infrastructure / SRE",
    title: "Parallel Incident Triage with Human-in-the-Loop Safety",
    description:
      "On-call engineers spent 25+ minutes correlating runbooks and SLO impact during SEV-1 pages, but fully autonomous ticket/pager mutations risked false-positive escalations.",
    repoUrl: "https://github.com/melvincarassco/nexus-agents",
    liveConsoleUrl: "https://melvincarassco.github.io/nexus-agents/",
    techStack: [
      "DAG Orchestration",
      "State Machine",
      "Typed Tool Registry",
      "HITL Approval Gate",
      "SQLite WAL",
      "Docker",
      "CI Workflows",
    ],
    highlights: [
      { value: "25+ min Saved", label: "Replaces manual runbook & SLO correlation" },
      { value: "Wave 1 Parallel", label: "Concurrent Runbook Agent + SLO Calculator" },
      { value: "HITL Safety Gate", label: "Durable SQLite WAL checkpoint before action" },
    ],
    diagramTitle: "NexusAgents DAG & HITL Orchestration",
    diagramType: "parallel-dag",
    steps: [
      {
        title: "Kahn's DAG Validation",
        detail:
          "Validates the workflow graph with Kahn's topological sort and enforces max_steps before execution so cyclic or runaway agent loops are rejected upfront.",
      },
      {
        title: "Wave 1 Parallel Fan-Out",
        detail:
          "Dispatches read-only triage agents (Runbook Agent and SLO Calculator) concurrently to gather diagnostics without waiting sequentially.",
      },
      {
        title: "SQLite WAL Checkpoint",
        detail:
          "Persists full execution state and Wave 1 tool outputs to SQLite in Write-Ahead Logging (WAL) mode so workflows survive restarts while paused.",
      },
      {
        title: "HITL Approval Gate",
        detail:
          "Pauses before mutating external systems (tickets/pagers) so the on-call engineer can review correlated evidence and approve escalation.",
      },
      {
        title: "Resume & Escalate",
        detail:
          "Hydrates state from the SQLite checkpoint upon approval and executes Wave 2 ticket/pager escalation with full audit traceability.",
      },
    ],
    rationale: [
      {
        title: "Why Deterministic DAGs + max_steps",
        body: "Unconstrained ReAct loops can oscillate or exhaust budgets during high-stress SEV-1 incidents. A validated DAG with explicit wave boundaries and max_steps keeps tool orchestration predictable, auditable, and bounded.",
      },
      {
        title: "Why SQLite Checkpointing for HITL",
        body: "Human approvals take seconds to minutes—far too long to hold fragile in-memory worker threads open. Durable SQLite WAL checkpointing decouples Wave 1 triage from Wave 2 mutations without requiring heavy external broker infrastructure.",
      },
    ],
    trace: {
      input: "Trigger: SEV-1 p99 latency > 1500ms -> Runbook + SLO + Ticket",
      requiresHitl: true,
      finalStatus: "ESCALATED",
      lines: [
        { stepIdx: 0, tag: "DAG  ", text: "Kahn's topological sort passed (acyclic, 2 waves, max_steps bounded)." },
        {
          stepIdx: 1,
          tag: "WAVE1",
          text: "Parallel fan-out completed: Runbook Agent matched latency SOP; SLO Calculator flagged error-budget burn.",
        },
        { stepIdx: 2, tag: "CKPT ", text: "State persisted to SQLite WAL checkpoint." },
        {
          stepIdx: 3,
          tag: "HITL ",
          text: "PAUSED at Human-in-the-Loop Approval Gate — awaiting on-call confirmation before ticket mutation.",
          pauseHere: true,
        },
      ],
      resumeLines: [
        { stepIdx: 4, tag: "APPRV", text: "On-call engineer approved escalation. Resuming from SQLite WAL checkpoint..." },
        {
          stepIdx: 4,
          tag: "WAVE2",
          text: "STATUS: ESCALATED | SEV-1 ticket created with attached Runbook + SLO evidence.",
          highlight: true,
        },
      ],
    },
  },
};
