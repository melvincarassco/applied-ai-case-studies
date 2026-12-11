import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Database,
  Gauge,
  GitFork,
  Github,
  Layers,
  Link as LinkIcon,
  Moon,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Terminal,
  Workflow,
  Zap,
} from "lucide-react";
import { ArchitectureSvg } from "./components/ArchitectureSvg";
import { RationaleVisual } from "./components/RationaleVisuals";
import { CASE_STUDIES, type CaseStudyId, type TraceLine } from "./data/caseStudies";

type TraceState = "idle" | "running" | "awaiting_hitl" | "completed";

function getTabFromHash(): CaseStudyId {
  const hash = window.location.hash.replace("#", "").trim() as CaseStudyId;
  return CASE_STUDIES[hash] ? hash : "atlas-rag";
}

function HighlightIcon({ name }: { name: string }) {
  const cls = "w-4 h-4 accent-text";
  switch (name) {
    case "database":
      return <Database className={cls} />;
    case "shield-check":
      return <ShieldCheck className={cls} />;
    case "cpu":
      return <Cpu className={cls} />;
    case "zap":
      return <Zap className={cls} />;
    case "gauge":
      return <Gauge className={cls} />;
    case "activity":
      return <Activity className={cls} />;
    case "clock":
      return <Clock className={cls} />;
    case "layers":
      return <Layers className={cls} />;
    default:
      return <ShieldAlert className={cls} />;
  }
}

function TabIcon({ id }: { id: CaseStudyId }) {
  if (id === "atlas-rag") return <ShieldCheck className="w-4 h-4" />;
  if (id === "prism-gateway") return <GitFork className="w-4 h-4" />;
  return <Workflow className="w-4 h-4" />;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<CaseStudyId>(() => getTabFromHash());
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [scenarios, setScenarios] = useState<Record<CaseStudyId, string>>({
    "atlas-rag": "eng-blocked",
    "prism-gateway": "burst-503",
    "nexus-agents": "sev1-hitl",
    "incident-triage-agent": "p1-restart",
  });
  const [traceState, setTraceState] = useState<TraceState>("idle");
  const [visibleLines, setVisibleLines] = useState<TraceLine[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("applied-ai-theme") === "dark";
    } catch {
      return false;
    }
  });
  const timersRef = useRef<number[]>([]);

  const cs = CASE_STUDIES[activeTab];
  const currentScenario = scenarios[activeTab] ?? cs.defaultScenario;
  const activeTrace = cs.traces[currentScenario] ?? cs.traces[cs.defaultScenario];

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    try {
      localStorage.setItem("applied-ai-theme", darkMode ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  function clearTimers() {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }

  useEffect(() => {
    const onHash = () => {
      clearTimers();
      setActiveTab(getTabFromHash());
      setActiveStepIndex(0);
      setTraceState("idle");
      setVisibleLines([]);
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      clearTimers();
    };
  }, []);

  function selectTab(tabId: CaseStudyId) {
    clearTimers();
    setActiveTab(tabId);
    setActiveStepIndex(0);
    setTraceState("idle");
    setVisibleLines([]);
    try {
      window.history.replaceState(null, "", `#${tabId}`);
    } catch {
      window.location.hash = tabId;
    }
  }

  function selectScenario(scId: string) {
    clearTimers();
    setScenarios((prev) => ({ ...prev, [activeTab]: scId }));
    setActiveStepIndex(0);
    setTraceState("idle");
    setVisibleLines([]);
  }

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 2200);
  }

  function copyDeepLink() {
    const url = `https://melvincarassco.github.io/applied-ai-case-studies/#${activeTab}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast(`Copied #${activeTab} link`))
        .catch(() => showToast(`Share URL: #${activeTab}`));
    } else {
      showToast(`Share URL: #${activeTab}`);
    }
  }

  function resetTrace() {
    clearTimers();
    setTraceState("idle");
    setVisibleLines([]);
  }

  function runTraceSimulation() {
    clearTimers();
    setTraceState("running");
    setVisibleLines([]);

    activeTrace.lines.forEach((line, idx) => {
      const t = window.setTimeout(() => {
        setActiveStepIndex(line.stepIdx);
        setVisibleLines((prev) => [...prev, line]);

        if (line.pauseHere) {
          setTraceState("awaiting_hitl");
        } else if (idx === activeTrace.lines.length - 1 && !activeTrace.requiresHitl) {
          setTraceState("completed");
        }
      }, idx * 420);
      timersRef.current.push(t);
    });
  }

  function resumeHitlTrace() {
    if (!activeTrace.resumeLines || traceState !== "awaiting_hitl") return;
    setTraceState("running");
    activeTrace.resumeLines.forEach((line, idx) => {
      const t = window.setTimeout(() => {
        setActiveStepIndex(line.stepIdx);
        setVisibleLines((prev) => [...prev, line]);
        if (idx === (activeTrace.resumeLines?.length ?? 0) - 1) {
          setTraceState("completed");
        }
      }, idx * 420);
      timersRef.current.push(t);
    });
  }

  const activeStep = cs.steps[activeStepIndex];

  const statusPillClass =
    traceState === "idle"
      ? "surface-card text-sec"
      : traceState === "running"
        ? "bg-sky-500/15 text-sky-600 border-sky-500/30"
        : traceState === "awaiting_hitl"
          ? "bg-amber-500/15 text-amber-600 border-amber-500/40"
          : activeTrace.finalTone === "amber"
            ? "bg-amber-500/15 text-amber-600 border-amber-500/40"
            : "bg-emerald-500/15 text-emerald-600 border-emerald-500/40";

  const statusText =
    traceState === "idle"
      ? "READY"
      : traceState === "running"
        ? "RUNNING..."
        : traceState === "awaiting_hitl"
          ? "AWAITING HITL"
          : activeTrace.finalStatus;

  return (
    <>
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md surface-card"
        style={{ backgroundColor: "color-mix(in srgb, var(--bg-card) 86%, transparent)" }}
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center shrink-0 font-mono-code text-[11px] font-bold tracking-tight">
              MC
            </span>
            <div className="flex items-center gap-2 truncate text-sm">
              <span className="font-bold text-main truncate">Melvin Carassco</span>
              <span className="text-mut hidden sm:inline">/</span>
              <span className="text-sec hidden sm:inline truncate">Applied AI Case Studies</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border surface-card text-sec hover:text-main transition-colors"
              title="Toggle Dark / Light Mode"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{darkMode ? "Light" : "Dark"}</span>
            </button>
            <a
              href="https://github.com/melvincarassco"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border surface-card text-sec hover:text-main transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <div className="flex-1">
        <main className="max-w-5xl w-full mx-auto px-5 sm:px-8 pt-12 pb-20 sm:pt-16 sm:pb-28">
          <section className="mb-16 sm:mb-24">
            <div className="max-w-2xl">
              <div className="font-mono-code text-[11px] uppercase tracking-[0.16em] text-mut font-medium mb-3">
                Applied AI Systems Architecture
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-main leading-tight">
                Production AI Case Studies
              </h1>
              <p className="mt-3 text-base text-sec leading-relaxed">
                Interactive topologies and live simulations across three production systems: Hybrid
                RAG (<strong className="font-semibold text-main">AtlasRAG</strong>), Resilient LLM
                Routing (<strong className="font-semibold text-main">PrismGateway</strong>), and
                Stateful Agent Orchestration (
                <strong className="font-semibold text-main">NexusAgents</strong>).
              </p>
            </div>

            <div className="mt-10 relative">
              <div
                className="hidden sm:block absolute top-1/2 left-10 right-10 h-px -translate-y-1/2 z-0"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, var(--border-strong) 15%, var(--accent-border) 50%, var(--border-strong) 85%, transparent)",
                }}
              />
              <div
                role="tablist"
                aria-label="Case Studies"
                className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {(Object.keys(CASE_STUDIES) as CaseStudyId[]).map((key) => {
                  const item = CASE_STUDIES[key];
                  const isActive = activeTab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectTab(key)}
                      className={`text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 surface-card ${
                        isActive ? "shadow-md" : "opacity-80 hover:opacity-100"
                      }`}
                      style={
                        isActive
                          ? {
                              borderColor: "var(--accent)",
                              boxShadow: "0 0 0 3px var(--accent-soft)",
                            }
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                          style={{
                            backgroundColor: isActive ? "var(--accent)" : "var(--accent-soft)",
                            color: isActive ? "#FFFFFF" : "var(--accent)",
                          }}
                        >
                          <TabIcon id={key} />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono-code uppercase tracking-wider text-mut">
                            {item.roleTag}
                          </div>
                          <div className="text-sm font-bold text-main truncate mt-0.5">
                            {item.name}
                          </div>
                          <div className="text-xs text-sec truncate">{item.domain}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <article className="space-y-16 sm:space-y-24">
            <section className="pt-4">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border surface-card text-sec">
                      {cs.domain}
                    </span>
                    <span className="font-mono-code text-xs text-mut">#{cs.id}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-main tracking-tight leading-snug">
                    {cs.title}
                  </h2>
                  <p className="text-[15px] text-sec leading-relaxed">{cs.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={cs.liveConsoleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold accent-bg text-white transition-colors shadow-sm"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Live Console</span>
                  </a>
                  <a
                    href={cs.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border surface-card text-sec hover:text-main transition-colors"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Source Repo</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-mut" />
                  </a>
                  <button
                    type="button"
                    onClick={copyDeepLink}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium border surface-card text-mut hover:text-main transition-colors"
                    title="Copy direct link to active case study"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Share</span>
                  </button>
                </div>
              </div>

              <div
                className="mt-10 pt-8 border-t grid grid-cols-1 sm:grid-cols-3 gap-8"
                style={{ borderColor: "var(--border-main)" }}
              >
                {cs.highlights.map((h) => (
                  <div key={h.value} className="flex items-start gap-3.5">
                    <span className="w-9 h-9 rounded-xl accent-soft-bg flex items-center justify-center shrink-0 mt-0.5">
                      <HighlightIcon name={h.icon} />
                    </span>
                    <div>
                      <div className="text-lg font-bold text-main tracking-tight">{h.value}</div>
                      <div className="text-xs text-sec mt-0.5 leading-relaxed">{h.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-2">
                {cs.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-code text-[11px] font-medium px-2.5 py-1 rounded-md border surface-subtle text-sec"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
                <div>
                  <span className="font-mono-code text-[11px] uppercase tracking-widest accent-text font-semibold">
                    01 · System Architecture
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-main mt-1">{cs.diagramTitle}</h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl border surface-card shadow-sm self-start md:self-auto">
                  {cs.scenarios.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => selectScenario(sc.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        sc.id === currentScenario
                          ? "accent-bg text-white shadow-sm"
                          : "text-sec hover:text-main"
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="surface-card rounded-2xl border shadow-sm overflow-hidden">
                <div
                  className="px-5 sm:px-7 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 text-xs"
                  style={{ borderColor: "var(--border-main)" }}
                >
                  {activeTab === "atlas-rag" && (
                    <>
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            currentScenario === "eng-blocked" ? "bg-amber-500" : "bg-emerald-500"
                          } pulse-dot`}
                        />
                        <span className="font-semibold text-main">
                          {currentScenario === "eng-blocked"
                            ? "ACL Pre-Filter Active: HR Namespace Isolated"
                            : "ACL Pre-Filter Passed: Clinical SOP Partition Open"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 font-mono-code text-[11px]">
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            currentScenario === "eng-blocked"
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                              : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                          }`}
                        >
                          {currentScenario === "eng-blocked"
                            ? "LLM TOKENS: 0"
                            : "CITATIONS: VERIFIED"}
                        </span>
                        <span className="text-mut">DATA LEAK: 0%</span>
                      </div>
                    </>
                  )}

                  {activeTab === "prism-gateway" && (() => {
                    const isBurst = currentScenario === "burst-503";
                    const isBudget = currentScenario === "budget-cap";
                    const pct = isBudget ? 100 : isBurst ? 72 : 34;
                    const stateLabel = isBudget
                      ? "429 GUARDED"
                      : isBurst
                        ? "OPEN -> FALLBACK"
                        : "CLOSED (HEALTHY)";
                    const stateColor = isBudget
                      ? "text-amber-600 bg-amber-500/10 border-amber-500/30"
                      : isBurst
                        ? "text-rose-500 bg-rose-500/10 border-rose-500/30"
                        : "text-emerald-600 bg-emerald-500/10 border-emerald-500/30";
                    return (
                      <>
                        <div className="flex items-center gap-2.5">
                          <span className={`font-mono-code text-[11px] font-semibold px-2 py-0.5 rounded border ${stateColor}`}>
                            BREAKER: {stateLabel}
                          </span>
                          <span className="text-sec hidden sm:inline">
                            {isBudget
                              ? "Pre-flight USD ceiling enforced"
                              : isBurst
                                ? "Primary 503 isolated · OpenAI Backup active"
                                : "Primary Ollama serving traffic"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 min-w-[180px]">
                          <span className="font-mono-code text-[11px] text-mut">USD Cap</span>
                          <div className="flex-1 h-2 rounded-full surface-elevated overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: isBudget ? "#F59E0B" : "var(--accent)",
                              }}
                            />
                          </div>
                          <span className="font-mono-code text-[11px] font-semibold text-main">{pct}%</span>
                        </div>
                      </>
                    );
                  })()}

                  {(activeTab === "nexus-agents" || activeTab === "incident-triage-agent") && (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-main">
                          {activeTab === "incident-triage-agent"
                            ? "LangGraph Execution Timeline"
                            : "Wave Execution Timeline"}
                        </span>
                        <span className="text-mut hidden sm:inline">
                          {activeTab === "incident-triage-agent"
                            ? "· Triage Gate -> Investigate -> interrupt()"
                            : "· Parallel Wave 1 vs. Gated Wave 2"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono-code text-[11px]">
                        <span className="px-2 py-0.5 rounded accent-soft-bg accent-text border accent-border">
                          {activeTab === "incident-triage-agent" ? "Read Telemetry" : "Wave 1: Runbook ∥ SLO"}
                        </span>
                        <span className="text-mut">→</span>
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            traceState === "awaiting_hitl"
                              ? "bg-amber-500/15 text-amber-600 border-amber-500/40 font-semibold"
                              : "surface-elevated text-sec"
                          }`}
                        >
                          {activeTab === "incident-triage-agent" ? "interrupt() HITL" : "HITL Gate"}
                        </span>
                        <span className="text-mut">→</span>
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            traceState === "completed"
                              ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/40 font-semibold"
                              : "surface-elevated text-mut"
                          }`}
                        >
                          {activeTab === "incident-triage-agent" ? "Command(resume)" : "Wave 2: Escalate"}
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <div className="blueprint-grid px-5 py-8 sm:px-8 sm:py-11 overflow-x-auto">
                  <div className="min-w-[700px]">
                    <ArchitectureSvg
                      study={cs}
                      scenarioId={currentScenario}
                      activeStepIndex={activeStepIndex}
                      onSelectStep={setActiveStepIndex}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <span className="font-mono-code text-[11px] uppercase tracking-widest accent-text font-semibold">
                    02 · Request Lifecycle
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-main mt-1">
                    Interactive Walkthrough
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeStepIndex === 0}
                    onClick={() => setActiveStepIndex((i) => Math.max(0, i - 1))}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border surface-card text-sec hover:text-main disabled:opacity-40 transition-colors"
                  >
                    Prev
                  </button>
                  <span className="font-mono-code text-xs text-mut px-1.5">
                    {activeStepIndex + 1} / {cs.steps.length}
                  </span>
                  <button
                    type="button"
                    disabled={activeStepIndex === cs.steps.length - 1}
                    onClick={() => setActiveStepIndex((i) => Math.min(cs.steps.length - 1, i + 1))}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border surface-card text-sec hover:text-main disabled:opacity-40 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {cs.steps.map((step, idx) => {
                  const isActive = idx === activeStepIndex;
                  return (
                    <button
                      key={step.title}
                      type="button"
                      onClick={() => setActiveStepIndex(idx)}
                      className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 ${
                        isActive
                          ? "accent-bg text-white border-transparent shadow-md"
                          : "surface-card text-main hover:opacity-95"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`font-mono-code text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            isActive ? "bg-white/20 text-white" : "surface-elevated text-sec"
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        {idx < cs.steps.length - 1 && (
                          <span
                            className={`hidden lg:inline text-xs ${
                              isActive ? "text-white/75" : "text-mut"
                            }`}
                          >
                            →
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold leading-snug">{step.title}</div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl surface-card border px-5 py-4 sm:px-6 sm:py-5 flex items-start gap-3.5 shadow-sm">
                <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-lg accent-bg text-white shrink-0 mt-0.5">
                  0{activeStepIndex + 1}
                </span>
                <div>
                  <div className="text-sm sm:text-base font-bold text-main">{activeStep.title}</div>
                  <p className="text-xs sm:text-sm text-sec mt-1 leading-relaxed">
                    {activeStep.detail}
                  </p>
                </div>
              </div>
            </section>

            <section id="trace-section">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
                <div>
                  <span className="font-mono-code text-[11px] uppercase tracking-widest accent-text font-semibold">
                    03 · Live Execution
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-main mt-1">
                    Trace Simulation Console
                  </h3>
                </div>
                <span
                  className={`font-mono-code text-[11px] font-semibold px-3 py-1 rounded-full border ${statusPillClass}`}
                >
                  {statusText}
                </span>
              </div>

              <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between text-slate-200 shadow-xl">
                <div className="px-5 py-3 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 font-mono-code text-xs text-slate-400">
                      {cs.id} · live-trace
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={runTraceSimulation}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold accent-bg text-white transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Simulate Trace</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetTrace}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="pb-4 border-b border-slate-800/90 font-mono-code text-xs sm:text-[13px] text-emerald-300 leading-relaxed break-words">
                    {activeTrace.input}
                  </div>
                  <div className="mt-4 font-mono-code text-xs sm:text-[13px] space-y-2.5 min-h-[150px]">
                    {visibleLines.length === 0 ? (
                      <div className="text-slate-400 py-10 text-center">
                        Click <span className="text-emerald-400 font-semibold">Simulate Trace</span>{" "}
                        to step through the live pipeline execution.
                      </div>
                    ) : (
                      visibleLines.map((line, i) => (
                        <div
                          key={`${line.tag}-${i}`}
                          className={`trace-line flex items-start gap-3 leading-relaxed ${
                            line.highlight
                              ? "text-emerald-300 font-semibold bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2.5"
                              : "text-slate-300"
                          }`}
                        >
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                              line.highlight
                                ? "bg-emerald-500 text-slate-950"
                                : "bg-slate-800 text-slate-400 border border-slate-700"
                            }`}
                          >
                            {line.tag}
                          </span>
                          <span>{line.text}</span>
                        </div>
                      ))
                    )}
                  </div>

                  {traceState === "awaiting_hitl" && (
                    <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs sm:text-sm text-amber-300 flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        <span>SQLite WAL checkpoint saved. Approve SEV-1 ticket escalation?</span>
                      </span>
                      <button
                        type="button"
                        onClick={resumeHitlTrace}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                      >
                        Approve &amp; Resume Wave 2
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section>
              <div className="mb-6">
                <span className="font-mono-code text-[11px] uppercase tracking-widest accent-text font-semibold">
                  04 · Engineering Trade-offs
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-main mt-1">
                  Architectural Rationale
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cs.rationale.map((r) => (
                  <div
                    key={r.id}
                    className="p-6 rounded-2xl surface-card border shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-main">{r.title}</h4>
                      <p className="text-xs sm:text-sm text-sec mt-2 leading-relaxed">{r.body}</p>
                    </div>
                    <div className="pt-4 mt-4 border-t" style={{ borderColor: "var(--border-main)" }}>
                      <RationaleVisual id={r.id} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </article>
        </main>
      </div>

      <footer className="border-t surface-card">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-mut">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-main">Melvin Carassco</span>
            <span>·</span>
            <span>Applied AI Systems Architecture</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://github.com/melvincarassco/atlas-rag"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              atlas-rag
            </a>
            <a
              href="https://github.com/melvincarassco/prism-gateway"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              prism-gateway
            </a>
            <a
              href="https://github.com/melvincarassco/nexus-agents"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              nexus-agents
            </a>
          </div>
        </div>
      </footer>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium shadow-lg border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
