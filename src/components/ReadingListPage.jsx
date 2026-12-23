import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Search,
  Tag,
} from 'lucide-react';
import readingListData from '../data/readingList.json';

const TABS = [
  { id: 'summary', label: 'Summary' },
  { id: 'takeaways', label: 'Key Takeaways' },
  { id: 'notes', label: 'My Notes' },
  { id: 'citation', label: 'Citation' },
];

export default function ReadingListPage() {
  const items = Array.isArray(readingListData) ? readingListData : [];

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [activeId, setActiveId] = useState(items[0]?.id || null);
  const [activeTab, setActiveTab] = useState('summary');
  const [copiedKey, setCopiedKey] = useState(null);

  const categories = useMemo(() => {
    const set = new Set();
    items.forEach((it) => {
      if (it.category) set.add(it.category);
    });
    return ['All', ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchQ =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.authors || '').toLowerCase().includes(q) ||
        (item.venue || '').toLowerCase().includes(q) ||
        (item.application || '').toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQ;
    });
  }, [items, query, category]);

  const handleSelect = (id) => {
    if (activeId === id) {
      setActiveId(null);
      return;
    }
    setActiveId(id);
    setActiveTab('summary');
  };

  const handleCopy = (key, text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 text-zinc-900">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6">
        <div
          className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-emerald-700"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Reading List &amp; Research Notes
          </span>
          <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] text-zinc-500">
            READ-ONLY
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
          Annotated Reading List
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Papers, frameworks, and technical notes on cybersecurity GRC, AI governance, and agentic risk.
        </p>
      </div>

      {/* Filter & Search */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, author, venue, tag..."
            className="w-full rounded-md border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs text-zinc-900 outline-none focus:border-zinc-400 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-md px-2.5 py-1.5 text-[11px] transition ${
                category === c
                  ? 'bg-zinc-900 font-medium text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
              }`}
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Items */}
      <div className="mt-6 space-y-3">
        {filtered.map((item) => {
          const isOpen = activeId === item.id;
          const noteBullets = Array.isArray(item.noteBullets) ? item.noteBullets : [];
          const noteImages = Array.isArray(item.noteImages) ? item.noteImages : [];

          return (
            <article
              key={item.id}
              className={`rounded-xl border transition ${
                isOpen
                  ? 'border-zinc-900 bg-white shadow-sm'
                  : 'border-zinc-200 bg-white hover:border-zinc-400'
              }`}
            >
              <button
                type="button"
                onClick={() => handleSelect(item.id)}
                className="flex w-full flex-col justify-between gap-2 p-4 text-left sm:flex-row sm:items-start sm:p-5"
              >
                <div className="min-w-0 flex-1">
                  <div
                    className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {item.category && <span className="text-emerald-700">{item.category}</span>}
                    {item.year && (
                      <>
                        <span>·</span>
                        <span>{item.year}</span>
                      </>
                    )}
                    {item.venue && (
                      <>
                        <span>·</span>
                        <span>{item.venue}</span>
                      </>
                    )}
                    {item.status && (
                      <>
                        <span>·</span>
                        <span>{item.status}</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-zinc-950">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-600">{item.authors}</p>
                  {(item.tags || []).length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] text-zinc-600"
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          <Tag className="h-2.5 w-2.5" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <span
                  className="shrink-0 text-[11px] font-medium text-zinc-500"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {isOpen ? 'Close −' : 'Open notes +'}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-zinc-200 bg-zinc-50/70 px-4 pb-5 pt-4 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
                    <div
                      className="inline-flex flex-wrap gap-1 rounded-lg border border-zinc-200 bg-white p-1 text-[11px]"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {TABS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveTab(t.id)}
                          className={`rounded-md px-2.5 py-1 transition ${
                            activeTab === t.id
                              ? 'bg-zinc-900 font-medium text-white'
                              : 'text-zinc-600 hover:text-zinc-950'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-700 hover:text-zinc-950"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        Source
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="mt-4 text-xs leading-relaxed text-zinc-800">
                    {activeTab === 'summary' && (
                      <div className="space-y-3">
                        <p>{item.summary || 'Summary pending.'}</p>
                        {item.application && (
                          <div
                            className="inline-flex flex-wrap items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] text-zinc-700"
                            style={{ fontFamily: "'JetBrains Mono', monospace" }}
                          >
                            <span className="text-zinc-400">Linked:</span>
                            <span className="font-medium text-emerald-700">{item.application}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'takeaways' && (
                      (item.takeaways || []).length > 0 ? (
                        <ul className="list-disc space-y-1.5 pl-4">
                          {item.takeaways.map((point, idx) => (
                            <li key={idx}>{point}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-zinc-500">No takeaways yet.</p>
                      )
                    )}

                    {activeTab === 'notes' && (
                      <div className="space-y-4">
                        {(item.notes || noteBullets.length > 0) ? (
                          <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 text-emerald-950">
                            {item.notes && <p className="mb-2">{item.notes}</p>}
                            {noteBullets.length > 0 && (
                              <ul className="list-disc space-y-1 pl-4">
                                {noteBullets.map((b, idx) => (
                                  <li key={idx}>{b}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ) : (
                          <p className="text-zinc-500">No personal notes yet.</p>
                        )}

                        {noteImages.length > 0 && (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {noteImages.map((img, idx) => {
                              const src = typeof img === 'string' ? img : img.src;
                              const caption = typeof img === 'string' ? '' : img.caption;
                              return (
                                <figure
                                  key={idx}
                                  className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
                                >
                                  <img
                                    src={src}
                                    alt={caption || `Note attachment ${idx + 1}`}
                                    className="w-full object-contain"
                                  />
                                  {caption && (
                                    <figcaption className="border-t border-zinc-100 px-2.5 py-1.5 text-[11px] text-zinc-500">
                                      {caption}
                                    </figcaption>
                                  )}
                                </figure>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'citation' && (
                      <div className="space-y-2.5">
                        <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
                          <code
                            className="text-[11px] text-zinc-700"
                            style={{ fontFamily: "'JetBrains Mono', monospace" }}
                          >
                            {item.citation || 'Citation pending.'}
                          </code>
                          {item.citation && (
                            <button
                              type="button"
                              onClick={() => handleCopy(`${item.id}-apa`, item.citation)}
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                            >
                              {copiedKey === `${item.id}-apa` ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  Copy APA
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {item.bibtex && (
                          <div className="rounded-lg border border-zinc-200 bg-white p-3.5">
                            <div className="mb-2 flex items-center justify-between">
                              <span
                                className="text-[10px] font-medium uppercase tracking-wider text-zinc-400"
                                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                              >
                                BibTeX
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(`${item.id}-bib`, item.bibtex)}
                                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[10px] font-medium text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                              >
                                {copiedKey === `${item.id}-bib` ? 'Copied' : 'Copy BibTeX'}
                              </button>
                            </div>
                            <pre
                              className="overflow-x-auto text-[11px] text-zinc-700"
                              style={{ fontFamily: "'JetBrains Mono', monospace" }}
                            >
                              {item.bibtex}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 py-10 text-center text-xs text-zinc-500">
            {items.length === 0
              ? 'Reading list is empty. Export JSON from Author Mode into src/data/readingList.json and push to publish.'
              : 'No matching references found.'}
          </div>
        )}
      </div>
    </section>
  );
}
