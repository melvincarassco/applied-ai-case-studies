import type { CaseStudy } from "../data/caseStudies";

interface Props {
  study: CaseStudy;
  activeStepIndex: number;
  onSelectStep: (idx: number) => void;
}

export function ArchitectureSvg({ study, activeStepIndex, onSelectStep }: Props) {
  if (study.diagramType === "linear-6") {
    const nodes = [
      { label: "User Query", sub: "SHA-256 Dedup", stepIdx: 0 },
      { label: "Tenant & ACL", sub: "Pre-Filter", stepIdx: 1 },
      { label: "Qdrant Hybrid", sub: "Dense + BM25 RRF", stepIdx: 2 },
      { label: "Cross-Encoder", sub: "Reranker", stepIdx: 3 },
      { label: "Confidence Gate", sub: "Abstention Check", stepIdx: 4 },
      { label: "Ollama LLM", sub: "Verified Citations", stepIdx: 4 },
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
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#94A3B8" />
          </marker>
        </defs>
        {nodes.map((node, i) => {
          const x = startX + i * (boxW + gap);
          const isHighlighted = node.stepIdx === activeStepIndex;
          const stroke = isHighlighted ? "#059669" : "#CBD5E1";
          const fill = isHighlighted ? "#ECFDF5" : "#FFFFFF";
          const sw = isHighlighted ? 2.2 : 1.25;
          const badgeFill = isHighlighted ? "#059669" : "#E2E8F0";
          const badgeText = isHighlighted ? "#FFFFFF" : "#475569";

          return (
            <g key={node.label}>
              {i < nodes.length - 1 && (
                <line
                  x1={x + boxW}
                  y1={y + boxH / 2}
                  x2={x + boxW + gap - 4}
                  y2={y + boxH / 2}
                  stroke="#94A3B8"
                  strokeWidth="1.6"
                  markerEnd="url(#arrow-head)"
                />
              )}
              <g className="svg-node" onClick={() => onSelectStep(node.stepIdx)}>
                <rect className="node-bg" x={x} y={y} width={boxW} height={boxH} rx="10" fill={fill} stroke={stroke} strokeWidth={sw} />
                <rect x={x + 10} y={y - 10} width="24" height="18" rx="5" fill={badgeFill} />
                <text x={x + 22} y={y + 2.5} textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={badgeText}>
                  0{i + 1}
                </text>
                <text x={x + boxW / 2} y={y + 30} textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">
                  {node.label}
                </text>
                <text x={x + boxW / 2} y={y + 49} textAnchor="middle" fontSize="10.5" fill="#475569">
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
    const nodes = [
      { x: 16, y: 54, w: 130, h: 64, label: "Client SDK", sub: "/v1/chat/completions", stepIdx: 0, num: "01" },
      { x: 172, y: 54, w: 132, h: 64, label: "Budget Guard", sub: "RPM & USD Caps", stepIdx: 1, num: "02" },
      { x: 330, y: 54, w: 130, h: 64, label: "SHA-256 Cache", sub: "TTL Lookup", stepIdx: 2, num: "03" },
      { x: 486, y: 54, w: 142, h: 64, label: "Circuit Breaker", sub: "CLOSED/HALF/OPEN", stepIdx: 3, num: "04" },
    ];
    const primaryActive = activeStepIndex === 3;
    const metricsActive = activeStepIndex === 4;

    return (
      <svg viewBox="0 0 960 168" className="w-full h-auto block" role="img" aria-label={study.diagramTitle}>
        <defs>
          <marker id="arrow-head-gw" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#94A3B8" />
          </marker>
        </defs>
        {nodes.map((n, idx) => {
          const active = n.stepIdx === activeStepIndex;
          return (
            <g key={n.label}>
              <g className="svg-node" onClick={() => onSelectStep(n.stepIdx)}>
                <rect
                  className="node-bg"
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx="10"
                  fill={active ? "#ECFDF5" : "#FFFFFF"}
                  stroke={active ? "#059669" : "#CBD5E1"}
                  strokeWidth={active ? 2.2 : 1.25}
                />
                <rect x={n.x + 10} y={n.y - 10} width="24" height="18" rx="5" fill={active ? "#059669" : "#E2E8F0"} />
                <text x={n.x + 22} y={n.y + 2.5} textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={active ? "#FFFFFF" : "#475569"}>
                  {n.num}
                </text>
                <text x={n.x + n.w / 2} y={n.y + 28} textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">
                  {n.label}
                </text>
                <text x={n.x + n.w / 2} y={n.y + 47} textAnchor="middle" fontSize="10" fill="#475569">
                  {n.sub}
                </text>
              </g>
              {idx < nodes.length - 1 && (
                <line x1={n.x + n.w} y1="86" x2={nodes[idx + 1].x - 4} y2="86" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-gw)" />
              )}
            </g>
          );
        })}

        <path d="M 628 74 C 648 74, 648 44, 668 44" fill="none" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-gw)" />
        <path d="M 628 98 C 648 98, 648 128, 668 128" fill="none" stroke="#059669" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arrow-head-gw)" />

        <g className="svg-node" onClick={() => onSelectStep(3)}>
          <rect className="node-bg" x="672" y="16" width="128" height="54" rx="10" fill={primaryActive ? "#ECFDF5" : "#FFFFFF"} stroke={primaryActive ? "#059669" : "#CBD5E1"} strokeWidth={primaryActive ? 2.2 : 1.25} />
          <text x="736" y="39" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F172A">Primary: Ollama</text>
          <text x="736" y="56" textAnchor="middle" fontSize="10" fill="#475569">Local Low-Cost</text>
        </g>

        <g className="svg-node" onClick={() => onSelectStep(3)}>
          <rect className="node-bg" x="672" y="100" width="128" height="54" rx="10" fill={primaryActive ? "#ECFDF5" : "#FFFFFF"} stroke={primaryActive ? "#059669" : "#CBD5E1"} strokeWidth={primaryActive ? 2.2 : 1.25} />
          <text x="736" y="123" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F172A">Fallback: OpenAI</text>
          <text x="736" y="140" textAnchor="middle" fontSize="10" fill="#059669">429/503 Failover</text>
        </g>

        <path d="M 800 44 C 814 44, 814 78, 828 78" fill="none" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-gw)" />
        <path d="M 800 128 C 814 128, 814 94, 828 94" fill="none" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-gw)" />

        <g className="svg-node" onClick={() => onSelectStep(4)}>
          <rect className="node-bg" x="832" y="54" width="114" height="64" rx="10" fill={metricsActive ? "#ECFDF5" : "#FFFFFF"} stroke={metricsActive ? "#059669" : "#CBD5E1"} strokeWidth={metricsActive ? 2.2 : 1.25} />
          <rect x="842" y="44" width="24" height="18" rx="5" fill={metricsActive ? "#059669" : "#E2E8F0"} />
          <text x="854" y="56.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={metricsActive ? "#FFFFFF" : "#475569"}>05</text>
          <text x="889" y="82" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">Prometheus</text>
          <text x="889" y="100" textAnchor="middle" fontSize="10" fill="#475569">/metrics</text>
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
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#94A3B8" />
        </marker>
      </defs>

      <g className="svg-node" onClick={() => onSelectStep(0)}>
        <rect className="node-bg" x="16" y="52" width="146" height="66" rx="10" fill={s0 ? "#ECFDF5" : "#FFFFFF"} stroke={s0 ? "#059669" : "#CBD5E1"} strokeWidth={s0 ? 2.2 : 1.25} />
        <rect x="26" y="42" width="24" height="18" rx="5" fill={s0 ? "#059669" : "#E2E8F0"} />
        <text x="38" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s0 ? "#FFFFFF" : "#475569"}>01</text>
        <text x="89" y="81" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">WorkflowDAG</text>
        <text x="89" y="100" textAnchor="middle" fontSize="10" fill="#475569">Kahn's Validation</text>
      </g>

      <path d="M 162 74 C 186 74, 186 44, 210 44" fill="none" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-dag)" />
      <path d="M 162 96 C 186 96, 186 126, 210 126" fill="none" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-dag)" />

      <g className="svg-node" onClick={() => onSelectStep(1)}>
        <rect x="206" y="10" width="184" height="148" rx="12" fill={s1 ? "#F0FDF4" : "#F8FAFC"} stroke={s1 ? "#059669" : "#CBD5E1"} strokeWidth={s1 ? 1.8 : 1} strokeDasharray="4 3" />
        <text x="298" y="25" textAnchor="middle" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s1 ? "#059669" : "#64748B"}>WAVE 1 PARALLEL FAN-OUT</text>
        <rect className="node-bg" x="218" y="34" width="160" height="48" rx="8" fill="#FFFFFF" stroke={s1 ? "#059669" : "#CBD5E1"} strokeWidth={s1 ? 2 : 1.2} />
        <text x="298" y="55" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F172A">Runbook Agent</text>
        <text x="298" y="71" textAnchor="middle" fontSize="10" fill="#475569">Correlate SOPs</text>
        <rect className="node-bg" x="218" y="96" width="160" height="48" rx="8" fill="#FFFFFF" stroke={s1 ? "#059669" : "#CBD5E1"} strokeWidth={s1 ? 2 : 1.2} />
        <text x="298" y="117" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F172A">SLO Calculator</text>
        <text x="298" y="133" textAnchor="middle" fontSize="10" fill="#475569">p99 &amp; Burn Rate</text>
      </g>

      <path d="M 390 58 C 408 58, 408 78, 424 78" fill="none" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-dag)" />
      <path d="M 390 120 C 408 120, 408 92, 424 92" fill="none" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-dag)" />

      <g className="svg-node" onClick={() => onSelectStep(2)}>
        <rect className="node-bg" x="428" y="52" width="150" height="66" rx="10" fill={s2 ? "#ECFDF5" : "#FFFFFF"} stroke={s2 ? "#059669" : "#CBD5E1"} strokeWidth={s2 ? 2.2 : 1.25} />
        <rect x="438" y="42" width="24" height="18" rx="5" fill={s2 ? "#059669" : "#E2E8F0"} />
        <text x="450" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s2 ? "#FFFFFF" : "#475569"}>03</text>
        <text x="503" y="81" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">SQLite WAL</text>
        <text x="503" y="100" textAnchor="middle" fontSize="10" fill="#475569">Durable Checkpoint</text>
      </g>

      <line x1="578" y1="85" x2="606" y2="85" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-dag)" />

      <g className="svg-node" onClick={() => onSelectStep(3)}>
        <rect className="node-bg" x="610" y="52" width="150" height="66" rx="10" fill={s3 ? "#FFFBEB" : "#FFFFFF"} stroke={s3 ? "#D97706" : "#CBD5E1"} strokeWidth={s3 ? 2.2 : 1.25} />
        <rect x="620" y="42" width="24" height="18" rx="5" fill={s3 ? "#D97706" : "#E2E8F0"} />
        <text x="632" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s3 ? "#FFFFFF" : "#475569"}>04</text>
        <text x="685" y="81" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">HITL Gate</text>
        <text x="685" y="100" textAnchor="middle" fontSize="10" fill="#B45309">Human Approval</text>
      </g>

      <line x1="760" y1="85" x2="788" y2="85" stroke="#94A3B8" strokeWidth="1.6" markerEnd="url(#arrow-head-dag)" />

      <g className="svg-node" onClick={() => onSelectStep(4)}>
        <rect className="node-bg" x="792" y="52" width="152" height="66" rx="10" fill={s4 ? "#ECFDF5" : "#FFFFFF"} stroke={s4 ? "#059669" : "#CBD5E1"} strokeWidth={s4 ? 2.2 : 1.25} />
        <rect x="802" y="42" width="24" height="18" rx="5" fill={s4 ? "#059669" : "#E2E8F0"} />
        <text x="814" y="54.5" textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={s4 ? "#FFFFFF" : "#475569"}>05</text>
        <text x="868" y="81" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0F172A">Wave 2 Resume</text>
        <text x="868" y="100" textAnchor="middle" fontSize="10" fill="#475569">Ticket Escalation</text>
      </g>
    </svg>
  );
}
