import React, { useMemo, useState } from 'react';
import { BookOpen, Play, Search, Terminal } from 'lucide-react';
import { COMMAND_DOCS } from '../data/cheatsheet';

interface CheatsheetViewProps {
  onTryInSandbox: (command: string) => void;
}

const CATEGORIES = ['전체', '탐색', '파일관리', '텍스트', '검색', '권한', '시스템', '운영', '네트워크'];

export const CheatsheetView: React.FC<CheatsheetViewProps> = ({ onTryInSandbox }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('전체');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COMMAND_DOCS.filter((doc) => {
      const catMatch = category === '전체' || doc.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.syntax.toLowerCase().includes(q) ||
        doc.flags.some((f) => f.flag.toLowerCase().includes(q) || f.desc.toLowerCase().includes(q))
      );
    });
  }, [search, category]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      {/* Header Banner */}
      <section className="cartographic-grid flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--primary)]">
            <BookOpen className="h-3 w-3" strokeWidth={1.75} />
            쉘리아 대륙 명령어 기록보관소
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--fg)]">
            리눅스 기초 명령어 도감
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
            실무에서 자주 사용하는 핵심 리눅스 명령어와 옵션을 찾아보고, 자유 실습 콘솔에서 바로 실행해 보세요.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--fg-muted)]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="명령어 또는 기능 검색 (예: 권한, 압축)..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2 pl-9 pr-3 text-xs text-[var(--fg)] outline-none transition focus:border-[var(--primary)] placeholder:text-[var(--fg-muted)]"
          />
        </div>
      </section>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              category === cat
                ? 'bg-[var(--primary)] font-semibold text-[var(--primary-fg)]'
                : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--primary)] hover:text-[var(--fg)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((doc) => (
          <article
            key={doc.name}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--border-strong)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-[var(--primary)]" strokeWidth={1.75} />
                  <h3 className="font-mono text-base font-bold text-[var(--fg)]">{doc.name}</h3>
                </div>
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--fg-muted)]">
                  {doc.category}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--fg-muted)]">{doc.summary}</p>

              <div className="mt-3 rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-3 py-2 font-mono text-xs text-[var(--terminal-prompt)]">
                {doc.syntax}
              </div>

              {doc.flags.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {doc.flags.map((f) => (
                    <div key={f.flag} className="flex items-baseline gap-2 text-xs">
                      <code className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--primary)]">
                        {f.flag}
                      </code>
                      <span className="text-[var(--fg-muted)]">{f.desc}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3">
              {doc.examples.map((ex) => (
                <div
                  key={ex.cmd}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)]/75 bg-[var(--bg)]/65 px-2.5 py-1.5"
                >
                  <div className="min-w-0">
                    <div className="truncate font-mono text-xs font-medium text-[var(--fg)]">
                      {ex.cmd}
                    </div>
                    <div className="text-[11px] text-[var(--fg-muted)]">{ex.desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTryInSandbox(ex.cmd)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[var(--patina)]/14 px-2.5 py-1 text-[11px] font-semibold text-[var(--patina)] transition hover:bg-[var(--patina)] hover:text-white"
                  >
                    <Play className="h-3 w-3" strokeWidth={1.75} />
                    실행
                  </button>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
