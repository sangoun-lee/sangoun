import React, { useState } from 'react';
import { Shield, AlertTriangle, CheckCircle2, Lock, Layers, FileText } from 'lucide-react';

const STRIDE_MATRIX = [
  {
    id: 'spoofing',
    category: 'Spoofing',
    severity: 'High',
    scenario: 'Forged user context or rogue MCP server impersonating an internal tool.',
    mapping: 'OWASP LLM07 · ATLAS',
    control: 'Enforce mTLS and OAuth 2.0 per user/service/tool; pin allowed MCP server signatures in the registry.',
  },
  {
    id: 'tampering',
    category: 'Tampering',
    severity: 'Critical',
    scenario: 'Indirect prompt injection embedded in a Confluence page or Jira comment poisoning agent context.',
    mapping: 'OWASP LLM01 · AML.T0051',
    control: 'AI Gateway I/O filtering, strict separation of system instructions vs. untrusted tool outputs, context provenance tagging.',
  },
  {
    id: 'repudiation',
    category: 'Repudiation',
    severity: 'Medium',
    scenario: 'Agent modifies a ticket or posts an external message with no verifiable audit trail.',
    mapping: 'OWASP LLM06 · NIST AI RMF',
    control: 'Immutable audit log capturing user ID, prompt hash, model version, tool invocation args, and approval timestamp.',
  },
  {
    id: 'info-disclosure',
    category: 'Info Disclosure',
    severity: 'High',
    scenario: 'Exfiltration of restricted HR/finance docs via outbound Slack messages or crafted API calls.',
    mapping: 'OWASP LLM02 · LLM06',
    control: 'Least-privilege read scopes, egress allowlist, DLP/PII output scanning before tool execution.',
  },
  {
    id: 'dos',
    category: 'DoS',
    severity: 'Medium',
    scenario: 'Recursive agent loop calling paid search/ticket APIs indefinitely, exhausting token or API budgets.',
    mapping: 'OWASP LLM10',
    control: 'Hard step cap per run, per-user token/cost rate limits, circuit breakers on repeated tool failures.',
  },
  {
    id: 'eop',
    category: 'Elevation of Privilege',
    severity: 'Critical',
    scenario: 'Agent autonomously closes P1 tickets or grants repo access without authorization.',
    mapping: 'OWASP LLM06 · ATLAS',
    control: 'Separate read-only vs. write tools; enforce Human-in-the-Loop (HITL) approval gate for all state-changing actions.',
  },
];

const SEVERITY_STYLES = {
  Critical: 'border-red-200 bg-red-50 text-red-800',
  High: 'border-amber-200 bg-amber-50 text-amber-800',
  Medium: 'border-zinc-200 bg-zinc-100 text-zinc-700',
};

export default function AgenticThreatModelDemo() {
  const [filter, setFilter] = useState('All');

  const filtered =
    filter === 'All' ? STRIDE_MATRIX : STRIDE_MATRIX.filter((item) => item.severity === filter);

  return (
    <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="border-b border-zinc-200 pb-4">
        <div
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <Shield className="h-3 w-3" />
          Reference Case Study · STRIDE + MCP Framework
        </div>
        <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-zinc-950 sm:text-xl">
          Pre-Production Security Review: Enterprise Research &amp; Ticketing Agent
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
          Public-source security review methodology for agentic AI workflows, mapping STRIDE
          threat modeling to OWASP LLM/MCP guidance, MITRE ATLAS, NIST AI RMF, and ISO/IEC
          42001. Focuses on concrete deployment
          controls tied to real tool boundaries rather than generic risk scores.
        </p>
      </div>

      {/* Scope & Trust Boundaries */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4">
          <div
            className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <Layers className="h-3.5 w-3.5" />
            Core Scoping Questions (MCP Standard)
          </div>
          <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-700">
            <li>• What can the agent execute autonomously vs. with human approval?</li>
            <li>• Which tools, APIs, and data stores are reachable via its MCP registry?</li>
            <li>• Where is the hard privilege boundary if the model is compromised?</li>
          </ul>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4">
          <div
            className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <Lock className="h-3.5 w-3.5" />
            Data Flow &amp; Trust Boundaries
          </div>
          <pre
            className="overflow-x-auto text-[11px] leading-relaxed text-zinc-800"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >{`[User]
  │  (TB1: Identity & Session)
[Orchestrator / Agent Harness]
  │  (TB2: AI Gateway I/O Mediation)
[LLM Provider] ↔ [MCP Tool Registry]
                   │  (TB3: Scoped AuthZ & HITL)
            [Jira · Confluence · Slack]`}</pre>
        </div>
      </div>

      {/* STRIDE Matrix */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-zinc-900">
            STRIDE Threat Model &amp; Control Matrix
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {['All', 'Critical', 'High', 'Medium'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setFilter(lvl)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                  filter === lvl
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-zinc-200">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50">
                <th
                  className="whitespace-nowrap px-3 py-2.5 font-semibold text-zinc-900"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  STRIDE
                </th>
                <th
                  className="whitespace-nowrap px-3 py-2.5 font-semibold text-zinc-900"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Risk
                </th>
                <th
                  className="px-3 py-2.5 font-semibold text-zinc-900"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Threat Scenario
                </th>
                <th
                  className="whitespace-nowrap px-3 py-2.5 font-semibold text-zinc-900"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Mapping
                </th>
                <th
                  className="px-3 py-2.5 font-semibold text-zinc-900"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Control &amp; Gate
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b border-zinc-100 last:border-b-0">
                  <td className="whitespace-nowrap px-3 py-2.5 align-top font-medium text-zinc-900">
                    {row.category}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 align-top">
                    <span
                      className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-medium ${SEVERITY_STYLES[row.severity]}`}
                    >
                      {row.severity}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 align-top text-zinc-700">{row.scenario}</td>
                  <td
                    className="whitespace-nowrap px-3 py-2.5 align-top text-[11px] text-zinc-500"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {row.mapping}
                  </td>
                  <td className="px-3 py-2.5 align-top text-zinc-800">{row.control}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADR Decision Outcome */}
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
        <div
          className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-900"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <FileText className="h-3.5 w-3.5" />
          ADR Outcome · Conditional Approval
        </div>
        <div className="grid grid-cols-1 gap-3 text-xs text-emerald-950 sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
            <div>
              <span className="font-semibold">Approved for Phase 1:</span> Read-only retrieval
              across scoped Confluence spaces and draft-only Jira ticket generation.
            </div>
          </div>
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <div>
              <span className="font-semibold">Blocked pending remediation:</span> Autonomous ticket
              closure and cross-workspace Slack posting require mandatory HITL confirmation and
              verified loop-breaker load tests.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
