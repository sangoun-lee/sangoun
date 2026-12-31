import McpMatrixDemo from './components/McpMatrixDemo';
import FairnessRubricDemo from './components/FairnessRubricDemo';
import AgenticThreatModelDemo from './components/AgenticThreatModelDemo';
import TabletopSimulatorDemo from './components/TabletopSimulatorDemo';
import AwsAuditMapperDemo from './components/AwsAuditMapperDemo';
import CcmBlueprintDemo from './components/CcmBlueprintDemo';
import MultiAgentReviewDemo from './components/MultiAgentReviewDemo';
import ReadingListPage from './components/ReadingListPage';
import PublicImpactSection from './components/PublicImpactSection';
import React, { useState, useEffect } from 'react';
import {
  Mail,
  BookOpen,
  ExternalLink,
  Copy,
  Check,
  X,
  ArrowUpRight,
  Layers,
  ShieldCheck,
  Scale,
  Menu,
  ChevronRight,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'experience', label: 'Career' },
  { id: 'lab', label: 'Lab / MVPs' },
  { id: 'credentials', label: 'Credentials' },
  { id: 'contact', label: 'Contact' },
];

const SCALE_METRICS = [
  {
    value: '50+',
    label: 'AI & Agentic Products',
    detail: 'Reusable MCP controls & gateway guardrails',
  },
  {
    value: '600+',
    label: 'Portfolio Scope',
    detail: 'Unified data governance & control framework',
  },
  {
    value: '2 wks → <1 hr',
    label: 'Control-Review Prep',
    detail: 'Automated evidence & recurring testing',
  },
  {
    value: '2,000+',
    label: 'Practitioners Enabled',
    detail: 'Tiered AI standards & adoption globally',
  },
];

const CAREER_HIGHLIGHTS = [
  {
    org: 'McKinsey & Company',
    role: 'Client Service Risk Manager-Technology Advisory',
    period: '2022 – 2026',
    summary:
      'Second-line AI/cyber risk oversight and automation across 50+ AI/agentic products and a 600+ product portfolio, reducing control-review cycles from 2 weeks to <1 hour and enabling 2,000+ practitioners.',
  },
  {
    org: 'City of Chicago',
    role: 'IT Security Specialist-Compliance',
    period: '2020 – 2022',
    summary:
      'Modernized the NIST 800-53 Rev. 5 baseline across 20+ departments (cutting critical compliance gaps by 30%) and drove post-incident SolarWinds remediation.',
  },
  {
    org: 'EPIKAR Inc.',
    role: 'Chief Information Officer',
    period: '2018 – 2019',
    summary:
      'Full P&L leadership of a 20-member engineering team, shipping a real-time IoT telemetry platform for 100+ connected vehicles under ISMS-P governance.',
  },
  {
    org: 'National Security Research Institute (NSR)',
    role: 'Member of Engineering Staff',
    period: '2016 – 2017',
    summary:
      'Principal Investigator for national critical-infrastructure R&D, authoring 10+ publications and the national cyber-incident response playbook.',
  },
  {
    org: 'Korea Internet & Security Agency (KISA)',
    role: 'Associate Manager',
    period: '2014 – 2016',
    summary:
      'Reformed national ISMS certification criteria (ISO 27001 / NIST 800-53 crosswalk) and contributed to ITU-T SG17 Smart Grid guidelines and the 2015 U.S.-ROK Summit.',
  },
];

const MVP_PROJECTS = [
  {
    id: 'mcp-risk-matrix',
    title: 'Public MCP Risk & Control Matrix',
    category: 'AI Governance',
    status: 'Concept MVP',
    summary:
      'Reference control-objectives structure mapping agentic tool invocation, privilege boundaries, and audit logging against OWASP LLM Top 10 and MITRE ATLAS.',
    tags: ['MCP', 'OWASP LLM', 'MITRE ATLAS', 'Agentic Controls'],
    preview: {
      objective: 'Replace ad-hoc agent reviews with scoped, testable control patterns.',
      publicBasis: 'NIST AI RMF, ISO/IEC 42001, OWASP Top 10 for LLM Applications.',
      modules: [
        'Tool allowlisting & least-privilege service identities',
        'Approval gates for high-impact external actions',
        'Gateway telemetry & anomalous tool-call logging',
      ],
    },
  },
  {
    id: 'ccm-blueprint',
    title: 'Continuous Control Monitoring Blueprint',
    category: 'Cyber GRC',
    status: 'Architecture Note',
    summary:
      'Workflow model illustrating automated evidence collection, programmatic control mapping, and exception triage across multi-framework estates.',
    tags: ['CCM', 'NIST 800-53', 'ISO 27001', 'Automation'],
    preview: {
      objective: 'Shift compliance readiness from periodic manual prep to continuous verification.',
      publicBasis: 'NIST SP 800-53 Rev. 5, SOC 2 trust criteria, ISO/IEC 27001.',
      modules: [
        'Source-connected evidence snapshots & drift checks',
        'Crosswalked control IDs to reduce duplicate testing',
        'Exception routing by severity and remediation SLA',
      ],
    },
  },
  {
    id: 'dual-track-tabletop',
    title: 'Dual-Track Incident Tabletop Simulator',
    category: 'Cyber GRC',
    status: 'MVP',
    summary:
      'Aligns executive decision injects and engineering log/containment actions on one timeline with safety vs. containment trade-offs.',
    tags: ['Tabletop', 'Incident Response', 'NIST CSF', 'ISO 27001'],
    highlights: [
      'T+0 to T+90 executive and engineering bridge sync',
      'Safety vs. containment posture comparison',
      'Declare, containment, and comms SLA targets',
    ],
  },
  {
    id: 'aws-audit-mapper',
    title: 'AWS IAM/PAM & Logging Audit Evidence Mapper',
    category: 'Cyber GRC',
    status: 'MVP',
    summary:
      'Maps IAM/PAM policies, CloudTrail, and Config evidence against design vs. operating effectiveness and POA&M retest criteria.',
    tags: ['AWS IAM/PAM', 'CloudTrail', 'Audit Evidence', 'POA&M'],
    highlights: [
      'Evidence-backed IAM, logging, and config checks',
      'Separates design adequacy from operating proof',
      'Interactive retest verification state',
    ],
  },
  {
    id: 'agentic-stride-review',
    title: 'Agentic AI Threat Model (STRIDE)',
    category: 'AI Governance',
    status: 'Case Study',
    summary:
      'Pre-production security review of an enterprise research & ticketing agent mapped to OWASP LLM, MITRE ATLAS, and MCP privilege boundaries.',
    tags: ['STRIDE', 'Threat Modeling', 'Agentic AI', 'MCP', 'OWASP LLM'],
    highlights: [
      'Data flow diagram with 3 explicit trust boundaries',
      'STRIDE matrix mapped to OWASP LLM & MITRE ATLAS',
      'Conditional approval ADR with HITL enforcement gates',
    ],
  },
  {
    id: 'fairness-rubric',
    title: 'AI Fairness & Neutrality Rubric',
    category: 'AI Fairness & Neutrality',
    status: 'Exploring',
    summary:
      'Early-stage evaluation checklist exploring bias, neutrality, human oversight, and refusal boundaries for enterprise AI deployments.',
    tags: ['Fairness', 'Neutrality', 'Evaluation', 'Public Standards'],
    preview: {
      objective: 'Structure qualitative and quantitative checks for uneven model behavior.',
      publicBasis: 'Public responsible-AI guidance, NIST AI RMF Measure & Manage functions.',
      modules: [
        'Benchmark slice & subgroup discrepancy logging',
        'Policy neutrality vs. safety-boundary separation',
        'Reviewer sign-off & escalation criteria',
      ],
    },
  },
];

const CREDENTIALS_STRIP = [
  { label: 'CISSP', url: 'https://www.credly.com/badges/e04aca70-8125-4a80-a91d-ca11b7bca910/public_url' },
  { label: 'ISO 27001 Lead Auditor & Implementer (EY CertifyPoint)', url: '' },
  { label: 'CCAR-P', url: 'https://www.credly.com/badges/c3ee7e3f-5713-4056-ada7-713642e5b21a/public_url' },
  { label: 'CCDV-F', url: 'https://www.credly.com/badges/f0b362c6-e8de-4615-b9d4-e70bb49d0caa/public_url' },
  { label: 'CCAO-F', url: 'https://www.credly.com/badges/ef06266b-9ec4-489e-a4dd-fc1fe5cd925a/public_url' },
  { label: 'Security+', url: 'https://www.credly.com/badges/10ec2089-6e72-4dbc-99c1-83af853fff74/public_url' },
  { label: 'DEF CON 28 Speaker', url: 'https://www.youtube.com/watch?v=wNu4wAAQY-8' },
  { label: 'DEF CON 29 Speaker', url: 'https://www.youtube.com/watch?v=UF5RhUXqkBQ' },
  { label: 'UChicago MPP', url: '' },
  { label: 'SNU MS', url: '' },
  { label: 'Waseda BA', url: '' },
];

const RECOGNITIONS = [
  'Leadership Recognition for Asset Portfolio Transformation (2026), McKinsey & Company',
  '1st Place, Global Risk & Resilience Credentials Competition (2025), McKinsey & Company',
  'Exemplary Employee of the Quarter (Q3-2021), City of Chicago',
  'Pilot Tester, ISC2 AI Security Certification Exam',
];

const CATEGORIES = ['All', 'AI Governance', 'Cyber GRC', 'AI Fairness & Neutrality'];

export default function App() {
  const [activeNav, setActiveNav] = useState('overview');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMvp, setSelectedMvp] = useState(null);
  const [showMcpDemo, setShowMcpDemo] = useState(false);
  const [showCcmDemo, setShowCcmDemo] = useState(false);
  const [showAgentDemo, setShowAgentDemo] = useState(false);
  const [activePage, setActivePage] = useState('portfolio');
  const [showFairnessDemo, setShowFairnessDemo] = useState(false);
  const [showAgenticDemo, setShowAgenticDemo] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);


  useEffect(() => {
    if (!activeModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModal]);

  const emailAddress = 'eesangoun@gmail.com';

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveNav(item.id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const filteredMvps =
    selectedCategory === 'All'
      ? MVP_PROJECTS
      : MVP_PROJECTS.filter((m) => m.category === selectedCategory);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <div className="mx-auto flex max-w-5xl items-center justify-end px-5 pt-4">
        <button
          type="button"
          onClick={() => {
            setActivePage((p) => (p === 'reading' ? 'portfolio' : 'reading'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:border-zinc-900 hover:bg-zinc-50"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {activePage === 'reading' ? '← Back to Portfolio' : 'Reading List →'}
        </button>
      </div>
      {activePage === 'reading' ? (
        <ReadingListPage />
      ) : (
        <div
      className="min-h-screen bg-[#FAFAFA] text-[#18181B] selection:bg-[#18181B] selection:text-white"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5 sm:px-8">
          <a
            href="#overview"
            className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-900"
          >
            <span
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-zinc-300 bg-white text-[11px] font-medium text-zinc-900"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              SL
            </span>
            <span>Sang Oun Lee</span>
          </a>

          <nav className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`text-xs transition-colors ${
                  activeNav === item.id
                    ? 'font-medium text-zinc-950 underline decoration-emerald-600 decoration-2 underline-offset-8'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-700 md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-zinc-200 bg-white px-5 py-3 md:hidden">
            <div className="flex flex-col gap-2.5">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1 text-sm text-zinc-700 hover:text-zinc-950"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* Hero / Overview */}
        <section id="overview" className="border-b border-zinc-200 py-14 sm:py-20">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-medium text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              AI Risk & Governance · Cyber GRC · TPM
            </span>
          </div>

          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-zinc-950 sm:text-5xl sm:leading-[1.12]">
            Turning AI &amp; cyber risk frameworks into enforceable, automated controls.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            Over the past decade, I have shipped reusable MCP control frameworks for 50+ AI
            products, automated continuous control monitoring across 600+ products, and led national and municipal security modernization.

          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
            >
              <Mail className="h-4 w-4" />
              Request Tailored Resume
            </a>
            <a
              href="#lab"
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50"
            >
              Explore Lab / MVPs
              <ChevronRight className="h-4 w-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/sang-oun-lee/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2.5 text-sm text-zinc-600 transition hover:text-zinc-950"
            >
              <ExternalLink className="h-4 w-4" />
              LinkedIn
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Technical Scale Snapshot */}
          <div className="mt-12 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {SCALE_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="rounded-lg border border-zinc-200 bg-white p-4"
              >
                <div
                  className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {metric.value}
                </div>
                <div className="mt-1 text-xs font-medium text-zinc-800">{metric.label}</div>
                <div className="mt-1 text-[11px] leading-snug text-zinc-500">{metric.detail}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Career Highlights */}
        <section id="experience" className="border-b border-zinc-200 py-14 sm:py-16">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div
                className="text-[11px] font-medium uppercase tracking-widest text-emerald-700"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                01 / Career Highlights
              </div>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
                Scope &amp; measurable scale
              </h2>
            </div>
            <p className="text-xs text-zinc-500">
              Concise summary; role-specific resumes shared on request.
            </p>
          </div>

          <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white">
            {CAREER_HIGHLIGHTS.map((item) => (
              <div key={item.org} className="p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-950">{item.org}</h3>
                    <p className="text-xs text-zinc-500">{item.role}</p>
                  </div>
                  <span
                    className="text-xs text-zinc-500"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {item.period}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-zinc-700">{item.summary}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Lab / MVPs */}
        <section id="lab" className="border-b border-zinc-200 py-14 sm:py-16">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div
                className="text-[11px] font-medium uppercase tracking-widest text-emerald-700"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                02 / Lab &amp; Public MVPs
              </div>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
                Concepts built on open standards
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-md px-3 py-1.5 text-xs transition ${
                    selectedCategory === category
                      ? 'bg-zinc-900 font-medium text-white'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'
                  }`}
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {filteredMvps.map((mvp) => (
              <article
                key={mvp.id}
                className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-white p-5 transition hover:border-zinc-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-700"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {mvp.category}
                    </span>
                    <span
                      className="text-[11px] text-emerald-700"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {mvp.status}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-zinc-950">{mvp.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">{mvp.summary}</p>
                </div>

                <div className="mt-5">
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {mvp.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                  if (mvp.title.includes('MCP')) {
                    setActiveModal('mcp');
                  } else if (mvp.title.includes('Continuous Control')) {
                    setActiveModal('ccm');
                  } else if (mvp.id === 'dual-track-tabletop') {
                    setActiveModal('tabletop');
                  } else if (mvp.id === 'aws-audit-mapper') {
                    setActiveModal('aws-audit');
                  } else if (mvp.id === 'agentic-stride-review') {
                    setActiveModal('agentic');
                  } else if (mvp.title.includes('Fairness')) {
                    setActiveModal('fairness');
                  } else {
                    setSelectedMvp(mvp);
                  }
                }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:border-zinc-900"
                  >
                    Inspect MVP brief
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowCcmDemo(false);
                    setShowAgentDemo((prev) => !prev);
                  }}
                  className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:border-zinc-900"
                >
                  {showAgentDemo ? 'Hide Agent Review MVP' : 'Open Agent Review MVP'}
                </button>
                </div>
                </div>
              </article>
            ))}
          </div>
        
          {activeModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-[2px]"
              onClick={() => setActiveModal(null)}
              role="dialog"
              aria-modal="true"
            >
              <div
                className="relative max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xl sm:p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3">
                  <span
                    className="text-xs font-medium text-zinc-500"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    MVP Brief Preview
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:border-zinc-900 hover:text-zinc-950"
                  >
                    Close ×
                  </button>
                </div>
                {activeModal === 'mcp' && <McpMatrixDemo />}
                {activeModal === 'ccm' && <CcmBlueprintDemo />}
                {activeModal === 'agentic' && <AgenticThreatModelDemo />}
                {activeModal === 'tabletop' && <TabletopSimulatorDemo />}
                {activeModal === 'aws-audit' && <AwsAuditMapperDemo />}
                {activeModal === 'fairness' && <FairnessRubricDemo />}
              </div>
            </div>
          )}
        

          <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div
                  className="text-[11px] font-medium text-emerald-700"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  AI Governance · Interactive MVP
                </div>
                <h3 className="mt-1 text-base font-semibold text-zinc-950">
                  Multi-Agent Security Review Orchestrator
                </h3>
                <p className="mt-1 text-xs text-zinc-600">
                  Simulate 5 specialist review agents (Privacy, App/Cloud Sec, AI Risk, Agentic Tools, Policy) and human-approval gates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAgentDemo((prev) => !prev)}
                className="shrink-0 rounded-md border border-zinc-900 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
              >
                {showAgentDemo ? 'Hide Simulator' : 'Open Simulator'}
              </button>
            </div>

            {showAgentDemo && (
              <div className="mt-5 border-t border-zinc-200 pt-5">
                <div className="mb-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAgentDemo(false)}
                    className="rounded-md border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                  >
                    Close panel ×
                  </button>
                </div>
                <MultiAgentReviewDemo />
              </div>
            )}
          </div>
</section>

        {/* Credentials & Speaking */}
        <section id="credentials" className="border-b border-zinc-200 py-14 sm:py-16">
          <div
            className="text-[11px] font-medium uppercase tracking-widest text-emerald-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            03 / Credentials &amp; Recognition
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
            Certifications, education &amp; speaking
          </h2>

          <div className="mt-6 flex flex-wrap gap-2">
            {CREDENTIALS_STRIP.map((cred) => {
              const label = typeof cred === 'string' ? cred : cred.label;
              const url = typeof cred === 'string' ? '' : cred.url;
              return url ? (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 transition hover:border-zinc-900 hover:bg-white hover:text-zinc-950"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {label}
                  <span className="text-zinc-400">↗</span>
                </a>
              ) : (
                <span
                  key={label}
                  className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {label}
                </span>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-zinc-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Selected Recognitions
              </div>
              <ul className="mt-3 space-y-2 text-sm text-zinc-600">
                {RECOGNITIONS.map((rec) => (
                  <li key={rec} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
                <Layers className="h-4 w-4 text-emerald-700" />
                Publications &amp; Speaking
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                DEF CON 29 (2021), DEF CON 28 (2020), IEEE ICACT (2014, 2017, 2019), Korea
                Conference on Software Engineering (2017), and Convention of East Asian Economic
                Association (2014). 10+ peer-reviewed publications on Google Scholar.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-zinc-700">
                <Scale className="h-3.5 w-3.5 text-zinc-500" />
                <span>Languages: English (Native), Korean (Native), Japanese (Professional)</span>
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Links */}
        <section id="contact" className="py-14 sm:py-16">
          <div
            className="text-[11px] font-medium uppercase tracking-widest text-emerald-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            04 / Contact &amp; Links
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950">
            Get in touch
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600">
            If you are interested in hiring me, please share an email with the job description, and
            I will send a tailored resume.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${emailAddress}?subject=Role%20Inquiry%20%26%20Job%20Description`}
              className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
            >
              <Mail className="h-4 w-4" />
              Email with Job Description
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-zinc-800 transition hover:bg-zinc-50"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied {emailAddress}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy {emailAddress}
                </>
              )}
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <a
              href="https://www.linkedin.com/in/sang-oun-lee/"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-300"
            >
              <div className="flex items-center justify-between text-sm font-medium text-zinc-900">
                <span className="inline-flex items-center gap-2">
                  <ExternalLink className="h-4 w-4 text-zinc-500" />
                  LinkedIn
                </span>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500">Career timeline &amp; credentials</p>
            </a>

            <a
              href="https://scholar.google.com/citations?user=6HxcAtoAAAAJ&hl=en"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-300"
            >
              <div className="flex items-center justify-between text-sm font-medium text-zinc-900">
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-zinc-500" />
                  Google Scholar
                </span>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500">
                Peer-reviewed cyber policy &amp; engineering papers
              </p>
            </a>

            <a
              href="https://blog.naver.com/cyberlupin"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-zinc-300"
            >
              <div className="flex items-center justify-between text-sm font-medium text-zinc-900">
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-zinc-500" />
                  Naver Blog (KR)
                </span>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500">
                Active Korean blog mixing personal thoughts, life, and cyber trends &amp; concepts.
              </p>
            </a>
          </div>
        </section>
      </main>

      <PublicImpactSection />
      <footer className="border-t border-zinc-200 bg-white py-6 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-2 px-5 sm:flex-row sm:items-center sm:px-8">
          <span>Sang Oun Lee · Arlington, VA</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            Public-source portfolio &amp; MVPs
          </span>
        </div>
      </footer>

      {/* MVP Detail Modal */}
      {selectedMvp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedMvp(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div
                  className="text-[11px] font-medium text-emerald-700"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {selectedMvp.category} · {selectedMvp.status}
                </div>
                <h3 className="mt-1 text-lg font-semibold text-zinc-950">{selectedMvp.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMvp(null)}
                className="rounded border border-zinc-200 p-1 text-zinc-500 hover:text-zinc-900"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-zinc-600">{selectedMvp.summary}</p>

            <div className="mt-4 space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-xs">
              <div>
                <span className="font-semibold text-zinc-900">Objective: </span>
                <span className="text-zinc-700">{selectedMvp.preview.objective}</span>
              </div>
              <div>
                <span className="font-semibold text-zinc-900">Public Basis: </span>
                <span className="text-zinc-700">{selectedMvp.preview.publicBasis}</span>
              </div>
              <div>
                <div className="mb-1.5 font-semibold text-zinc-900">Planned Modules:</div>
                <ul className="space-y-1 text-zinc-700">
                  {selectedMvp.preview.modules.map((mod) => (
                    <li key={mod} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-600" />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
</div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedMvp(null)}
                className="rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

          {showAgentDemo && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setShowAgentDemo(false)}
                  className="rounded-md border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                >
                  Close panel ×
                </button>
              </div>
              <MultiAgentReviewDemo />
            </div>
          )}
    </div>
  
      )}
    </div>
  );
}
