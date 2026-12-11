export type CaseStudyId = "atlas-rag" | "prism-gateway" | "nexus-agents" | "incident-triage-agent";

export interface TraceLine {
  stepIdx: number;
  tag: string;
  text: string;
  highlight?: boolean;
  pauseHere?: boolean;
}

export interface ScenarioTrace {
  input: string;
  requiresHitl: boolean;
  finalStatus: string;
  finalTone: "amber" | "emerald";
  lines: TraceLine[];
  resumeLines?: TraceLine[];
}

export interface CaseStudy {
  id: CaseStudyId;
  roleTag: string;
  name: string;
  domain: string;
  title: string;
  description: string;
  repoUrl: string;
  liveConsoleUrl: string;
  techStack: string[];
  highlights: { icon: string; value: string; label: string }[];
  diagramTitle: string;
  diagramType: "linear-6" | "branch-gateway" | "parallel-dag" | "langgraph-hitl";
  scenarios: { id: string; label: string }[];
  defaultScenario: string;
  steps: { title: string; detail: string }[];
  rationale: { id: string; title: string; body: string }[];
  traces: Record<string, ScenarioTrace>;
}

export const CASE_STUDIES: Record<CaseStudyId, CaseStudy> = {
  "atlas-rag": {
    id: "atlas-rag",
    roleTag: "01 · Knowledge",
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
      { icon: "database", value: "10,000+ Docs", label: "Clinical SOPs & ICD-10 codes indexed" },
      { icon: "shield-check", value: "0% Data Leak", label: "Strict tenant & role ACL pre-filtering" },
      { icon: "cpu", value: "100% Local", label: "Self-hosted Qdrant + Ollama inference" },
    ],
    diagramTitle: "AtlasRAG Retrieval & ACL Pipeline",
    diagramType: "linear-6",
    scenarios: [
      { id: "eng-blocked", label: "Role: Engineering (Restricted)" },
      { id: "clinical-ok", label: "Role: Clinical Lead (SOP Query)" },
    ],
    defaultScenario: "eng-blocked",
    steps: [
      {
        title: "SHA-256 Deduplication",
        detail:
          "Normalizes and fingerprints incoming documents and queries with SHA-256 to eliminate duplicate chunk retrieval.",
      },
      {
        title: "Qdrant ACL Pre-Filter",
        detail:
          "Applies tenant and role access controls inside Qdrant before vector similarity scoring so HR compensation docs are never candidates.",
      },
      {
        title: "Dense + BM25 RRF",
        detail:
          "Fuses semantic dense vectors with lexical BM25 exact matching via Reciprocal Rank Fusion so exact ICD-10 codes rank cleanly.",
      },
      {
        title: "Cross-Encoder Rerank",
        detail:
          "Re-scores top fused chunks with a cross-encoder reranker to sharpen precision before LLM generation.",
      },
      {
        title: "Confidence Abstention",
        detail:
          "Enforces a strict confidence gate: zero authorized chunks yields immediate abstention with 0 tokens sent to Ollama.",
      },
    ],
    rationale: [
      {
        id: "hybrid-rrf",
        title: "Why Hybrid (Dense + BM25) over Dense-Only",
        body: "Dense embeddings capture clinical intent well but miss exact alphanumeric ICD-10 error codes. Fusing BM25 + Dense via RRF preserves both.",
      },
      {
        id: "pre-filter",
        title: "Why Pre-Filtering over Post-Filtering",
        body: "Enforcing ACLs inside Qdrant before top-k search prevents context starvation and guarantees zero cross-tenant leakage.",
      },
    ],
    traces: {
      "eng-blocked": {
        input: "Query (role=engineering): 'What is the L5 clinical lead salary band?'",
        requiresHitl: false,
        finalStatus: "ABSTAINED",
        finalTone: "amber",
        lines: [
          { stepIdx: 0, tag: "DEDUP", text: "SHA-256 query fingerprint computed; role=engineering attached." },
          {
            stepIdx: 1,
            tag: "ACL  ",
            text: "Qdrant pre-filter applied: tenant=clinical_eng (HR compensation partition excluded).",
          },
          {
            stepIdx: 2,
            tag: "RRF  ",
            text: "Hybrid Dense + BM25 search over authorized partitions -> 0 matching chunks.",
          },
          {
            stepIdx: 4,
            tag: "DONE ",
            text: "STATUS: ABSTAINED (no_authorized_chunks) | 0 tokens sent to LLM; 0% data leak.",
            highlight: true,
          },
        ],
      },
      "clinical-ok": {
        input: "Query (role=clinical_lead): 'SOP for ICD-10 sepsis triage escalation?'",
        requiresHitl: false,
        finalStatus: "VERIFIED",
        finalTone: "emerald",
        lines: [
          { stepIdx: 0, tag: "DEDUP", text: "SHA-256 fingerprint verified; role=clinical_lead authorized." },
          { stepIdx: 1, tag: "ACL  ", text: "Qdrant pre-filter matched clinical_sops namespace (10,000+ docs)." },
          { stepIdx: 2, tag: "RRF  ", text: "Dense + BM25 RRF fused exact ICD-10 lexical match + clinical SOP chunks." },
          { stepIdx: 3, tag: "RANK ", text: "Cross-encoder reranked top candidate above confidence threshold." },
          {
            stepIdx: 4,
            tag: "DONE ",
            text: "STATUS: 200 OK | Ollama generated local response with verified SOP citations.",
            highlight: true,
          },
        ],
      },
    },
  },
  "prism-gateway": {
    id: "prism-gateway",
    roleTag: "02 · Routing",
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
      { icon: "zap", value: "429 / 503 Guard", label: "Automatic failover from primary to backup" },
      { icon: "gauge", value: "RPM & USD Caps", label: "Pre-flight rate and monthly spend limits" },
      { icon: "activity", value: "3-State Breaker", label: "CLOSED, HALF_OPEN, and OPEN routing" },
    ],
    diagramTitle: "PrismGateway LLM Routing Pipeline",
    diagramType: "branch-gateway",
    scenarios: [
      { id: "burst-503", label: "503 Spike (Failover)" },
      { id: "healthy", label: "Healthy Primary" },
      { id: "budget-cap", label: "USD Budget Cap Hit" },
    ],
    defaultScenario: "burst-503",
    steps: [
      {
        title: "OpenAI /v1/chat/completions",
        detail:
          "Drop-in OpenAI-compatible ingress so teams adopt resilient routing without rewriting client SDK calls.",
      },
      {
        title: "RPM & USD Budget Guard",
        detail:
          "Enforces per-tenant requests-per-minute and hard USD spend caps before dispatching any upstream inference call.",
      },
      {
        title: "SHA-256 TTL Cache",
        detail:
          "Serves deterministic repeated prompts directly from a SHA-256 TTL cache, avoiding redundant token cost.",
      },
      {
        title: "Circuit Breaker + Fallback",
        detail:
          "Monitors 429/503 spikes across CLOSED, HALF_OPEN, and OPEN states, failing over from Primary Ollama to OpenAI Backup.",
      },
      {
        title: "Prometheus /metrics",
        detail:
          "Exports latency, cache-hit, failover, and budget counters to Prometheus for real-time SLO dashboards.",
      },
    ],
    rationale: [
      {
        id: "jitter-breaker",
        title: "Why Full-Jitter Backoff + Circuit Breakers",
        body: "Synchronized retries amplify 429/503 outages. Full-jitter backoff + circuit breaking shifts traffic cleanly to the fallback.",
      },
      {
        id: "half-open",
        title: "Why Single-Flight HALF_OPEN Probing",
        body: "Allowing only one canary probe during HALF_OPEN cooldown prevents concurrent traffic from re-crashing a recovering provider.",
      },
    ],
    traces: {
      "burst-503": {
        input: "Event: Primary upstream returns HTTP 503 under 10 AM traffic burst",
        requiresHitl: false,
        finalStatus: "FAILOVER OK",
        finalTone: "emerald",
        lines: [
          { stepIdx: 0, tag: "INGRS", text: "POST /v1/chat/completions received from Support Copilot SDK." },
          { stepIdx: 1, tag: "GUARD", text: "RPM & USD budget check passed; within tenant ceiling." },
          { stepIdx: 2, tag: "CACHE", text: "SHA-256 TTL cache miss -> dispatching to Circuit Breaker Router." },
          {
            stepIdx: 3,
            tag: "ROUTE",
            text: "Primary (Ollama) returned HTTP 503 -> Breaker tripped CLOSED -> OPEN -> rerouted to OpenAI Backup.",
          },
          {
            stepIdx: 4,
            tag: "METRC",
            text: "STATUS: 200 OK via Fallback | Prometheus /metrics incremented failover_total.",
            highlight: true,
          },
        ],
      },
      healthy: {
        input: "Event: Standard support query under normal Primary (Ollama) health",
        requiresHitl: false,
        finalStatus: "PRIMARY OK",
        finalTone: "emerald",
        lines: [
          { stepIdx: 0, tag: "INGRS", text: "POST /v1/chat/completions received from Support Copilot SDK." },
          { stepIdx: 1, tag: "GUARD", text: "RPM & USD budget check passed." },
          { stepIdx: 2, tag: "CACHE", text: "SHA-256 TTL cache miss -> forwarding to Circuit Breaker (state=CLOSED)." },
          { stepIdx: 3, tag: "ROUTE", text: "Primary (Ollama) responded HTTP 200 OK." },
          {
            stepIdx: 4,
            tag: "METRC",
            text: "STATUS: 200 OK via Primary | Prometheus /metrics updated latency histogram.",
            highlight: true,
          },
        ],
      },
      "budget-cap": {
        input: "Event: Runaway retry loop hits tenant monthly USD spend ceiling",
        requiresHitl: false,
        finalStatus: "BUDGET BLOCKED",
        finalTone: "amber",
        lines: [
          { stepIdx: 0, tag: "INGRS", text: "POST /v1/chat/completions received from automated retry client." },
          { stepIdx: 1, tag: "GUARD", text: "RPM & USD Budget Guard triggered: tenant USD ceiling reached." },
          {
            stepIdx: 4,
            tag: "METRC",
            text: "STATUS: 429 BUDGET_EXCEEDED | Blocked pre-flight; $0 upstream spend leaked.",
            highlight: true,
          },
        ],
      },
    },
  },
  "nexus-agents": {
    id: "nexus-agents",
    roleTag: "03 · Orchestration",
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
      { icon: "clock", value: "25+ min Saved", label: "Replaces manual runbook & SLO correlation" },
      { icon: "layers", value: "Wave 1 Parallel", label: "Concurrent Runbook Agent + SLO Calculator" },
      { icon: "shield-alert", value: "HITL Safety Gate", label: "Durable SQLite WAL checkpoint before action" },
    ],
    diagramTitle: "NexusAgents Parallel DAG & HITL Gate",
    diagramType: "parallel-dag",
    scenarios: [{ id: "sev1-hitl", label: "SEV-1 Triage (Interactive HITL)" }],
    defaultScenario: "sev1-hitl",
    steps: [
      {
        title: "Kahn's DAG Validation",
        detail:
          "Validates the workflow graph with Kahn's topological sort and max_steps before execution so cyclic loops are rejected upfront.",
      },
      {
        title: "Wave 1 Parallel Fan-Out",
        detail:
          "Dispatches read-only triage agents (Runbook Agent and SLO Calculator) concurrently to gather incident context in parallel.",
      },
      {
        title: "SQLite WAL Checkpoint",
        detail:
          "Persists full execution state and Wave 1 outputs to SQLite in WAL mode so paused workflows survive process restarts.",
      },
      {
        title: "HITL Approval Gate",
        detail:
          "Pauses before external mutations (tickets/pagers) so the on-call engineer reviews correlated evidence and approves escalation.",
      },
      {
        title: "Resume & Escalate",
        detail:
          "Hydrates state from the SQLite WAL checkpoint upon approval and executes Wave 2 ticket escalation with full audit trail.",
      },
    ],
    rationale: [
      {
        id: "dag-bounds",
        title: "Why Deterministic DAGs + max_steps",
        body: "Unconstrained ReAct loops can oscillate during SEV-1 incidents. A validated DAG with explicit waves keeps triage bounded and auditable.",
      },
      {
        id: "sqlite-wal",
        title: "Why SQLite Checkpointing for HITL",
        body: "Human approvals take seconds to minutes—too long to hold worker threads open. SQLite WAL decouples Wave 1 from Wave 2 durably.",
      },
    ],
    traces: {
      "sev1-hitl": {
        input: "Trigger: SEV-1 p99 latency > 1500ms -> Runbook + SLO + Ticket",
        requiresHitl: true,
        finalStatus: "ESCALATED",
        finalTone: "emerald",
        lines: [
          { stepIdx: 0, tag: "DAG  ", text: "Kahn's topological sort passed (acyclic, 2 waves, max_steps bounded)." },
          {
            stepIdx: 1,
            tag: "WAVE1",
            text: "Parallel fan-out completed: Runbook Agent matched latency SOP; SLO Calculator flagged error-budget burn.",
          },
          { stepIdx: 2, tag: "CKPT ", text: "State persisted durably to SQLite WAL checkpoint." },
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
  },
  "incident-triage-agent": {
    id: "incident-triage-agent",
    roleTag: "04 · LangGraph SRE",
    name: "Incident Triage Agent",
    domain: "Autonomous Remediation",
    title: "LangGraph State Machine with Structured Gate & Service Restart HITL",
    description:
      "Production alerts mix simple FAQ questions with critical P1 outages. A structured entry gate skips unnecessary tool loops for simple queries while gating destructive actions like restart_service behind LangGraph interrupt() approvals.",
    repoUrl: "https://github.com/melvincarassco/incident-triage-agent",
    liveConsoleUrl: "https://github.com/melvincarassco/incident-triage-agent#quickstart-local-ollama",
    techStack: ["LangGraph", "LangChain", "Ollama (qwen3)", "Pydantic", "MemorySaver", "pytest"],
    highlights: [
      { icon: "shield-check", value: "Triage Gate", label: "Structured Pydantic TriageDecision at entry" },
      { icon: "layers", value: "Tool Split", label: "Read-only telemetry vs. high-risk restart_service" },
      { icon: "shield-alert", value: "interrupt()", label: "LangGraph MemorySaver pause/resume HITL" },
    ],
    diagramTitle: "LangGraph Triage & Remediation State Machine",
    diagramType: "langgraph-hitl",
    scenarios: [
      { id: "p1-restart", label: "P1 Down (HITL Restart)" },
      { id: "faq-fastpath", label: "FAQ Query (Fast-Path)" },
    ],
    defaultScenario: "p1-restart",
    steps: [
      {
        title: "Structured Triage Gate",
        detail:
          "Classifies incoming alerts into a deterministic Pydantic TriageDecision (needs_investigation=true|false) before invoking any tools.",
      },
      {
        title: "Bounded Investigate Loop",
        detail:
          "Runs an LLM + ToolNode loop capped by MAX_INVESTIGATION_STEPS to prevent runaway token or tool-call cycles.",
      },
      {
        title: "Read-Only Telemetry Tools",
        detail:
          "Executes safe diagnostic tools (logs, health probes, latency metrics) automatically without human friction.",
      },
      {
        title: "LangGraph interrupt() HITL",
        detail:
          "Pauses execution via MemorySaver checkpointing whenever the agent requests a high-risk restart_service action.",
      },
      {
        title: "Command(resume) & Report",
        detail:
          "Resumes via Command(resume=...) after human approval, executes the remediation, and produces a structured final report.",
      },
    ],
    rationale: [
      {
        id: "triage-gate",
        title: "Why a Structured Entry Gate before Tool Calling",
        body: "Routing informational questions ('What does P1 mean?') directly to summarize saves latency and prevents unnecessary tool invocations.",
      },
      {
        id: "tool-split",
        title: "Why Separate Read-Only vs. High-Risk ToolNodes",
        body: "Isolating restart_service into a separate high-risk ToolNode behind LangGraph interrupt() guarantees no autonomous service restart happens unapproved.",
      },
    ],
    traces: {
      "p1-restart": {
        input: "Alert: 'search-index is returning 500s and appears completely down'",
        requiresHitl: true,
        finalStatus: "REMEDIATED",
        finalTone: "emerald",
        lines: [
          { stepIdx: 0, tag: "TRIAG", text: "TriageDecision: severity=P1, needs_investigation=true -> routing to investigate." },
          { stepIdx: 1, tag: "INVST", text: "Bound LLM requested read-only diagnostics (step 1 / MAX_INVESTIGATION_STEPS)." },
          { stepIdx: 2, tag: "TOOLS", text: "Read-only telemetry confirmed 500s on search-index pods." },
          {
            stepIdx: 3,
            tag: "HITL ",
            text: "LangGraph interrupt() triggered for high-risk tool: restart_service(service='search-index').",
            pauseHere: true,
          },
        ],
        resumeLines: [
          { stepIdx: 4, tag: "RESUM", text: "Command(resume={'approved': True}) received -> executing high_risk_tools..." },
          {
            stepIdx: 4,
            tag: "DONE ",
            text: "STATUS: REMEDIATED | search-index restarted and final triage report generated.",
            highlight: true,
          },
        ],
      },
      "faq-fastpath": {
        input: "Query: 'What does P1 severity mean?'",
        requiresHitl: false,
        finalStatus: "FAST-PATH OK",
        finalTone: "emerald",
        lines: [
          { stepIdx: 0, tag: "TRIAG", text: "TriageDecision: needs_investigation=false -> skipping investigate & tools." },
          {
            stepIdx: 4,
            tag: "DONE ",
            text: "STATUS: 200 OK | Routed directly to summarize -> END with 0 tool calls.",
            highlight: true,
          },
        ],
      },
    },
  },
};
