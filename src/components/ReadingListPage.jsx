import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import readingListData from '../data/readingList.json';

const IS_DEV = Boolean(import.meta.env.DEV);
const STORAGE_KEY = 'sangoun_reading_list_author_v1';

const TABS = [
  { id: 'summary', label: 'Summary' },
  { id: 'takeaways', label: 'Key Takeaways' },
  { id: 'notes', label: 'My Notes' },
  { id: 'citation', label: 'Citation' },
];

const STATUSES = ['Completed', 'In Progress', 'Reference'];
const DEFAULT_CATEGORIES = [
  'Agentic Security',
  'AI Evals & Risk',
  'Governance & Standards',
];

const EMPTY_FORM = {
  id: null,
  title: '',
  authors: '',
  year: '2026',
  venue: '',
  category: 'Agentic Security',
  status: 'Completed',
  url: '',
  tagsText: '',
  application: '',
  summary: '',
  takeawaysText: '',
  notes: '',
  noteBulletsText: '',
  noteTablesText: '',
  noteImages: [],
  citation: '',
  bibtex: '',
};

function renderInlineMarkdown(text) {
  if (!text) return '';
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return (
        <strong key={idx} className="font-semibold text-zinc-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function parseNoteBlocks(raw) {
  if (!raw || !raw.trim()) return [];
  const normalized = String(raw)
    .replace(/\r\n/g, '\n')
    .replace(/\s+(#{1,3}\s+)/g, '\n\n$1');

  const lines = normalized.split('\n').map((l) => l.trim());
  const blocks = [];
  let heading = '';
  let tableRows = [];

  const isSeparatorRow = (cells) =>
    cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c.trim()));

  const splitRowCells = (line) => {
    if (line.includes('||')) {
      return line.split('||').map((c) => c.trim());
    }
    return line
      .replace(/^\|+/, '')
      .replace(/\|+$/, '')
      .split('|')
      .map((c) => c.trim());
  };

  const flushTable = () => {
    if (!tableRows.length) return;
    const cleaned = tableRows.filter((r) => r.some(Boolean));
    tableRows = [];
    if (cleaned.length >= 2) {
      const headers = cleaned[0];
      const bodyRows = cleaned.slice(1).filter((r) => !isSeparatorRow(r));
      if (headers.length >= 2 && bodyRows.length > 0) {
        blocks.push({ type: 'table', heading, headers, rows: bodyRows });
        heading = '';
        return;
      }
    }
    cleaned.forEach((cells) => {
      blocks.push({ type: 'text', heading, text: cells.join(' / ') });
      heading = '';
    });
  };

  for (const line of lines) {
    if (!line) {
      flushTable();
      continue;
    }
    if (/^#{1,3}\s+/.test(line)) {
      flushTable();
      heading = line.replace(/^#{1,3}\s+/, '').trim();
      continue;
    }
    if (line.includes('||') || /^\|.*\|$/.test(line)) {
      tableRows.push(splitRowCells(line));
      continue;
    }
    flushTable();
    blocks.push({ type: 'text', heading, text: line });
    heading = '';
  }
  flushTable();

  return blocks;
}
function parseBibtex(raw) {
  if (!raw || !raw.trim()) return {};
  const extractField = (name) => {
    const re = new RegExp(
      `${name}\\s*=\\s*(?:\\{([^{}]*(?:\\{[^{}]*\\}[^{}]*)*)\\}|"([^"]*)")`,
      'i'
    );
    const m = raw.match(re);
    return m ? (m[1] || m[2] || '').replace(/\s+/g, ' ').trim() : '';
  };

  const title = extractField('title').replace(/[{}]/g, '');
  const authors = extractField('author')
    .replace(/\s+and\s+/gi, ', ')
    .replace(/[{}]/g, '');
  const year = extractField('year');
  const venue =
    extractField('booktitle') ||
    extractField('journal') ||
    extractField('publisher') ||
    extractField('organization') ||
    '';
  const url = extractField('url');
  const citation = title
    ? `${authors || 'Author'}. (${year || 'n.d.'}). ${title}.${venue ? ` ${venue}.` : ''}`
    : '';

  return { title, authors, year, venue, url, citation };
}

function loadInitialItems() {
  const base = Array.isArray(readingListData) ? readingListData : [];
  if (!IS_DEV) return base;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : base;
  } catch {
    return base;
  }
}

function NoteBlocksView({ blocks }) {
  if (!blocks.length) return null;
  return (
    <div className="space-y-4">
      {blocks.map((blk, idx) => {
        if (blk.type === 'table') {
          return (
            <div key={idx} className="space-y-1.5">
              {blk.heading && (
                <div
                  className="text-[11px] font-semibold text-zinc-800"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {blk.heading}
                </div>
              )}
              <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50">
                      {blk.headers.map((h, hIdx) => (
                        <th
                          key={hIdx}
                          className="whitespace-nowrap px-3 py-2 font-semibold text-zinc-900"
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          {renderInlineMarkdown(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {blk.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-zinc-100 last:border-b-0">
                        {blk.headers.map((_, cIdx) => (
                          <td key={cIdx} className="px-3 py-2 align-top text-zinc-700">
                            {renderInlineMarkdown(row[cIdx] || '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        return (
          <div
            key={idx}
            className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-emerald-950"
          >
            {blk.heading && (
              <div
                className="mb-1 text-[11px] font-semibold text-emerald-900"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {blk.heading}
              </div>
            )}
            <p>{renderInlineMarkdown(blk.text)}</p>
          </div>
        );
      })}
    </div>
  );
}

export default function ReadingListPage() {
  const [items, setItems] = useState(loadInitialItems);
  const [mode, setMode] = useState('reader');
  const isAuthor = IS_DEV && mode === 'author';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [activeId, setActiveId] = useState(() => loadInitialItems()[0]?.id || null);
  const [activeTab, setActiveTab] = useState('summary');
  const [copiedKey, setCopiedKey] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newCategory, setNewCategory] = useState('');
  const [customCategories, setCustomCategories] = useState([]);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef(null);
  const imgInputRef = useRef(null);

  useEffect(() => {
    if (!IS_DEV) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items]);

  const allCategories = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    customCategories.forEach((c) => set.add(c));
    items.forEach((it) => {
      if (it.category) set.add(it.category);
    });
    return Array.from(set);
  }, [items, customCategories]);

  const filterCategories = useMemo(() => ['All', ...allCategories], [allCategories]);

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

  const previewBlocks = useMemo(
    () => parseNoteBlocks([form.noteTablesText, form.notes].filter(Boolean).join('\n\n')),
    [form.noteTablesText, form.notes]
  );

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

  const openCreateForm = () => {
    setForm({ ...EMPTY_FORM, category: allCategories[0] || 'Agentic Security' });
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setForm({
      id: item.id,
      title: item.title || '',
      authors: item.authors || '',
      year: item.year || '',
      venue: item.venue || '',
      category: item.category || allCategories[0] || 'Agentic Security',
      status: STATUSES.includes(item.status) ? item.status : 'Completed',
      url: item.url || '',
      tagsText: (item.tags || []).join(', '),
      application: item.application || '',
      summary: item.summary || '',
      takeawaysText: (item.takeaways || []).join('\n'),
      notes: item.notes || '',
      noteBulletsText: (item.noteBullets || []).join('\n'),
      noteTablesText: item.noteTablesText || '',
      noteImages: Array.isArray(item.noteImages) ? item.noteImages : [],
      citation: item.citation || '',
      bibtex: item.bibtex || '',
    });
    setFormError('');
    setShowForm(true);
  };

  const handleParseBibtex = () => {
    const parsed = parseBibtex(form.bibtex);
    if (!parsed.title) {
      setFormError('Could not extract title from BibTeX.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      title: parsed.title || prev.title,
      authors: parsed.authors || prev.authors,
      year: parsed.year || prev.year,
      venue: parsed.venue || prev.venue,
      url: parsed.url || prev.url,
      citation: parsed.citation || prev.citation,
    }));
    setFormError('');
  };

  const handleAddCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (!allCategories.includes(trimmed)) {
      setCustomCategories((prev) => [...prev, trimmed]);
    }
    setForm((prev) => ({ ...prev, category: trimmed }));
    setNewCategory('');
  };

  const handleImagePaste = (e) => {
    const itemsList = e.clipboardData?.items || [];
    for (const item of itemsList) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (!file) continue;
        const reader = new FileReader();
        reader.onload = () => {
          setForm((prev) => ({
            ...prev,
            noteImages: [...prev.noteImages, { src: String(reader.result), caption: '' }],
          }));
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        noteImages: [...prev.noteImages, { src: String(reader.result), caption: '' }],
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Title is required.');
      return;
    }

    const record = {
      id: form.id || `ref-${Date.now()}`,
      title: form.title.trim(),
      authors: form.authors.trim() || 'Unknown Author',
      year: form.year.trim() || '2026',
      venue: form.venue.trim(),
      category: form.category,
      status: form.status,
      url: form.url.trim(),
      tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
      application: form.application.trim(),
      summary: form.summary.trim(),
      takeaways: form.takeawaysText.split('\n').map((l) => l.trim()).filter(Boolean),
      notes: form.notes.trim(),
      noteBullets: form.noteBulletsText.split('\n').map((l) => l.trim()).filter(Boolean),
      noteTablesText: form.noteTablesText.trim(),
      noteImages: form.noteImages,
      citation:
        form.citation.trim() ||
        `${form.authors.trim() || 'Author'}. (${form.year.trim() || '2026'}). ${form.title.trim()}.`,
      bibtex: form.bibtex.trim(),
    };

    if (form.id) {
      setItems((prev) => prev.map((it) => (it.id === form.id ? record : it)));
    } else {
      setItems((prev) => [record, ...prev]);
    }

    setActiveId(record.id);
    setActiveTab('notes');
    setShowForm(false);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this reference from your local list?')) return;
    setItems((prev) => {
      const next = prev.filter((it) => it.id !== id);
      if (activeId === id) setActiveId(next[0]?.id || null);
      return next;
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'readingList.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!Array.isArray(parsed)) {
          alert('JSON must be an array.');
          return;
        }
        setItems(parsed);
        setActiveId(parsed[0]?.id || null);
      } catch {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section className="mx-auto max-w-4xl px-5 py-12 text-zinc-900">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <div
            className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-700"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <BookOpen className="h-4 w-4" />
            Reading List &amp; Research Notes
            {!IS_DEV && (
              <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] text-zinc-500">
                READ-ONLY
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
            Annotated Reading List
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Papers, frameworks, and technical notes on cybersecurity GRC, AI governance, and agentic risk.
          </p>
        </div>

        {IS_DEV && (
          <div
            className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-1 text-[11px]"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <button
              type="button"
              onClick={() => { setMode('reader'); setShowForm(false); }}
              className={`rounded-md px-3 py-1 transition ${
                mode === 'reader' ? 'bg-white font-medium text-zinc-950 shadow-sm' : 'text-zinc-500'
              }`}
            >
              Reader
            </button>
            <button
              type="button"
              onClick={() => setMode('author')}
              className={`rounded-md px-3 py-1 transition ${
                mode === 'author' ? 'bg-emerald-700 font-medium text-white shadow-sm' : 'text-zinc-500'
              }`}
            >
              Author (Local)
            </button>
          </div>
        )}
      </div>

      {isAuthor && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 px-4 py-3">
          <span
            className="text-[11px] text-emerald-900"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            Local Author Mode · Export JSON → replace <code>src/data/readingList.json</code> → git push
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Paper
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-700 hover:bg-zinc-50"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>
      )}

      {isAuthor && showForm && (
        <form
          onSubmit={handleSaveForm}
          className="mt-5 space-y-4 rounded-xl border border-zinc-900 bg-zinc-50 p-5"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
            <h2
              className="text-xs font-semibold uppercase tracking-wider text-zinc-900"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {form.id ? 'Edit Paper' : 'Add Paper'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-zinc-500 hover:text-zinc-900">
              <X className="h-4 w-4" />
            </button>
          </div>

          {formError && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-700">BibTeX (optional auto-fill)</label>
              <button
                type="button"
                onClick={handleParseBibtex}
                className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100"
              >
                Parse BibTeX
              </button>
            </div>
            <textarea
              rows={3}
              value={form.bibtex}
              onChange={(e) => setForm({ ...form, bibtex: e.target.value })}
              placeholder="@article{...}"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-[11px] text-zinc-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-xs text-zinc-700">
              Title *
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs text-zinc-700">
              Authors
              <input
                type="text"
                value={form.authors}
                onChange={(e) => setForm({ ...form, authors: e.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs text-zinc-700">
              Year
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs text-zinc-700">
              Venue / Publisher
              <input
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
            </label>
            <div className="text-xs text-zinc-700">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
              >
                {allCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="mt-1.5 flex gap-1.5">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New category..."
                  className="flex-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-[11px]"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-medium hover:bg-zinc-100"
                >
                  + Add
                </button>
              </div>
            </div>
            <label className="block text-xs text-zinc-700">
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-zinc-700">
              Source URL
              <input
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs text-zinc-700">
              Linked MVP / Case
              <input
                type="text"
                value={form.application}
                onChange={(e) => setForm({ ...form, application: e.target.value })}
                placeholder="e.g. MCP Matrix MVP"
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
              />
            </label>
          </div>

          <label className="block text-xs text-zinc-700">
            Tags (comma-separated)
            <input
              type="text"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
            />
          </label>

          <label className="block text-xs text-zinc-700">
            Summary
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
            />
          </label>

          <label className="block text-xs text-zinc-700">
            Key Takeaways (one per line)
            <textarea
              rows={3}
              value={form.takeawaysText}
              onChange={(e) => setForm({ ...form, takeawaysText: e.target.value })}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
            />
          </label>

          <label className="block text-xs text-zinc-700">
            My Notes (short text)
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
            />
          </label>

          <label className="block text-xs text-zinc-700">
            My Notes Bullets (one per line)
            <textarea
              rows={3}
              value={form.noteBulletsText}
              onChange={(e) => setForm({ ...form, noteBulletsText: e.target.value })}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
            />
          </label>

          <div className="space-y-2">
            <label className="block text-xs text-zinc-700">
              My Notes Tables &amp; Sections (Markdown or ||-joined paste)
              <textarea
                rows={5}
                value={form.noteTablesText}
                onChange={(e) => setForm({ ...form, noteTablesText: e.target.value })}
                placeholder={'## Overview\n| Col 1 | Col 2 |\n| --- | --- |\n| A | B |'}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 font-mono text-[11px] text-zinc-900"
              />
            </label>
            {previewBlocks.length > 0 && (
              <div className="rounded-lg border border-zinc-200 bg-white p-3">
                <div
                  className="mb-2 text-[10px] font-medium uppercase tracking-wider text-zinc-400"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  Live Preview
                </div>
                <NoteBlocksView blocks={previewBlocks} />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div
              onPaste={handleImagePaste}
              tabIndex={0}
              className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white p-4 text-center text-xs text-zinc-500 outline-none focus:border-emerald-600"
            >
              <ImageIcon className="mb-1 h-4 w-4 text-zinc-400" />
              <p>Click here and press Cmd/Ctrl+V to paste a screenshot</p>
              <button
                type="button"
                onClick={() => imgInputRef.current?.click()}
                className="mt-2 rounded border border-zinc-300 px-2.5 py-1 text-[11px] text-zinc-700 hover:bg-zinc-50"
              >
                Or upload image file
              </button>
              <input
                ref={imgInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageFile}
                className="hidden"
              />
            </div>

            {form.noteImages.length > 0 && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {form.noteImages.map((img, idx) => (
                  <div key={idx} className="relative overflow-hidden rounded-lg border border-zinc-200 bg-white">
                    <img src={img.src} alt="" className="h-24 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          noteImages: prev.noteImages.filter((_, i) => i !== idx),
                        }))
                      }
                      className="absolute right-1 top-1 rounded-full bg-zinc-900/80 p-1 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="block text-xs text-zinc-700">
            Citation (APA)
            <input
              type="text"
              value={form.citation}
              onChange={(e) => setForm({ ...form, citation: e.target.value })}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-700 hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              Save Paper
            </button>
          </div>
        </form>
      )}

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
          {filterCategories.map((c) => (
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

      <div className="mt-6 space-y-3">
        {filtered.map((item) => {
          const isOpen = activeId === item.id;
          const noteBullets = Array.isArray(item.noteBullets) ? item.noteBullets : [];
          const noteImages = Array.isArray(item.noteImages) ? item.noteImages : [];
          const noteBlocks = parseNoteBlocks(
            [item.noteTablesText, item.notes].filter(Boolean).join('\n\n')
          );

          return (
            <article
              key={item.id}
              className={`rounded-xl border transition ${
                isOpen ? 'border-zinc-900 bg-white shadow-sm' : 'border-zinc-200 bg-white hover:border-zinc-400'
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
                    {item.year && (<><span>·</span><span>{item.year}</span></>)}
                    {item.venue && (<><span>·</span><span>{item.venue}</span></>)}
                    {item.status && (<><span>·</span><span>{item.status}</span></>)}
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-zinc-950">{item.title}</h2>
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

                    <div
                      className="flex flex-wrap items-center gap-3 text-[11px]"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-zinc-700 hover:text-zinc-950"
                        >
                          Source
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {isAuthor && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                            className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="inline-flex items-center gap-1 text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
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
                        {noteBullets.length > 0 && (
                          <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 text-emerald-950">
                            <ul className="list-disc space-y-1 pl-4">
                              {noteBullets.map((b, idx) => (
                                <li key={idx}>{renderInlineMarkdown(b)}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <NoteBlocksView blocks={noteBlocks} />

                        {!noteBullets.length && !noteBlocks.length && !noteImages.length && (
                          <p className="text-zinc-500">No personal notes yet.</p>
                        )}

                        {noteImages.length > 0 && (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {noteImages.map((img, idx) => {
                              const src = typeof img === 'string' ? img : img.src;
                              const caption = typeof img === 'string' ? '' : img.caption;
                              return (
                                <figure key={idx} className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
                                  <img src={src} alt={caption || `Note image ${idx + 1}`} className="w-full object-contain" />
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
              ? isAuthor
                ? 'Reading list is empty. Click "Add Paper" to start.'
                : 'No references published yet.'
              : 'No matching references found.'}
          </div>
        )}
      </div>
    </section>
  );
}
