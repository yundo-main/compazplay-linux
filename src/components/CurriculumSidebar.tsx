import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Circle, Compass, RotateCcw, Search } from 'lucide-react';
import { Chapter } from '../engine/types';

interface CurriculumSidebarProps {
  chapters: Chapter[];
  activeMissionId: string;
  completedIds: Set<string>;
  onSelectMission: (missionId: string) => void;
  onResetAllProgress: () => void;
}

export const CurriculumSidebar: React.FC<CurriculumSidebarProps> = ({
  chapters,
  activeMissionId,
  completedIds,
  onSelectMission,
  onResetAllProgress,
}) => {
  const [search, setSearch] = useState('');
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    chapters.forEach((ch) => {
      initial[ch.id] = ch.missions.some((m) => m.id === activeMissionId) || ch.number <= 2;
    });
    return initial;
  });

  const toggleChapter = (id: string) => {
    setOpenChapters((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const query = search.trim().toLowerCase();

  return (
    <aside className="flex h-full flex-col overflow-hidden border-r border-[var(--border)] bg-[var(--surface)]">
      {/* Route Header & Search */}
      <div className="border-b border-[var(--border)] p-3">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[var(--fg-muted)]">
          <Compass className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={1.75} />
          <span>쉘리아 대륙 학습 항로</span>
        </div>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--fg-muted)]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="항로·명령어 검색 (예: chmod, grep)..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--fg)] outline-none transition focus:border-[var(--primary)] placeholder:text-[var(--fg-muted)]"
          />
        </div>
      </div>

      {/* Chapters List */}
      <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
        {chapters.map((chapter) => {
          const filteredMissions = query
            ? chapter.missions.filter(
                (m) =>
                  m.title.toLowerCase().includes(query) ||
                  m.summary.toLowerCase().includes(query) ||
                  m.concept.syntax.toLowerCase().includes(query) ||
                  chapter.title.toLowerCase().includes(query),
              )
            : chapter.missions;

          if (query && filteredMissions.length === 0) return null;

          const doneCount = chapter.missions.filter((m) => completedIds.has(m.id)).length;
          const allDone = doneCount === chapter.missions.length;
          const isOpen =
            query
              ? true
              : !!openChapters[chapter.id] || chapter.missions.some((m) => m.id === activeMissionId);

          return (
            <div
              key={chapter.id}
              className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]/55"
            >
              <button
                type="button"
                onClick={() => toggleChapter(chapter.id)}
                className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left transition hover:bg-[var(--surface-subtle)]/70"
              >
                <div className="flex min-w-0 items-center gap-2">
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" strokeWidth={1.75} />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" strokeWidth={1.75} />
                  )}
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] font-bold text-[var(--primary)] tabular-nums">
                    {String(chapter.number).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[10px] font-semibold text-[var(--primary)]">
                      {chapter.region}
                    </div>
                    <div className="truncate text-xs font-semibold text-[var(--fg)]">
                      {chapter.title}
                    </div>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                    allDone
                      ? 'bg-[var(--patina)]/15 text-[var(--patina)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
                  }`}
                >
                  {doneCount}/{chapter.missions.length}
                </span>
              </button>

              {isOpen && (
                <div className="space-y-0.5 border-t border-[var(--border)] bg-[var(--surface)] p-1.5">
                  {filteredMissions.map((mission) => {
                    const isActive = mission.id === activeMissionId;
                    const isDone = completedIds.has(mission.id);
                    return (
                      <button
                        key={mission.id}
                        type="button"
                        onClick={() => onSelectMission(mission.id)}
                        className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition ${
                          isActive
                            ? 'bg-[var(--primary)]/12 font-semibold text-[var(--fg)] ring-1 ring-[var(--primary)]/45'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)]/75 hover:text-[var(--fg)]'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--patina)]"
                            strokeWidth={1.75}
                          />
                        ) : (
                          <Circle
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              isActive ? 'text-[var(--primary)]' : 'text-[var(--border-strong)]'
                            }`}
                            strokeWidth={1.75}
                          />
                        )}
                        <span className="min-w-0 flex-1 truncate">{mission.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Reset */}
      <div className="border-t border-[var(--border)] p-2.5">
        <button
          type="button"
          onClick={onResetAllProgress}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-1.5 text-[11px] font-medium text-[var(--fg-muted)] transition hover:border-[var(--danger)] hover:text-[var(--danger)]"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
          학습 항로 기록 초기화
        </button>
      </div>
    </aside>
  );
};
