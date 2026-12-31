import React, { useState } from 'react';
import { ClipboardCheck, Database, RotateCcw } from 'lucide-react';

const DOMAINS = [
  {
    id: 'iam',
    domain: 'IAM / PAM',
    objective: 'Eliminate standing admin access, enforce least-privilege roles and trust policies, and use short-lived STS sessions.',
    evidence: 'IAM Credential Report, Role Trust Policy JSON, Access Analyzer, CloudTrail AssumeRole',
    checkType: 'Design + Operating Effectiveness',
    retest: 'Verify scoped role changes against approval tickets, CloudTrail activity, and joiner/mover/leaver revocation.',
  },
  {
    id: 'logging',
    domain: 'Logging & Detection',
    objective: 'Centralize organization-wide CloudTrail and S3 data events with tamper-evident retention.',
    evidence: 'Trail Coverage, KMS Encryption & Bucket Policies, GuardDuty / Security Hub Aggregation, SIEM Logs',
    checkType: 'Operating Effectiveness',
    retest: 'Confirm alerts fire on bulk reads and key mutations after enabling logging on previously unlogged buckets, within on-call SLAs.',
  },
  {
    id: 'config',
    domain: 'Secure Config & Data',
    objective: 'Enforce S3 Block Public Access, default encryption, and tracked exception expiry dates.',
    evidence: 'AWS Config Recorder / Rules, Security Hub CSPM, Macie Sensitive Data Snapshots, POA&M',
    checkType: 'Remediation Closure',
    retest: 'Re-check expired exceptions and validate closure evidence via independent sampling.',
  },
];

export default function AwsAuditMapperDemo() {
  const [selectedId, setSelectedId] = useState('iam');
  const [testedIds, setTestedIds] = useState(['iam']);

  const active = DOMAINS.find((d) => d.id === selectedId) || DOMAINS[0];

  const toggleTested = (id) => {
    setTestedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-5 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-800"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <Database className="h-3 w-3" />
            Audit Evidence Workbench · Design vs. Operating
          </div>
          <h3 className="mt-2 text-lg font-semibold text-zinc-950">
            AWS IAM/PAM &amp; Logging Audit Evidence Mapper
          </h3>
          <p className="mt-1 text-sm text-zinc-600">
            Maps concrete configuration and log artifacts to control objectives and retest criteria rather than policy text alone.
          </p>
        </div>
        <div
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          Retested: {testedIds.length} / {DOMAINS.length}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {DOMAINS.map((item) => {
          const isActive = item.id === selectedId;
          const isDone = testedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`rounded-lg border p-3 text-left transition ${
                isActive
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                <span>{item.domain}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-800'
                      : isActive
                        ? 'bg-zinc-800 text-zinc-200'
                        : 'bg-zinc-100 text-zinc-600'
                  }`}
                >
                  {isDone ? 'Verified' : 'Pending'}
                </span>
              </div>
              <div
                className={`mt-1 text-[11px] ${
                  isActive ? 'text-zinc-300' : 'text-zinc-500'
                }`}
              >
                {item.checkType}
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 text-sm">
        <div>
          <span className="font-semibold text-zinc-900">Control Objective: </span>
          <span className="text-zinc-700">{active.objective}</span>
        </div>
        <div>
          <span className="font-semibold text-zinc-900">Evidence Artifacts: </span>
          <span className="text-zinc-700">{active.evidence}</span>
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-3 text-xs text-zinc-800">
          <div className="mb-1 flex items-center gap-1.5 font-semibold text-zinc-900">
            <RotateCcw className="h-3.5 w-3.5 text-emerald-700" />
            POA&amp;M Retest Criteria
          </div>
          {active.retest}
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => toggleTested(active.id)}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-900 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            {testedIds.includes(active.id) ? 'Clear Retest Verified' : 'Mark Retest Verified'}
          </button>
        </div>
      </div>
    </div>
  );
}
