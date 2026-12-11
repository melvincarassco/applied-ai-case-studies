export function RationaleVisual({ id }: { id: string }) {
  if (id === "hybrid-rrf") {
    return (
      <svg viewBox="0 0 260 54" className="w-full h-auto mt-3">
        <text x="0" y="13" fontSize="9.5" fill="var(--svg-sub)" fontFamily="JetBrains Mono, monospace">
          Dense-Only (ICD-10)
        </text>
        <rect x="0" y="18" width="256" height="8" rx="4" fill="var(--bg-elevated)" />
        <rect x="0" y="18" width="96" height="8" rx="4" fill="#94A3B8" />
        <text x="0" y="40" fontSize="9.5" fill="var(--accent)" fontWeight="600" fontFamily="JetBrains Mono, monospace">
          Hybrid Dense + BM25 RRF
        </text>
        <rect x="0" y="45" width="256" height="8" rx="4" fill="var(--bg-elevated)" />
        <rect x="0" y="45" width="242" height="8" rx="4" fill="var(--accent)" />
      </svg>
    );
  }

  if (id === "pre-filter") {
    return (
      <svg viewBox="0 0 260 44" className="w-full h-auto mt-3">
        <rect x="2" y="8" width="70" height="28" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.2" />
        <text x="37" y="25" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--accent)">ACL Gate</text>
        <line x1="72" y1="22" x2="94" y2="22" stroke="var(--accent)" strokeWidth="1.5" />
        <rect x="96" y="8" width="76" height="28" rx="6" fill="var(--svg-node-bg)" stroke="var(--svg-node-stroke)" strokeWidth="1.2" />
        <text x="134" y="25" textAnchor="middle" fontSize="9.5" fill="var(--svg-text)">Top-K Search</text>
        <line x1="172" y1="22" x2="194" y2="22" stroke="var(--accent)" strokeWidth="1.5" />
        <rect x="196" y="8" width="62" height="28" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.2" />
        <text x="227" y="25" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--accent)">0% Leak</text>
      </svg>
    );
  }

  if (id === "jitter-breaker") {
    return (
      <svg viewBox="0 0 260 46" className="w-full h-auto mt-3">
        <path d="M 4 38 L 28 10 L 42 38 L 68 8 L 84 38 L 108 12 L 122 38" fill="none" stroke="#F43F5E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="64" y="45" textAnchor="middle" fontSize="8.5" fill="#F43F5E" fontFamily="JetBrains Mono, monospace">Retry Storm</text>
        <line x1="132" y1="8" x2="132" y2="42" stroke="var(--border-strong)" strokeDasharray="3 3" />
        <path d="M 142 36 Q 168 24 196 26 T 254 22" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
        <text x="198" y="45" textAnchor="middle" fontSize="8.5" fill="var(--accent)" fontFamily="JetBrains Mono, monospace">Jitter + Failover</text>
      </svg>
    );
  }

  if (id === "half-open") {
    return (
      <svg viewBox="0 0 260 44" className="w-full h-auto mt-3">
        <rect x="2" y="10" width="76" height="24" rx="6" fill="var(--svg-node-bg)" stroke="var(--svg-node-stroke)" />
        <text x="40" y="25" textAnchor="middle" fontSize="9" fill="var(--svg-text)">HALF_OPEN</text>
        <line x1="78" y1="22" x2="162" y2="22" stroke="var(--accent)" strokeWidth="1.8" strokeDasharray="4 3" />
        <circle cx="120" cy="22" r="4.5" fill="var(--accent)" />
        <text x="120" y="12" textAnchor="middle" fontSize="8.5" fill="var(--accent)" fontFamily="JetBrains Mono, monospace">1 Canary</text>
        <rect x="164" y="10" width="92" height="24" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" />
        <text x="210" y="25" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--accent)">Verify Primary</text>
      </svg>
    );
  }

  if (id === "dag-bounds") {
    return (
      <svg viewBox="0 0 260 46" className="w-full h-auto mt-3">
        <rect x="2" y="13" width="54" height="20" rx="5" fill="var(--svg-node-bg)" stroke="var(--svg-node-stroke)" />
        <text x="29" y="26" textAnchor="middle" fontSize="8.5" fill="var(--svg-text)">DAG In</text>
        <path d="M 56 23 L 78 12 M 56 23 L 78 34" stroke="var(--accent)" strokeWidth="1.4" />
        <rect x="80" y="4" width="66" height="16" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" />
        <text x="113" y="15" textAnchor="middle" fontSize="8" fill="var(--accent)">Runbook</text>
        <rect x="80" y="26" width="66" height="16" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" />
        <text x="113" y="37" textAnchor="middle" fontSize="8" fill="var(--accent)">SLO Calc</text>
        <path d="M 146 12 L 168 23 M 146 34 L 168 23" stroke="var(--accent)" strokeWidth="1.4" />
        <rect x="170" y="13" width="86" height="20" rx="5" fill="var(--svg-node-bg)" stroke="var(--accent)" />
        <text x="213" y="26" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">Bounded End</text>
      </svg>
    );
  }

  if (id === "triage-gate") {
    return (
      <svg viewBox="0 0 260 46" className="w-full h-auto mt-3">
        <rect x="2" y="13" width="66" height="20" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" />
        <text x="35" y="26" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">Triage Gate</text>
        <path d="M 68 23 L 94 12 M 68 23 L 94 34" stroke="var(--accent)" strokeWidth="1.4" />
        <rect x="96" y="4" width="160" height="16" rx="4" fill="var(--svg-node-bg)" stroke="var(--svg-node-stroke)" />
        <text x="176" y="15" textAnchor="middle" fontSize="8" fill="var(--svg-text)">FAQ -&gt; summarize (0 tools)</text>
        <rect x="96" y="26" width="160" height="16" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" />
        <text x="176" y="37" textAnchor="middle" fontSize="8" fill="var(--accent)">P1 -&gt; investigate + HITL</text>
      </svg>
    );
  }

  if (id === "tool-split") {
    return (
      <svg viewBox="0 0 260 44" className="w-full h-auto mt-3">
        <rect x="2" y="10" width="96" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" />
        <text x="50" y="25" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">Read Telemetry</text>
        <line x1="98" y1="22" x2="132" y2="22" stroke="var(--svg-edge)" strokeWidth="1.4" />
        <rect x="134" y="10" width="122" height="24" rx="5" fill="rgba(245, 158, 11, 0.14)" stroke="#D97706" />
        <text x="195" y="25" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#D97706">HITL: restart_service</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 260 44" className="w-full h-auto mt-3">
      <rect x="2" y="10" width="56" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="30" y="25" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">Wave 1</text>
      <line x1="58" y1="22" x2="78" y2="22" stroke="var(--svg-edge)" strokeWidth="1.4" />
      <rect x="80" y="10" width="84" height="24" rx="5" fill="rgba(245, 158, 11, 0.14)" stroke="#D97706" />
      <text x="122" y="25" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#D97706">SQLite WAL</text>
      <line x1="164" y1="22" x2="184" y2="22" stroke="var(--svg-edge)" strokeWidth="1.4" strokeDasharray="3 2" />
      <rect x="186" y="10" width="70" height="24" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x="221" y="25" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--accent)">Wave 2</text>
    </svg>
  );
}
