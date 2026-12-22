import React, { useMemo, useState } from 'react';
import { Download, RotateCcw, Search, ShieldAlert } from 'lucide-react';

const CONTROL_ROWS = [
  {
    id: 'MCP-01',
    domain: 'Identity & Access',
    risk: 'Over-privileged tool credentials',
    severity: 'Critical',
    owasp: 'LLM06 Excessive Agency',
    atlas: 'AML.T0054 LLM Jailbreak',
    control: 'Enforce per-tool scoped OAuth / short-lived service tokens instead of shared admin keys.',
    evidence: 'Token scope policy JSON & TTL audit log',
    owner: 'Platform Security',
  },
  {
    id: 'MCP-02',
    domain: 'Identity & Access',
    risk: 'Unverified MCP server endpoint',
    severity: 'High',
    owasp: 'LLM03 Supply Chain',
    atlas: 'AML.T0010 ML Supply Chain Compromise',
    control: 'Allowlist approved MCP server URLs and pin manifest hashes at gateway registration.',
    evidence: 'Signed server registry & checksum diff',
    owner: 'AppSec / GRC',
  },
  {
    id: 'MCP-03',
    domain: 'Execution Boundaries',
    risk: 'Irreversible external action without review',
    severity: 'Critical',
    owasp: 'LLM06 Excessive Agency',
    atlas: 'AML.T0048 External Harms',
    control: 'Require explicit human-in-the-loop approval gates for write, delete, email, or billing tool calls.',
    evidence: 'Approval workflow event & actor timestamp',
    owner: 'Product & Risk',
  },
  {
    id: 'MCP-04',
    domain: 'Execution Boundaries',
    risk: 'Indirect prompt injection via tool output',
    severity: 'High',
    owasp: 'LLM01 Prompt Injection',
    atlas: 'AML.T0051.001 Indirect Prompt Injection',
    control: 'Treat all retrieved tool payloads as untrusted data; isolate system instructions and validate output schema.',
    evidence: 'Parser validation test results & red-team report',
    owner: 'AI Engineering',
  },
  {
    id: 'MCP-05',
    domain: 'Data & Privacy',
    risk: 'Sensitive data exfiltration in tool arguments',
    severity: 'High',
    owasp: 'LLM02 Sensitive Information Disclosure',
    atlas: 'AML.T0024 Exfiltration via ML Inference API',
    control: 'Apply DLP / PII redaction filters before outbound MCP requests leave the trusted boundary.',
    evidence: 'Gateway DLP policy & blocked-event sample',
    owner: 'Data Governance',
  },
  {
    id: 'MCP-06',
    domain: 'Observability & Audit',
    risk: 'Unattributed agentic tool invocation',
    severity: 'Medium',
    owasp: 'LLM09 Misinformation / Weak Oversight',
    atlas: 'AML.T0043 Craft Adversarial Data',
    control: 'Log end-user ID, agent session ID, tool name, sanitized parameters, and response status in immutable audit logs.',
    evidence: 'SIEM ingestion query & retention policy',
    owner: 'SecOps',
  },
  {
    id: 'MCP-07',
    domain: 'Observability & Audit',
    risk: 'Runaway loop or cost/rate abuse',
    severity: 'Medium',
    owasp: 'LLM10 Unbounded Consumption',
    atlas: 'AML.T0029 Denial of ML Service',
    control: 'Set per-session call budgets, strict timeouts, and circuit breakers on repeated tool failures.',
    evidence: 'Gateway rate-limit config & alert threshold test',
    owner: 'SRE / Platform',
  },
];

const SEVERITIES = ['All', 'Critical', 'High', 'Medium'];
const DOMAINS = [
  'All',
  'Identity & Access',
  'Execution Boundaries',
  'Data & Privacy',
  'Observability & Audit',
];

const SEVERITY_STYLE = {
  Critical: 'border-red-200 bg-red-50 text-red-700',
  High: 'border-amber-200 bg-amber-50 text-amber-800',
  Medium: 'border-zinc-200 bg-zinc-100 text-zinc-700',
};

export default function McpMatrixDemo() {
  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState('All');
  const [domain, setDomain] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONTROL_ROWS.filter((row) => {
      const matchSev = severity === 'All' || row.severity === severity;
      const matchDom = domain === 'All' || row.domain === domain;
      const matchQ =
        !q ||
        row.id.toLowerCase().includes(q) ||
        row.risk.toLowerCase().includes(q) ||
        row.control.toLowerCase().includes(q) ||
        row.owasp.toLowerCase().includes(q) ||
        row.atlas.toLowerCase().includes(q);
      return matchSev && matchDom && matchQ;
    });
  }, [query, severity, domain]);

  const handleReset = () => {
    setQuery('');
    setSeverity('All');
    setDomain('All');
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Domain', 'Severity', 'Risk', 'OWASP LLM', 'MITRE ATLAS', 'Control', 'Evidence', 'Owner'];
    const escape = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = filtered.map((r) =>
      [r.id, r.domain, r.severity, r.risk, r.owasp, r.atlas, r.control, r.evidence, r.owner]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'public-mcp-risk-control-matrix.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            <ShieldAlert className="h-4 w-4" />
            Interactive MVP · Public Standards Reference
          </div>
          <h3 className="mt-1 text-lg font-semibold text-zinc-950">
            Public MCP Risk &amp; Control Matrix
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filtered.length})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, risk, OWASP, ATLAS..."
            className="w-full rounded-md border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs text-zinc-900 outline-none focus:border-zinc-400 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            aria-label="Filter by domain"
            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-700 outline-none focus:border-zinc-400"
          >
            {DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Domains' : d}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-1">
            {SEVERITIES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeverity(s)}
                className={`rounded-md px-2.5 py-1.5 text-[11px] transition ${
                  severity === s
                    ? 'bg-zinc-900 font-medium text-white'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                }`}
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto rounded-lg border border-zinc-200">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            <tr className="border-b border-zinc-200">
              <th className="px-3.5 py-2.5">ID</th>
              <th className="px-3.5 py-2.5">Severity</th>
              <th className="px-3.5 py-2.5">Risk &amp; Mapping</th>
              <th className="px-3.5 py-2.5">Control Objective</th>
              <th className="px-3.5 py-2.5">Evidence / Owner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 bg-white">
            {filtered.map((row) => (
              <tr key={row.id} className="align-top hover:bg-zinc-50/70">
                <td className="px-3.5 py-3 font-medium text-zinc-900" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  <div>{row.id}</div>
                  <div className="mt-1 text-[10px] font-normal text-zinc-500">{row.domain}</div>
                </td>
                <td className="px-3.5 py-3">
                  <span className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-medium ${SEVERITY_STYLE[row.severity]}`}>
                    {row.severity}
                  </span>
                </td>
                <td className="px-3.5 py-3">
                  <div className="font-medium text-zinc-900">{row.risk}</div>
                  <div className="mt-1 text-[11px] text-zinc-500" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    {row.owasp} · {row.atlas}
                  </div>
                </td>
                <td className="px-3.5 py-3 leading-relaxed text-zinc-700">{row.control}</td>
                <td className="px-3.5 py-3">
                  <div className="text-zinc-700">{row.evidence}</div>
                  <div className="mt-1 text-[11px] text-zinc-500">Owner: {row.owner}</div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-zinc-500">
                  No controls match the current filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
