import React, { useState } from 'react';
import { ShieldAlert, Terminal, CheckCircle2, Clock } from 'lucide-react';

const TIMELINE = [
  {
    t: 'T+0',
    exec: 'Anomalous sign-in alert triggered via MFA fatigue. Decide on incident declaration, severity, and when to bring in Legal.',
    eng: 'Inspect Entra SigninLogs for unfamiliar geography, bypassed Conditional Access, and lateral app access.',
    bridge: 'Share initial triage and convene the incident bridge.',
  },
  {
    t: 'T+20',
    exec: 'Production role AssumeRole detected. Authorize containment and set evidence preservation priorities.',
    eng: 'Review CloudTrail for 12-hour session duration and source IP mismatch; snapshot logs, revoke tokens, and stage blocks.',
    bridge: 'Containment approval <-> Log snapshot and revocation confirmed.',
  },
  {
    t: 'T+60',
    exec: '3,412 reads confirmed across two customers; one bucket lacks object-level logs. Decide whether to notify under worst-case scope.',
    eng: 'Report logging gap uncertainty and bound best- vs. worst-case exposure for affected datasets.',
    bridge: 'Notification posture selected <-> Customer-ready technical brief drafted.',
  },
  {
    t: 'T+90',
    exec: 'Forum claim and press inquiry arrive. Decide whether to keep safety-critical service online, isolate partially, or shut down.',
    eng: 'Verify blocks, complete credential/key rotation, and open remediation tickets (number matching, bucket logging).',
    bridge: 'Single spokesperson statement approved and after-action scheduled.',
  },
];

const TRADE_OFFS = {
  identity: {
    label: 'Identity-Only Containment',
    safety: 'Preserves service continuity',
    risk: 'Requires verifying no residual sessions or alternate paths',
  },
  partial: {
    label: 'Partial Storage / Role Isolation',
    safety: 'Keeps core lookups up while curbing exposure',
    risk: 'Depends on tested rollback runbooks and dependency checks',
  },
  full: {
    label: 'Full Service Shutdown',
    safety: 'Strongest immediate containment',
    risk: 'Disrupts field operations and carries high trust cost',
  },
};

export default function TabletopSimulatorDemo() {
  const [selectedT, setSelectedT] = useState('T+0');
  const [posture, setPosture] = useState('partial');

  const current = TIMELINE.find((item) => item.t === selectedT) || TIMELINE[0];
  const tradeOff = TRADE_OFFS[posture];

  return (
    <div className="space-y-5 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <ShieldAlert className="h-3 w-3" />
            Public-Source Scenario · Synthetic Timeline · NIST CSF / ISO 27001
          </div>
          <h3 className="mt-2 text-lg font-semibold text-zinc-950">
            Dual-Track Incident Tabletop Simulator
          </h3>
          <p className="mt-1 text-sm text-zinc-600">
            Aligns executive decision injects and engineering log/containment actions on a single synthetic timeline.
          </p>
        </div>
        <div
          className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-700"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <Clock className="h-3.5 w-3.5 text-emerald-700" />
          SLA: Declare &lt;15m · Contain &lt;45m
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TIMELINE.map((item) => (
          <button
            key={item.t}
            type="button"
            onClick={() => setSelectedT(item.t)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
              selectedT === item.t
                ? 'border-zinc-900 bg-zinc-900 text-white'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
            }`}
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            {item.t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4">
          <div
            className="text-[11px] font-semibold uppercase tracking-wider text-zinc-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            Executive Track · Decision
          </div>
          <p className="mt-2 text-sm leading-relaxed text-zinc-800">{current.exec}</p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4">
          <div
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <Terminal className="h-3.5 w-3.5" />
            Hands-On Track · Evidence &amp; Containment
          </div>
          <p className="mt-2 text-sm leading-relaxed text-zinc-800">{current.eng}</p>
        </div>
      </div>

      <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-xs text-emerald-950">
        <span className="font-semibold">Bridge Sync ({current.t}): </span>
        {current.bridge}
      </div>

      <div className="space-y-2.5 rounded-lg border border-zinc-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-zinc-900">
            Safety vs. Containment Trade-off
          </span>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(TRADE_OFFS).map(([key, val]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPosture(key)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                  posture === key
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                }`}
              >
                {val.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-md bg-zinc-50 px-3 py-2 text-zinc-800">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
            <span>
              <strong>Effect:</strong> {tradeOff.safety}
            </span>
          </div>
          <div className="rounded-md bg-zinc-50 px-3 py-2 text-zinc-700">
            <strong>Risk:</strong> {tradeOff.risk}
          </div>
        </div>
      </div>
    </div>
  );
}
