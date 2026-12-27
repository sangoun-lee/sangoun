import React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';

const PUBLIC_WORKS = [
  {
    org: 'City of Chicago · Dept. of Technology & Innovation',
    period: '2020 – 2022',
    title: 'Enterprise Information Security & Technology Policy Overhaul',
    summary:
      'Overhauled the City’s Information Security & Technology Policy to align with NIST SP 800-53 Rev. 5, standardized data classification across 20+ departments, and rolled out compliance training for 1,200+ employees.',
    tags: ['NIST 800-53 Rev. 5', 'Data Classification', 'PCI-DSS / HITECH'],
    label: 'View Official Policy',
    url: 'https://www.chicago.gov/city/en/depts/dti/supp_info/information-security-policy.html',
  },
  {
    org: 'Korea Internet & Security Agency (KISA)',
    period: '2014 – 2016',
    title: '2015 U.S.–ROK Presidential Summit — Increasing Cyber Collaboration',
    summary:
      'Advised the Presidential Cybersecurity Secretariat for the 2015 U.S.–ROK Presidential Summit (referenced under the "Increasing Cyber Collaboration" section of the White House Joint Fact Sheet), while aligning Korea’s ISMS framework with ISO 27001:2013 and NIST SP 800-53 Rev. 4.',
    tags: ['U.S.–ROK Summit', 'ISMS Reform', 'ISO 27001:2013'],
    label: 'View White House Archive',
    url: 'https://obamawhitehouse.archives.gov/the-press-office/2015/10/16/joint-fact-sheet-united-states-republic-korea-alliance-shared-values-new',
  },
];

export default function PublicImpactSection() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-12">
      <div className="border-b border-zinc-200 pb-4">
        <div
          className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <ShieldCheck className="h-4 w-4" />
          Public-Sector Artifacts
        </div>
        <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
          Selected Public-Sector Impact
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {PUBLIC_WORKS.map((item) => (
          <article
            key={item.url}
            className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-400"
          >
            <div>
              <div
                className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                <span className="text-emerald-700">{item.org}</span>
                <span>{item.period}</span>
              </div>
              <h3 className="mt-2 text-base font-semibold text-zinc-950">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                {item.summary}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] text-zinc-600"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-zinc-100">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-900 hover:text-emerald-700"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {item.label}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
