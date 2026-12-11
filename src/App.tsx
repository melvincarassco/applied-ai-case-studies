import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Github,
  Link as LinkIcon,
  Network,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { ArchitectureSvg } from "./components/ArchitectureSvg";
import { CASE_STUDIES, type CaseStudyId, type TraceLine } from "./data/caseStudies";

type TraceState = "idle" | "running" | "awaiting_hitl" | "completed";

function getTabFromHash(): CaseStudyId {
  const hash = window.location.hash.replace("#", "").trim() as CaseStudyId;
  return CASE_STUDIES[hash] ? hash : "atlas-rag";
}

export default function App() {
  const [activeTab, setActiveTab] = useState<CaseStudyId>(() => getTabFromHash());
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [traceState, setTraceState] = useState<TraceState>("idle");
  const [visibleLines, setVisibleLines] = useState<TraceLine[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const cs = CASE_STUDIES[activeTab];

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

    cs.trace.lines.forEach((line, idx) => {
      const t = window.setTimeout(() => {
        setActiveStepIndex(line.stepIdx);
        setVisibleLines((prev) => [...prev, line]);

        if (line.pauseHere) {
          setTraceState("awaiting_hitl");
        } else if (idx === cs.trace.lines.length - 1 && !cs.trace.requiresHitl) {
          setTraceState("completed");
        }
      }, idx * 420);
      timersRef.current.push(t);
    });
  }

  function resumeHitlTrace() {
    if (!cs.trace.resumeLines || traceState !== "awaiting_hitl") return;
    setTraceState("running");
    cs.trace.resumeLines.forEach((line, idx) => {
      const t = window.setTimeout(() => {
        setActiveStepIndex(line.stepIdx);
        setVisibleLines((prev) => [...prev, line]);
        if (idx === (cs.trace.resumeLines?.length ?? 0) - 1) {
          setTraceState("completed");
        }
      }, idx * 420);
      timersRef.current.push(t);
    });
  }

  const activeStep = cs.steps[activeStepIndex];

  const statusPillClass =
    traceState === "idle"
      ? "bg-slate-100 text-slate-600 border-slate-200"
      : traceState === "running"
        ? "bg-sky-50 text-sky-700 border-sky-300"
        : traceState === "awaiting_hitl"
          ? "bg-amber-50 text-amber-700 border-amber-300"
          : cs.trace.finalStatus === "ABSTAINED"
            ? "bg-amber-50 text-amber-700 border-amber-300"
            : "bg-emerald-50 text-emerald-700 border-emerald-300";

  const statusText =
    traceState === "idle"
      ? "READY"
      : traceState === "running"
        ? "RUNNING..."
        : traceState === "awaiting_hitl"
          ? "AWAITING HITL"
          : cs.trace.finalStatus;

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Cpu className="w-4 h-4" />
            </span>
            <div className="flex items-center gap-2 truncate text-sm">
              <span className="font-semibold text-slate-900 truncate">Melvin Carassco</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-slate-500 hidden sm:inline truncate">
                Applied AI Case Studies
              </span>
            </div>
          </div>

          <a
            href="https://github.com/melvincarassco"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <section className="mb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-medium mb-2.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Applied AI Systems Architecture</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Production AI Case Studies
              </h1>
              <p className="mt-1.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                Architecture diagrams and interactive walkthroughs connecting Hybrid RAG (
                <strong className="font-semibold text-slate-800">AtlasRAG</strong>), Resilient LLM
                Routing (<strong className="font-semibold text-slate-800">PrismGateway</strong>),
                and Stateful Agent Orchestration (
                <strong className="font-semibold text-slate-800">NexusAgents</strong>).
              </p>
            </div>

            <button
              type="button"
              onClick={copyDeepLink}
              className="self-start md:self-end shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Copy Deep Link</span>
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Case Studies"
            className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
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
                  className={`text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    isActive
                      ? "bg-white border-emerald-500 ring-2 ring-emerald-500/15 shadow-sm"
                      : "bg-white/70 border-slate-200 hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isActive ? "bg-emerald-500" : "bg-slate-300"
                        } shrink-0`}
                      />
                      <span
                        className={`text-sm font-semibold ${
                          isActive ? "text-slate-900" : "text-slate-700"
                        } truncate`}
                      >
                        {item.name}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 pl-4 truncate">{item.domain}</div>
                  </div>
                  <span
                    className={`font-mono-code text-[10px] px-1.5 py-0.5 rounded ${
                      isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                    } shrink-0`}
                  >
                    #{key}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <article className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                    {cs.domain}
                  </span>
                  <span className="font-mono-code text-xs text-slate-400">#{cs.id}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {cs.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{cs.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 pt-0.5">
                <a
                  href={cs.liveConsoleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Live Console</span>
                </a>
                <a
                  href={cs.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Source Repo</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </a>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {cs.techStack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono-code text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {cs.highlights.map((h) => (
                <div
                  key={h.value}
                  className="rounded-xl bg-slate-50/90 border border-slate-200/80 px-3.5 py-2.5"
                >
                  <div className="text-sm font-bold text-slate-900">{h.value}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{h.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-slate-50/70 border-b border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Network className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  {cs.diagramTitle}
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Click any pipeline node or walkthrough step to inspect
              </span>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-3 sm:p-4 overflow-x-auto">
              <div className="min-w-[680px]">
                <ArchitectureSvg
                  study={cs}
                  activeStepIndex={activeStepIndex}
                  onSelectStep={setActiveStepIndex}
                />
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Interactive Request Walkthrough
                </h4>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeStepIndex === 0}
                    onClick={() => setActiveStepIndex((i) => Math.max(0, i - 1))}
                    className="px-2 py-1 rounded-md text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                  >
                    Prev
                  </button>
                  <span className="font-mono-code text-xs text-slate-500 px-1">
                    {activeStepIndex + 1} / {cs.steps.length}
                  </span>
                  <button
                    type="button"
                    disabled={activeStepIndex === cs.steps.length - 1}
                    onClick={() => setActiveStepIndex((i) => Math.min(cs.steps.length - 1, i + 1))}
                    className="px-2 py-1 rounded-md text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {cs.steps.map((step, idx) => {
                  const isActive = idx === activeStepIndex;
                  return (
                    <button
                      key={step.title}
                      type="button"
                      onClick={() => setActiveStepIndex(idx)}
                      className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between gap-1.5 ${
                        isActive
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                          : "bg-white text-slate-800 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`font-mono-code text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                            isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        {idx < cs.steps.length - 1 && (
                          <span
                            className={`hidden lg:inline text-xs ${
                              isActive ? "text-emerald-200" : "text-slate-300"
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

              <div className="mt-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 px-4 py-3 flex items-start gap-2.5">
                <span className="font-mono-code text-xs font-semibold px-2 py-0.5 rounded bg-emerald-600 text-white shrink-0 mt-0.5">
                  0{activeStepIndex + 1}
                </span>
                <div>
                  <div className="text-sm font-semibold text-slate-900">{activeStep.title}</div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {activeStep.detail}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Architectural Rationale
                </h3>
              </div>
              <div className="flex flex-col gap-3 flex-1">
                {cs.rationale.map((r) => (
                  <div
                    key={r.title}
                    className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 flex-1"
                  >
                    <h4 className="text-sm font-semibold text-slate-900">{r.title}</h4>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{r.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Live Trace Simulation
                  </h3>
                </div>
                <span
                  className={`font-mono-code text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusPillClass}`}
                >
                  {statusText}
                </span>
              </div>

              <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 p-4 flex flex-col justify-between text-slate-200 shadow-inner">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                    <div className="font-mono-code text-xs text-emerald-300 leading-relaxed break-words">
                      {cs.trace.input}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={runTraceSimulation}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Simulate Trace</span>
                      </button>
                      <button
                        type="button"
                        onClick={resetTrace}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 font-mono-code text-xs space-y-2 min-h-[155px]">
                    {visibleLines.length === 0 ? (
                      <div className="text-slate-400 py-8 text-center">
                        Click <span className="text-emerald-400 font-semibold">Simulate Trace</span>{" "}
                        to step through the live pipeline execution.
                      </div>
                    ) : (
                      visibleLines.map((line, i) => (
                        <div
                          key={`${line.tag}-${i}`}
                          className={`trace-line flex items-start gap-2.5 leading-relaxed ${
                            line.highlight
                              ? "text-emerald-300 font-semibold bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-2.5 py-2"
                              : "text-slate-300"
                          }`}
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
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
                </div>

                {traceState === "awaiting_hitl" && (
                  <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-amber-300 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      <span>Checkpoint saved in SQLite WAL. Approve SEV-1 ticket escalation?</span>
                    </span>
                    <button
                      type="button"
                      onClick={resumeHitlTrace}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                    >
                      Approve &amp; Resume Wave 2
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>
      </main>

      <footer className="mt-8 border-t border-slate-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Melvin Carassco</span>
            <span>·</span>
            <span>Applied AI Systems Architecture</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/melvincarassco/atlas-rag"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-700 transition-colors"
            >
              atlas-rag
            </a>
            <a
              href="https://github.com/melvincarassco/prism-gateway"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-700 transition-colors"
            >
              prism-gateway
            </a>
            <a
              href="https://github.com/melvincarassco/nexus-agents"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-700 transition-colors"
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
