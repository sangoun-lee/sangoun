import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Database,
  Download,
  FileText,
  GitBranch,
  Layers,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Telemetry Ingestion',
    detail: 'Pull cloud posture, IAM, CI/CD, and ticketing signals via APIs or scheduled webhooks.',
    cadence: 'Real-time / Hourly',
  },
  {
    step: '02',
    title: 'Control Mapping',
    detail: 'Normalize raw events into a single control objective mapped across NIST 800-53, ISO 27001, and SOC 2.',
    cadence: 'Schema-driven',
  },
  {
    step: '03',
    title: 'Automated Evaluation',
    detail: 'Run deterministic pass/fail assertions (drift, expiry, coverage gaps) against policy-as-code.',
    cadence: 'Continuous',
  },
  {
    step: '04',
    title: 'Exception Triage & Evidence',
    detail: 'Auto-open Jira/ServiceNow tickets with SLA timers and archive immutable JSON evidence snapshots.',
    cadence: 'Event-triggered',
  },
];

const CONCEPT_NODES = [
  {
    id: '01',
    lane: 'Intake & Tiering',
    title: 'SDLC Registration DB',
    short: 'Product questionnaire intake',
    icon: Database,
    detail: 'Captures product architecture, data sensitivity, external exposure, and AI/agentic tool usage from an SDLC management database.',
    inputs: 'Registration questionnaire responses, asset owner metadata',
    outputs: 'Structured intake JSON payload',
    guardrail: 'Schema validation rejects incomplete or ambiguous submissions before tiering.',
  },
  {
    id: '02',
    lane: 'Intake & Tiering',
    title: 'Required Question Extraction',
    short: 'Filter risk-relevant signals',
    icon: Search,
    detail: 'Extracts only mandatory risk, privacy, and compliance questions based on product archetype (e.g., internal analytics vs. customer-facing LLM agent).',
    inputs: 'Structured intake payload, dynamic question ruleset',
    outputs: 'Normalized risk-signal vector',
    guardrail: 'Deterministic routing rules prevent skipping mandatory high-risk triggers.',
  },
  {
    id: '03',
    lane: 'Intake & Tiering',
    title: 'Risk Tiering Engine',
    short: 'High-risk / Low-risk',
    icon: Layers,
    detail: 'Classifies the initiative into High-Risk or Low-Risk tiers based on data classification, autonomy level, and external blast radius.',
    inputs: 'Risk-signal vector, risk-tiering rubric',
    outputs: 'Assigned Risk Tier + mandatory review path',
    guardrail: 'Borderline cases default to High-Risk and require human risk advisor sign-off.',
  },
  {
    id: '04',
    lane: 'Mapping & Drafting',
    title: 'Unified Control Mapping',
    short: 'Map controls to tier',
    icon: GitBranch,
    detail: 'Maps the assigned risk tier to baseline and elevated controls inside a unified control framework (NIST AI RMF, ISO 42001/27001, SOC 2).',
    inputs: 'Risk Tier, unified control framework catalog',
    outputs: 'Scoped control checklist & evidence expectations',
    guardrail: 'Version-locked control catalog ensures repeatable mapping across reviews.',
  },
  {
    id: '05',
    lane: 'Mapping & Drafting',
    title: 'LLM Decision Memo Writer',
    short: 'RAG + section quality criteria',
    icon: FileText,
    detail: 'Drafts the structured decision memo using section-by-section quality criteria, grounded via RAG on internal policies, standards, and guidelines.',
    inputs: 'Scoped controls, RAG corpus (policies/standards/guidelines), section rubric',
    outputs: 'Draft Decision Memo with inline policy citations',
    guardrail: 'Strictly cites retrieved clauses; ungrounded assertions are flagged for removal.',
  },
  {
    id: '06',
    lane: 'Validation & CCM Handoff',
    title: 'Independent Validator Agent',
    short: 'Cross-agent QA & critique',
    icon: Bot,
    detail: 'A separate critic agent audits the draft memo for tier-control gaps, RAG citation accuracy, and missing human approval gates before release.',
    inputs: 'Draft memo, original intake JSON, RAG source chunks',
    outputs: 'Pass / Revise verdict with specific defect annotations',
    guardrail: 'Blocks auto-approval on high-risk findings, unsupported citations, or omitted controls.',
  },
  {
    id: '07',
    lane: 'Validation & CCM Handoff',
    title: 'Approved Baseline → CCM',
    short: 'Hand off to runtime telemetry',
    icon: ShieldCheck,
    detail: 'Once approved, the decision memo converts into enforceable policy-as-code baselines and feeds directly into continuous runtime monitoring (CCM).',
    inputs: 'Approved Decision Memo, owner sign-off timestamp',
    outputs: 'Active CCM assertions & drift-monitoring rules',
    guardrail: 'Closes the loop between design-time assurance and runtime evidence.',
  },
];

const CCM_CONTROLS = [
  {
    id: 'CCM-01',
    domain: 'Identity & Access',
    objective: 'Privileged MFA & SSO enforcement',
    source: 'IdP / Okta API',
    frameworks: 'NIST IA-2 · ISO A.8.5 · CC6.1',
    cadence: 'Hourly',
    status: 'Passing',
    passRate: '99.4%',
    owner: 'IAM Engineering',
    evidence: 'Signed MFA enrollment & conditional access snapshot',
  },
  {
    id: 'CCM-02',
    domain: 'Cloud Posture',
    objective: 'No public S3 / object storage buckets without waiver',
    source: 'AWS Config / GCP SCC',
    frameworks: 'NIST AC-3 · ISO A.8.12 · CC6.6',
    cadence: 'Real-time',
    status: 'Drift Detected',
    passRate: '94.2%',
    owner: 'Cloud Security',
    evidence: 'Bucket ACL diff JSON + active waiver ticket ID',
  },
  {
    id: 'CCM-03',
    domain: 'Change Management',
    objective: 'Production merges require peer review & CI checks',
    source: 'GitHub Actions / Branch Protection',
    frameworks: 'NIST CM-3 · ISO A.8.32 · CC8.1',
    cadence: 'Per commit',
    status: 'Passing',
    passRate: '100%',
    owner: 'Platform / DevOps',
    evidence: 'PR approval metadata & immutable build hash',
  },
  {
    id: 'CCM-04',
    domain: 'Vulnerability Mgmt',
    objective: 'Critical CVEs remediated within 14-day SLA',
    source: 'Container Scanner / Wiz-style CSPM',
    frameworks: 'NIST RA-5 · ISO A.8.8 · CC7.1',
    cadence: 'Daily',
    status: 'Exception Open',
    passRate: '88.0%',
    owner: 'AppSec',
    evidence: 'CVE aging report & Jira remediation SLA log',
  },
  {
    id: 'CCM-05',
    domain: 'Third-Party Risk',
    objective: 'Vendor SOC 2 / ISO certs renewed before expiry',
    source: 'GRC Register / OneTrust-style API',
    frameworks: 'NIST SA-9 · ISO A.5.19 · CC9.2',
    cadence: 'Weekly',
    status: 'Passing',
    passRate: '96.7%',
    owner: 'Vendor Risk / GRC',
    evidence: 'Renewal date tracker & attestation archive',
  },
  {
    id: 'CCM-06',
    domain: 'AI / Logging',
    objective: 'Model & agent invocation logs retained >= 180 days',
    source: 'SIEM / Log Pipeline',
    frameworks: 'NIST AU-11 · ISO A.8.15 · CC7.2',
    cadence: 'Daily',
    status: 'Passing',
    passRate: '99.8%',
    owner: 'SecOps',
    evidence: 'Retention policy config & daily ingestion heartbeat',
  },
];

const STATUSES = ['All', 'Passing', 'Drift Detected', 'Exception Open'];
const DOMAINS = [
  'All',
  'Identity & Access',
  'Cloud Posture',
  'Change Management',
  'Vulnerability Mgmt',
  'Third-Party Risk',
  'AI / Logging',
];

const STATUS_STYLE = {
  Passing: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Drift Detected': 'border-amber-200 bg-amber-50 text-amber-800',
  'Exception Open': 'border-red-200 bg-red-50 text-red-700',
};

export default function CcmBlueprintDemo() {
  const [activeTab, setActiveTab] = useState('concept'); // 'pipeline' | 'concept'
  const [selectedNodeId, setSelectedNodeId] = useState('05');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [domain, setDomain] = useState('All');

  const selectedNode = useMemo(
    () => CONCEPT_NODES.find((n) => n.id === selectedNodeId) || CONCEPT_NODES[0],
    [selectedNodeId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CCM_CONTROLS.filter((row) => {
      const matchStatus = status === 'All' || row.status === status;
      const matchDom = domain === 'All' || row.domain === domain;
      const matchQ =
        !q ||
        row.id.toLowerCase().includes(q) ||
        row.objective.toLowerCase().includes(q) ||
        row.source.toLowerCase().includes(q) ||
        row.frameworks.toLowerCase().includes(q) ||
        row.owner.toLowerCase().includes(q);
      return matchStatus && matchDom && matchQ;
    });
  }, [query, status, domain]);

  const counts = useMemo(
    () => ({
      total: CCM_CONTROLS.length,
      passing: CCM_CONTROLS.filter((r) => r.status === 'Passing').length,
      attention: CCM_CONTROLS.filter((r) => r.status !== 'Passing').length,
    }),
    []
  );

  const handleReset = () => {
    setQuery('');
    setStatus('All');
    setDomain('All');
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Domain',
      'Status',
      'Pass Rate',
      'Control Objective',
      'Telemetry Source',
      'Frameworks',
      'Cadence',
      'Owner',
      'Evidence',
    ];
    const escape = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = filtered.map((r) =>
      [r.id, r.domain, r.status, r.passRate, r.objective, r.source, r.frameworks, r.cadence, r.owner, r.evidence]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ccm-blueprint-controls.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <div
            className="flex items-center gap-2 text-xs font-medium text-emerald-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <Activity className="h-4 w-4" />
            Architecture Note · Continuous Control Monitoring
          </div>
          <h3 className="mt-1 text-lg font-semibold text-zinc-950">
            Continuous Control Monitoring Blueprint
          </h3>
        </div>

        {/* Tab Switcher */}
        <div
          className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-1 text-xs"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('pipeline')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeTab === 'pipeline'
                ? 'bg-zinc-900 font-medium text-white'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Pipeline &amp; Drift
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('concept')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeTab === 'concept'
                ? 'bg-zinc-900 font-medium text-white'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Intake-to-Memo Concept Map
          </button>
        </div>
      </div>

      {/* TAB 1: Concept Map */}
      {activeTab === 'concept' && (
        <div className="mt-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-zinc-600">
              End-to-end reference flow connecting <strong className="text-zinc-900">design-time intake &amp; assurance</strong> to <strong className="text-zinc-900">runtime CCM monitoring</strong>. Click any node to inspect inputs, outputs, and guardrails.
            </p>
            <span
              className="shrink-0 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] text-zinc-500"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              7-Node Reference Architecture
            </span>
          </div>

          {/* Clickable Flow Grid */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {CONCEPT_NODES.map((node, idx) => {
              const Icon = node.icon;
              const isActive = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`group relative flex flex-col items-start rounded-lg border p-3.5 text-left transition ${
                    isActive
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-zinc-400 hover:bg-white'
                  }`}
                >
                  <div
                    className="flex w-full items-center justify-between text-[10px]"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    <span className={isActive ? 'text-emerald-300' : 'text-emerald-700'}>
                      {node.id} · {node.lane}
                    </span>
                    {idx < CONCEPT_NODES.length - 1 && (
                      <ArrowRight
                        className={`hidden h-3 w-3 lg:block ${
                          isActive ? 'text-zinc-400' : 'text-zinc-400'
                        }`}
                      />
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-emerald-300' : 'text-zinc-600'}`} />
                    {node.title}
                  </div>
                  <div className={`mt-1 text-[11px] ${isActive ? 'text-zinc-300' : 'text-zinc-500'}`}>
                    {node.short}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Node Detail Inspector */}
          <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
              <div>
                <div
                  className="text-[11px] font-medium text-emerald-700"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Node {selectedNode.id} · {selectedNode.lane}
                </div>
                <h4 className="mt-0.5 text-sm font-semibold text-zinc-950">{selectedNode.title}</h4>
              </div>
              <span
                className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-[10px] text-zinc-600"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                Inspector View
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-zinc-700">{selectedNode.detail}</p>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-md border border-zinc-200 bg-white p-3">
                <div
                  className="text-[10px] uppercase tracking-wider text-zinc-500"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Inputs
                </div>
                <div className="mt-1 text-xs leading-relaxed text-zinc-800">{selectedNode.inputs}</div>
              </div>
              <div className="rounded-md border border-zinc-200 bg-white p-3">
                <div
                  className="text-[10px] uppercase tracking-wider text-zinc-500"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Outputs
                </div>
                <div className="mt-1 text-xs leading-relaxed text-zinc-800">{selectedNode.outputs}</div>
              </div>
              <div className="rounded-md border border-emerald-200 bg-emerald-50/60 p-3">
                <div
                  className="text-[10px] uppercase tracking-wider text-emerald-800"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Failure-Mode Guardrail
                </div>
                <div className="mt-1 text-xs leading-relaxed text-emerald-950">{selectedNode.guardrail}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Pipeline & Drift */}
      {activeTab === 'pipeline' && (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-end gap-2">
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

          {/* 4-Stage Pipeline */}
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STAGES.map((stage) => (
              <div key={stage.step} className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
                <div
                  className="flex items-center justify-between text-[11px]"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  <span className="font-semibold text-zinc-900">{stage.step}</span>
                  <span className="text-emerald-700">{stage.cadence}</span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                  <GitBranch className="h-3.5 w-3.5 text-zinc-500" />
                  {stage.title}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-600">{stage.detail}</p>
              </div>
            ))}
          </div>

          {/* Snapshot Summary */}
          <div
            className="mt-4 flex flex-wrap items-center gap-3 text-xs"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-zinc-700">
              Sample Controls: <strong>{counts.total}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Passing: <strong>{counts.passing}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              Needs Triage: <strong>{counts.attention}</strong>
            </span>
          </div>

          {/* Filters */}
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, source, NIST, ISO, owner..."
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
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`rounded-md px-2.5 py-1.5 text-[11px] transition ${
                      status === s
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
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead
                className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                <tr className="border-b border-zinc-200">
                  <th className="px-3.5 py-2.5">ID</th>
                  <th className="px-3.5 py-2.5">Status</th>
                  <th className="px-3.5 py-2.5">Control &amp; Framework Mapping</th>
                  <th className="px-3.5 py-2.5">Telemetry Source</th>
                  <th className="px-3.5 py-2.5">Evidence / Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white">
                {filtered.map((row) => (
                  <tr key={row.id} className="align-top hover:bg-zinc-50/70">
                    <td
                      className="px-3.5 py-3 font-medium text-zinc-900"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      <div>{row.id}</div>
                      <div className="mt-1 text-[10px] font-normal text-zinc-500">{row.domain}</div>
                    </td>
                    <td className="px-3.5 py-3">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLE[row.status]}`}
                      >
                        {row.status}
                      </span>
                      <div
                        className="mt-1 text-[10px] text-zinc-500"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        Pass: {row.passRate}
                      </div>
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="font-medium text-zinc-900">{row.objective}</div>
                      <div
                        className="mt-1 text-[11px] text-zinc-500"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {row.frameworks}
                      </div>
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="text-zinc-800">{row.source}</div>
                      <div className="mt-1 text-[11px] text-zinc-500">Cadence: {row.cadence}</div>
                    </td>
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
      )}
    </div>
  );
}
