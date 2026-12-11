import type { CaseStudy } from "../data/caseStudies";

interface Props {
  study: CaseStudy;
  scenarioId: string;
  activeStepIndex: number;
  onSelectStep: (idx: number) => void;
}

export function ArchitectureSvg({ study, scenarioId, activeStepIndex, onSelectStep }: Props) {
  if (study.diagramType === "linear-6") {
    const blocked = scenarioId === "eng-blocked";
    const nodes = [
      { label: "User Query", sub: "SHA-256 Dedup", stepIdx: 0 },
      { label: "Tenant & ACL", sub: blocked ? "Blocked (HR)" : "Pre-Filter OK", stepIdx: 1 },
      { label: "Qdrant Hybrid", sub: "Dense + BM25", stepIdx: 2 },
      { label: "Cross-Encoder", sub: "Reranker", stepIdx: 3 },
      { label: "Confidence Gate", sub: blocked ? "Abstain (0 tok)" : "Threshold Pass", stepIdx: 4 },
      { label: "Ollama LLM", sub: blocked ? "Skipped" : "Verified Cite", stepIdx: 4 },
    ];
    const boxW = 136;
    const boxH = 68;
    const gap = 22;
    const startX = 16;
    const y = 36;

    return (
      <svg viewBox="0 0 960 132" className="w-full h-auto block" role="img" aria-label={study.diagramTitle}>
        <defs>
          <marker id="arrow-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>
        {nodes.map((node, i) => {
          const x = startX + i * (boxW + gap);
          const isHighlighted = node.stepIdx === activeStepIndex;
          const isBlockedNode = blocked && i === 1;
          const isSkipped = blocked && i === 5;
          const stroke = isBlockedNode
            ? "#D97706"
            : isHighlighted
              ? "var(--accent)"
              : "var(--svg-node-stroke)";
          const fill = isBlockedNode
            ? "rgba(245, 158, 11, 0.12)"
            : isHighlighted
              ? "var(--accent-soft)"
              : "var(--svg-node-bg)";
          const badgeFill = isBlockedNode
            ? "#D97706"
            : isHighlighted
              ? "var(--accent)"
              : "var(--bg-elevated)";
          const badgeText = isBlockedNode || isHighlighted ? "#FFFFFF" : "var(--svg-sub)";
          const activeFlow = !(blocked && i >= 4);

          return (
            <g key={node.label}>
              {i < nodes.length - 1 && (
                <line
                  x1={x + boxW}
                  y1={y + boxH / 2}
                  x2={x + boxW + gap - 4}
                  y2={y + boxH / 2}
                  stroke={
                    activeFlow
                      ? blocked && i === 1
                        ? "#D97706"
                        : "var(--accent)"
                      : "var(--svg-edge)"
                  }
                  strokeWidth={activeFlow ? 2 : 1.4}
                  className={activeFlow ? "flow-edge" : ""}
                  markerEnd="url(#arrow-head)"
                />
              )}
              <g
                className="svg-node"
                opacity={isSkipped ? 0.45 : 1}
                onClick={() => onSelectStep(node.stepIdx)}
              >
                <rect
                  className="node-bg"
                  x={x}
                  y={y}
                  width={boxW}
                  height={boxH}
                  rx="10"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isHighlighted || isBlockedNode ? 2.2 : 1.25}
                />
                <rect x={x + 10} y={y - 10} width="24" height="18" rx="5" fill={badgeFill} />
                <text
                  x={x + 22}
                  y={y + 2.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                  fill={badgeText}
                >
                  0{i + 1}
                </text>
                <text
                  x={x + boxW / 2}
                  y={y + 30}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill="var(--svg-text)"
                >
                  {node.label}
                </text>
                <text
                  x={x + boxW / 2}
                  y={y + 49}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill={isBlockedNode ? "#D97706" : "var(--svg-sub)"}
                >
                  {node.sub}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    );
  }

  if (study.diagramType === "branch-gateway") {
    const isBurst = scenarioId === "burst-503";
    const isBudget = scenarioId === "budget-cap";
    const nodes = [
      { x: 16, y: 54, w: 130, h: 64, label: "Client SDK", sub: "/v1/chat/completions", stepIdx: 0, num: "01" },
      { x: 172, y: 54, w: 132, h: 64, label: "Budget Guard", sub: isBudget ? "429 Cap Hit!" : "RPM & USD Caps", stepIdx: 1, num: "02", warn: isBudget },
      { x: 330, y: 54, w: 130, h: 64, label: "SHA-256 Cache", sub: "TTL Lookup", stepIdx: 2, num: "03", dim: isBudget },
      { x: 486, y: 54, w: 142, h: 64, label: "Circuit Breaker", sub: isBurst ? "STATE: OPEN" : "STATE: CLOSED", stepIdx: 3, num: "04", dim: isBudget },
    ];
    const primaryActive = !isBurst && !isBudget;
    const fallbackActive = isBurst && !isBudget;
    const metricsActive = activeStepIndex === 4;

    return (
      <svg viewBox="0 0 960 168" className="w-full h-auto block" role="img" aria-label={study.diagramTitle}>
        <defs>
          <marker id="arrow-head-gw" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>
        {nodes.map((n, idx) => {
          const active = n.stepIdx === activeStepIndex;
          const stroke = n.warn ? "#D97706" : active ? "var(--accent)" : "var(--svg-node-stroke)";
          const fill = n.warn
            ? "rgba(245, 158, 11, 0.14)"
            : active
              ? "var(--accent-soft)"
              : "var(--svg-node-bg)";
          const badgeFill = n.warn ? "#D97706" : active ? "var(--accent)" : "var(--bg-elevated)";
          const badgeText = n.warn || active ? "#FFFFFF" : "var(--svg-sub)";
          const live = !isBudget || idx === 0;

          return (
            <g key={n.label}>
              <g className="svg-node" opacity={n.dim ? 0.45 : 1} onClick={() => onSelectStep(n.stepIdx)}>
                <rect
                  className="node-bg"
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx="10"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={active || n.warn ? 2.2 : 1.25}
                />
                <rect x={n.x + 10} y={n.y - 10} width="24" height="18" rx="5" fill={badgeFill} />
                <text x={n.x + 22} y={n.y + 2.5} textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={badgeText}>
                  {n.num}
                </text>
                <text x={n.x + n.w / 2} y={n.y + 28} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">
                  {n.label}
                </text>
                <text x={n.x + n.w / 2} y={n.y + 47} textAnchor="middle" fontSize="10" fill={n.warn ? "#D97706" : "var(--svg-sub)"}>
                  {n.sub}
                </text>
              </g>
              {idx < nodes.length - 1 && (
                <line
                  x1={n.x + n.w}
                  y1="86"
                  x2={nodes[idx + 1].x - 4}
                  y2="86"
                  stroke={live ? "var(--accent)" : "var(--svg-edge)"}
                  strokeWidth={live ? 2 : 1.4}
                  className={live ? "flow-edge" : ""}
                  markerEnd="url(#arrow-head-gw)"
                />
              )}
            </g>
          );
        })}

        <path
          d="M 628 74 C 648 74, 648 44, 668 44"
          fill="none"
          stroke={isBurst ? "#F43F5E" : primaryActive ? "var(--accent)" : "var(--svg-edge)"}
          strokeWidth={primaryActive ? 2 : 1.4}
          className={primaryActive ? "flow-edge" : ""}
        />
        <path
          d="M 628 98 C 648 98, 648 128, 668 128"
          fill="none"
          stroke={fallbackActive ? "var(--accent)" : "var(--svg-edge)"}
          strokeWidth={fallbackActive ? 2.2 : 1.4}
          className={fallbackActive ? "flow-edge-fast" : ""}
        />

        <g className="svg-node" opacity={isBudget ? 0.45 : 1} onClick={() => onSelectStep(3)}>
          <rect
            className="node-bg"
            x="672"
            y="16"
            width="128"
            height="54"
            rx="10"
            fill={isBurst ? "rgba(244, 63, 94, 0.12)" : primaryActive ? "var(--accent-soft)" : "var(--svg-node-bg)"}
            stroke={isBurst ? "#F43F5E" : primaryActive ? "var(--accent)" : "var(--svg-node-stroke)"}
            strokeWidth={isBurst || primaryActive ? 2 : 1.25}
          />
          <text x="736" y="39" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--svg-text)">
            Primary: Ollama
          </text>
          <text x="736" y="56" textAnchor="middle" fontSize="10" fill={isBurst ? "#F43F5E" : "var(--svg-sub)"}>
            {isBurst ? "HTTP 503 Error" : "Local Low-Cost"}
          </text>
        </g>

        <g className="svg-node" opacity={isBudget ? 0.45 : 1} onClick={() => onSelectStep(3)}>
          <rect
            className="node-bg"
            x="672"
            y="100"
            width="128"
            height="54"
            rx="10"
            fill={fallbackActive ? "var(--accent-soft)" : "var(--svg-node-bg)"}
            stroke={fallbackActive ? "var(--accent)" : "var(--svg-node-stroke)"}
            strokeWidth={fallbackActive ? 2.2 : 1.25}
          />
          <text x="736" y="123" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--svg-text)">
            Fallback: OpenAI
          </text>
          <text x="736" y="140" textAnchor="middle" fontSize="10" fill={fallbackActive ? "var(--accent)" : "var(--svg-sub)"}>
            {fallbackActive ? "Active Failover" : "Standby Backup"}
          </text>
        </g>

        <path
          d="M 800 44 C 814 44, 814 78, 828 78"
          fill="none"
          stroke={primaryActive ? "var(--accent)" : "var(--svg-edge)"}
          strokeWidth={primaryActive ? 2 : 1.4}
          className={primaryActive ? "flow-edge" : ""}
        />
        <path
          d="M 800 128 C 814 128, 814 94, 828 94"
          fill="none"
          stroke={fallbackActive ? "var(--accent)" : "var(--svg-edge)"}
          strokeWidth={fallbackActive ? 2.2 : 1.4}
          className={fallbackActive ? "flow-edge-fast" : ""}
        />

        <g className="svg-node" onClick={() => onSelectStep(4)}>
          <rect
            className="node-bg"
            x="832"
            y="54"
            width="114"
            height="64"
            rx="10"
            fill={metricsActive ? "var(--accent-soft)" : "var(--svg-node-bg)"}
            stroke={metricsActive ? "var(--accent)" : "var(--svg-node-stroke)"}
            strokeWidth={metricsActive ? 2.2 : 1.25}
          />
          <rect x="842" y="44" width="24" height="18" rx="5" fill={metricsActive ? "var(--accent)" : "var(--bg-elevated)"} />
          <text x="854" y="56.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={metricsActive ? "#FFFFFF" : "var(--svg-sub)"}>
            05
          </text>
          <text x="889" y="82" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">
            Prometheus
          </text>
          <text x="889" y="100" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">
            /metrics
          </text>
        </g>
      </svg>
    );
  }

  if (study.diagramType === "langgraph-hitl") {
    const fastPath = scenarioId === "faq-fastpath";
    const s0 = activeStepIndex === 0;
    const s1 = activeStepIndex === 1;
    const s2 = activeStepIndex === 2;
    const s3 = activeStepIndex === 3;
    const s4 = activeStepIndex === 4;

    return (
      <svg viewBox="0 0 960 168" className="w-full h-auto block" role="img" aria-label={study.diagramTitle}>
        <defs>
          <marker id="arrow-head-lg" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>

        <g className="svg-node" onClick={() => onSelectStep(0)}>
          <rect className="node-bg" x="16" y="52" width="144" height="64" rx="10" fill={s0 ? "var(--accent-soft)" : "var(--svg-node-bg)"} stroke={s0 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s0 ? 2.2 : 1.25} />
          <rect x="26" y="42" width="24" height="18" rx="5" fill={s0 ? "var(--accent)" : "var(--bg-elevated)"} />
          <text x="38" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s0 ? "#FFFFFF" : "var(--svg-sub)"}>01</text>
          <text x="88" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">triage Gate</text>
          <text x="88" y="99" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">{fastPath ? "Fast-Path: false" : "P1: investigate"}</text>
        </g>

        {fastPath && (
          <path d="M 88 116 C 88 152, 868 152, 868 116" fill="none" stroke="var(--accent)" strokeWidth="2" className="flow-edge" markerEnd="url(#arrow-head-lg)" />
        )}

        <line x1="160" y1="84" x2="198" y2="84" stroke={fastPath ? "var(--svg-edge)" : "var(--accent)"} strokeWidth={fastPath ? 1.4 : 1.8} className={fastPath ? "" : "flow-edge"} markerEnd="url(#arrow-head-lg)" />

        <g className="svg-node" opacity={fastPath ? 0.4 : 1} onClick={() => onSelectStep(1)}>
          <rect className="node-bg" x="202" y="52" width="150" height="64" rx="10" fill={s1 ? "var(--accent-soft)" : "var(--svg-node-bg)"} stroke={s1 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s1 ? 2.2 : 1.25} />
          <rect x="212" y="42" width="24" height="18" rx="5" fill={s1 ? "var(--accent)" : "var(--bg-elevated)"} />
          <text x="224" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s1 ? "#FFFFFF" : "var(--svg-sub)"}>02</text>
          <text x="277" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">investigate</text>
          <text x="277" y="99" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">Bounded ReAct</text>
        </g>

        <line x1="352" y1="84" x2="390" y2="84" stroke={fastPath ? "var(--svg-edge)" : "var(--accent)"} strokeWidth={fastPath ? 1.4 : 1.8} className={fastPath ? "" : "flow-edge"} markerEnd="url(#arrow-head-lg)" />

        <g className="svg-node" opacity={fastPath ? 0.4 : 1} onClick={() => onSelectStep(2)}>
          <rect className="node-bg" x="394" y="52" width="150" height="64" rx="10" fill={s2 ? "var(--accent-soft)" : "var(--svg-node-bg)"} stroke={s2 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s2 ? 2.2 : 1.25} />
          <rect x="404" y="42" width="24" height="18" rx="5" fill={s2 ? "var(--accent)" : "var(--bg-elevated)"} />
          <text x="416" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s2 ? "#FFFFFF" : "var(--svg-sub)"}>03</text>
          <text x="469" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">Read Tools</text>
          <text x="469" y="99" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">Logs &amp; Metrics</text>
        </g>

        <line x1="544" y1="84" x2="582" y2="84" stroke={fastPath ? "var(--svg-edge)" : "var(--accent)"} strokeWidth={fastPath ? 1.4 : 1.8} className={fastPath ? "" : "flow-edge"} markerEnd="url(#arrow-head-lg)" />

        <g className="svg-node" opacity={fastPath ? 0.4 : 1} onClick={() => onSelectStep(3)}>
          <rect className="node-bg" x="586" y="52" width="160" height="64" rx="10" fill={s3 ? "rgba(245, 158, 11, 0.14)" : "var(--svg-node-bg)"} stroke={s3 ? "#D97706" : "var(--svg-node-stroke)"} strokeWidth={s3 ? 2.2 : 1.25} />
          <rect x="596" y="42" width="24" height="18" rx="5" fill={s3 ? "#D97706" : "var(--bg-elevated)"} />
          <text x="608" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s3 ? "#FFFFFF" : "var(--svg-sub)"}>04</text>
          <text x="666" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">interrupt() HITL</text>
          <text x="666" y="99" textAnchor="middle" fontSize="10" fill="#D97706">restart_service</text>
        </g>

        <line x1="746" y1="84" x2="784" y2="84" stroke="var(--svg-edge)" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arrow-head-lg)" />

        <g className="svg-node" onClick={() => onSelectStep(4)}>
          <rect className="node-bg" x="788" y="52" width="156" height="64" rx="10" fill={s4 ? "var(--accent-soft)" : "var(--svg-node-bg)"} stroke={s4 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s4 ? 2.2 : 1.25} />
          <rect x="798" y="42" width="24" height="18" rx="5" fill={s4 ? "var(--accent)" : "var(--bg-elevated)"} />
          <text x="810" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s4 ? "#FFFFFF" : "var(--svg-sub)"}>05</text>
          <text x="866" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">summarize</text>
          <text x="866" y="99" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">Command(resume)</text>
        </g>
      </svg>
    );
  }

  const s0 = activeStepIndex === 0;
  const s1 = activeStepIndex === 1;
  const s2 = activeStepIndex === 2;
  const s3 = activeStepIndex === 3;
  const s4 = activeStepIndex === 4;

  return (
    <svg viewBox="0 0 960 168" className="w-full h-auto block" role="img" aria-label={study.diagramTitle}>
      <defs>
        <marker id="arrow-head-dag" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--accent)" />
        </marker>
      </defs>

      <g className="svg-node" onClick={() => onSelectStep(0)}>
        <rect className="node-bg" x="16" y="52" width="146" height="66" rx="10" fill={s0 ? "var(--accent-soft)" : "var(--svg-node-bg)"} stroke={s0 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s0 ? 2.2 : 1.25} />
        <rect x="26" y="42" width="24" height="18" rx="5" fill={s0 ? "var(--accent)" : "var(--bg-elevated)"} />
        <text x="38" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s0 ? "#FFFFFF" : "var(--svg-sub)"}>01</text>
        <text x="89" y="81" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">WorkflowDAG</text>
        <text x="89" y="100" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">Kahn's Validation</text>
      </g>

      <path d="M 162 74 C 186 74, 186 44, 210 44" fill="none" stroke="var(--accent)" strokeWidth="1.8" className="flow-edge" markerEnd="url(#arrow-head-dag)" />
      <path d="M 162 96 C 186 96, 186 126, 210 126" fill="none" stroke="var(--accent)" strokeWidth="1.8" className="flow-edge" markerEnd="url(#arrow-head-dag)" />

      <g className="svg-node" onClick={() => onSelectStep(1)}>
        <rect x="206" y="10" width="184" height="148" rx="12" fill={s1 ? "var(--accent-soft)" : "var(--bg-subtle)"} stroke={s1 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s1 ? 1.8 : 1} strokeDasharray="4 3" />
        <text x="298" y="25" textAnchor="middle" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s1 ? "var(--accent)" : "var(--svg-sub)"}>WAVE 1 PARALLEL FAN-OUT</text>
        <rect className="node-bg" x="218" y="34" width="160" height="48" rx="8" fill="var(--svg-node-bg)" stroke={s1 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s1 ? 2 : 1.2} />
        <text x="298" y="55" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--svg-text)">Runbook Agent</text>
        <text x="298" y="71" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">Correlate SOPs</text>
        <rect className="node-bg" x="218" y="96" width="160" height="48" rx="8" fill="var(--svg-node-bg)" stroke={s1 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s1 ? 2 : 1.2} />
        <text x="298" y="117" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--svg-text)">SLO Calculator</text>
        <text x="298" y="133" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">p99 &amp; Burn Rate</text>
      </g>

      <path d="M 390 58 C 408 58, 408 78, 424 78" fill="none" stroke="var(--accent)" strokeWidth="1.8" className="flow-edge" markerEnd="url(#arrow-head-dag)" />
      <path d="M 390 120 C 408 120, 408 92, 424 92" fill="none" stroke="var(--accent)" strokeWidth="1.8" className="flow-edge" markerEnd="url(#arrow-head-dag)" />

      <g className="svg-node" onClick={() => onSelectStep(2)}>
        <rect className="node-bg" x="428" y="52" width="150" height="66" rx="10" fill={s2 ? "var(--accent-soft)" : "var(--svg-node-bg)"} stroke={s2 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s2 ? 2.2 : 1.25} />
        <rect x="438" y="42" width="24" height="18" rx="5" fill={s2 ? "var(--accent)" : "var(--bg-elevated)"} />
        <text x="450" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s2 ? "#FFFFFF" : "var(--svg-sub)"}>03</text>
        <text x="503" y="81" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">SQLite WAL</text>
        <text x="503" y="100" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">Durable Checkpoint</text>
      </g>

      <line x1="578" y1="85" x2="606" y2="85" stroke="var(--accent)" strokeWidth="1.8" className="flow-edge" markerEnd="url(#arrow-head-dag)" />

      <g className="svg-node" onClick={() => onSelectStep(3)}>
        <rect className="node-bg" x="610" y="52" width="150" height="66" rx="10" fill={s3 ? "rgba(245, 158, 11, 0.14)" : "var(--svg-node-bg)"} stroke={s3 ? "#D97706" : "var(--svg-node-stroke)"} strokeWidth={s3 ? 2.2 : 1.25} />
        <rect x="620" y="42" width="24" height="18" rx="5" fill={s3 ? "#D97706" : "var(--bg-elevated)"} />
        <text x="632" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s3 ? "#FFFFFF" : "var(--svg-sub)"}>04</text>
        <text x="685" y="81" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">HITL Gate</text>
        <text x="685" y="100" textAnchor="middle" fontSize="10" fill="#D97706">Human Approval</text>
      </g>

      <line x1="760" y1="85" x2="788" y2="85" stroke="var(--svg-edge)" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arrow-head-dag)" />

      <g className="svg-node" onClick={() => onSelectStep(4)}>
        <rect className="node-bg" x="792" y="52" width="152" height="66" rx="10" fill={s4 ? "var(--accent-soft)" : "var(--svg-node-bg)"} stroke={s4 ? "var(--accent)" : "var(--svg-node-stroke)"} strokeWidth={s4 ? 2.2 : 1.25} />
        <rect x="802" y="42" width="24" height="18" rx="5" fill={s4 ? "var(--accent)" : "var(--bg-elevated)"} />
        <text x="814" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s4 ? "#FFFFFF" : "var(--svg-sub)"}>05</text>
        <text x="868" y="81" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--svg-text)">Wave 2 Resume</text>
        <text x="868" y="100" textAnchor="middle" fontSize="10" fill="var(--svg-sub)">Ticket Escalation</text>
      </g>
    </svg>
  );
}
