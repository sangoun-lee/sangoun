import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  FileCheck2,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';

const PRESETS = [
  {
    id: 'low',
    label: 'Internal FAQ Assistant',
    tier: 'Low Risk · Light Path',
    description: 'Read-only Q&A over public internal policy docs. No PII, no external API writes.',
    intake: {
      dataClass: 'Internal Public',
      externalExposure: false,
      autonomy: 'Read-only Q&A',
      hasWriteTools: false,
      auditLogging: true,
      hasDataFlowDiagram: true,
    },
  },
  {
    id: 'medium',
    label: 'Client Contract RAG Helper',
    tier: 'Medium Risk · Standard Review',
    description: 'Summarizes uploaded client MSAs/SOWs for risk advisors. Human edits final memo.',
    intake: {
      dataClass: 'Confidential / Client',
      externalExposure: false,
      autonomy: 'Draft & Summarize',
      hasWriteTools: false,
      auditLogging: true,
      hasDataFlowDiagram: false,
    },
  },
  {
    id: 'high',
    label: 'Autonomous Ticket & Code Agent',
    tier: 'High Risk · Full Human Gate',
    description: 'Connects via MCP to Jira, GitHub, and cloud config APIs with write permissions.',
    intake: {
      dataClass: 'Restricted / Production',
      externalExposure: true,
      autonomy: 'Autonomous Tool Calls',
      hasWriteTools: true,
      auditLogging: false,
      hasDataFlowDiagram: false,
    },
  },
];

const STATUS_STYLE = {
  Pass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Review: 'border-amber-200 bg-amber-50 text-amber-800',
  Block: 'border-red-200 bg-red-50 text-red-700',
};

export default function MultiAgentReviewDemo() {
  const [presetId, setPresetId] = useState('medium');
  const preset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) || PRESETS[1],
    [presetId]
  );

  const [intake, setIntake] = useState(preset.intake);

  const selectPreset = (id) => {
    const next = PRESETS.find((p) => p.id === id);
    if (!next) return;
    setPresetId(id);
    setIntake(next.intake);
  };

  const toggle = (key) => {
    setIntake((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const agentResults = useMemo(() => {
    const privacy = intake.dataClass === 'Internal Public'
      ? { status: 'Pass', note: 'No sensitive or client data detected.' }
      : intake.hasDataFlowDiagram
        ? { status: 'Review', note: 'Data classification requires retention & DPA check.' }
        : { status: 'Block', note: 'Missing data flow diagram for non-public data.' };

    const appSec = !intake.externalExposure && !intake.hasWriteTools
      ? { status: 'Pass', note: 'Internal read-only boundary keeps blast radius low.' }
      : intake.externalExposure && intake.hasWriteTools
        ? { status: 'Block', note: 'External exposure + write tools require threat model.' }
        : { status: 'Review', note: 'Verify least-privilege IAM & secrets handling.' };

    const aiRisk = intake.autonomy === 'Read-only Q&A'
      ? { status: 'Pass', note: 'Low autonomy; standard citation grounding applies.' }
      : intake.autonomy === 'Draft & Summarize'
        ? { status: 'Review', note: 'Add hallucination check & human-in-the-loop edit.' }
        : { status: 'Review', note: 'Prompt-injection & excessive-agency eval required.' };

    const agentic = !intake.hasWriteTools
      ? { status: 'Pass', note: 'No irreversible write/delete MCP tool calls.' }
      : intake.auditLogging
        ? { status: 'Review', note: 'Allowlist reversible tools; block destructive actions.' }
        : { status: 'Block', note: 'Write-capable tools blocked without immutable audit logs.' };

    const policy = intake.auditLogging && intake.hasDataFlowDiagram
      ? { status: 'Pass', note: 'Evidence package meets minimum intake bar.' }
      : { status: 'Review', note: 'Flag missing evidence before decision memo release.' };

    return [
      { agent: 'Privacy Agent', focus: 'Data class & flow', ...privacy },
      { agent: 'App & Cloud Sec', focus: 'Exposure & IAM', ...appSec },
      { agent: 'AI Risk Agent', focus: 'Autonomy & evals', ...aiRisk },
      { agent: 'Agentic Tools', focus: 'MCP & reversibility', ...agentic },
      { agent: 'Policy Agent', focus: 'Evidence & standards', ...policy },
    ];
  }, [intake]);

  const humanGate = useMemo(() => {
    const blocks = agentResults.filter((r) => r.status === 'Block').length;
    const reviews = agentResults.filter((r) => r.status === 'Review').length;
    if (blocks > 0) {
      return {
        verdict: 'Hold · Human Escalation Required',
        color: 'border-red-200 bg-red-50 text-red-800',
        detail: `${blocks} blocking gap(s) detected. Cannot auto-approve; route to Risk Advisor.`,
      };
    }
    if (reviews > 0) {
      return {
        verdict: 'Conditional · Human Final Approval',
        color: 'border-amber-200 bg-amber-50 text-amber-900',
        detail: `${reviews} domain(s) need reviewer sign-off on drafted decision memo.`,
      };
    }
    return {
      verdict: 'Light Path · Eligible for Fast Sign-off',
      color: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      detail: 'All specialist checks passed. Retain audit log and confirm owner.',
    };
  }, [agentResults]);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <div
            className="flex items-center gap-2 text-xs font-medium text-emerald-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <Bot className="h-4 w-4" />
            MVP Simulator · Multi-Agent Security Review
          </div>
          <h3 className="mt-1 text-lg font-semibold text-zinc-950">
            Multi-Agent Review Orchestrator
          </h3>
        </div>
        <span
          className="rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] text-zinc-600"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          5 Specialist Agents · Human Gate
        </span>
      </div>

      {/* Presets */}
      <div className="mt-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPreset(p.id)}
            className={`rounded-md border px-3 py-1.5 text-xs transition ${
              presetId === p.id
                ? 'border-zinc-900 bg-zinc-900 font-medium text-white'
                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-white'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-zinc-600">{preset.description}</p>

      {/* Interactive Intake Toggles */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { key: 'externalExposure', label: 'External Exposure' },
          { key: 'hasWriteTools', label: 'Write/MCP Tools' },
          { key: 'auditLogging', label: 'Audit Logging On' },
          { key: 'hasDataFlowDiagram', label: 'Data Flow Diagram' },
        ].map((item) => {
          const active = intake[item.key];
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => toggle(item.key)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${
                active
                  ? 'border-zinc-900 bg-zinc-50 text-zinc-950'
                  : 'border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50'
              }`}
            >
              <span>{item.label}</span>
              <span
                className="font-semibold"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {active ? 'YES' : 'NO'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Specialist Agent Outputs */}
      <div className="mt-5 overflow-x-auto rounded-lg border border-zinc-200">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead
            className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <tr className="border-b border-zinc-200">
              <th className="px-3.5 py-2.5">Specialist Agent</th>
              <th className="px-3.5 py-2.5">Scope</th>
              <th className="px-3.5 py-2.5">Status</th>
              <th className="px-3.5 py-2.5">Finding / Missing Evidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 bg-white">
            {agentResults.map((r) => (
              <tr key={r.agent} className="hover:bg-zinc-50/70">
                <td className="px-3.5 py-2.5 font-medium text-zinc-900">{r.agent}</td>
                <td className="px-3.5 py-2.5 text-zinc-500">{r.focus}</td>
                <td className="px-3.5 py-2.5">
                  <span
                    className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLE[r.status]}`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-zinc-700">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Human Gate Summary */}
      <div className={`mt-4 flex flex-col gap-1 rounded-lg border p-3.5 sm:flex-row sm:items-center sm:justify-between ${humanGate.color}`}>
        <div className="flex items-center gap-2 text-xs font-semibold">
          {humanGate.verdict.startsWith('Hold') ? (
            <ShieldAlert className="h-4 w-4 shrink-0" />
          ) : humanGate.verdict.startsWith('Conditional') ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          {humanGate.verdict}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] opacity-90">
          <UserCheck className="h-3.5 w-3.5 shrink-0" />
          {humanGate.detail}
        </div>
      </div>

      <div
        className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-zinc-500"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        <span className="inline-flex items-center gap-1">
          <FileCheck2 className="h-3 w-3" />
          Simulated pattern inspired by S11 (Claude multi-agent review, 3 → 15 weekly cases)
        </span>
      </div>
    </div>
  );
}
