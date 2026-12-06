import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Compass,
  Copy,
  Lightbulb,
  Target,
} from 'lucide-react';
import { Chapter, Mission, ShellState } from '../engine/types';

interface MissionGuideProps {
  chapter: Chapter;
  mission: Mission;
  missionIndex: number;
  totalMissions: number;
  shellState: ShellState;
  isCompleted: boolean;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const MissionGuide: React.FC<MissionGuideProps> = ({
  chapter,
  mission,
  missionIndex,
  totalMissions,
  shellState,
  isCompleted,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}) => {
  const [revealedHints, setRevealedHints] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setRevealedHints(0);
    setCopied(false);
  }, [mission.id]);

  const checkResults = mission.checks.map((c) => ({
    ...c,
    passed: c.check(shellState),
  }));

  const allPassed = checkResults.every((c) => c.passed);

  const handleCopySyntax = async () => {
    try {
      await navigator.clipboard.writeText(mission.concept.syntax);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      {/* Scrollable Content */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* Header Metadata */}
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 font-mono font-semibold text-[var(--primary)] tabular-nums">
              쉘리아 · {chapter.region} ({missionIndex + 1}/{totalMissions})
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-medium text-[var(--fg-muted)]">
              {mission.difficulty}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--patina)]/15 px-2.5 py-0.5 font-semibold text-[var(--patina)]">
                <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} /> 실습 통과
              </span>
            )}
          </div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--fg)]">
            {mission.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">{mission.summary}</p>
        </div>

        {/* Success Celebration Banner */}
        {allPassed && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--patina)]/40 bg-[var(--patina)]/10 px-3.5 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--patina)]/18 text-[var(--patina)]">
                <Award className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--patina)]">실습 통과했습니다.</div>
                <div className="text-[11px] text-[var(--fg-muted)]">
                  이 단계의 모든 검증 조건을 충족했습니다.
                </div>
              </div>
            </div>
            {hasNext && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-[var(--patina)] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
              >
                다음 단계
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        )}

        {/* Mission Objective & Real-Time Checks */}
        <section className="cartographic-grid rounded-2xl border border-[var(--border)] bg-[var(--bg)]/65 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
            <Target className="h-3.5 w-3.5" strokeWidth={1.75} />
            학습 단계 목표
          </div>
          <p className="text-xs leading-relaxed text-[var(--fg)]">{mission.objective}</p>

          <div className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-2.5">
            {checkResults.map((item) => (
              <div
                key={item.id}
                className={`flex items-start gap-2 rounded-xl border px-2.5 py-1.5 text-xs transition ${
                  item.passed
                    ? 'border-[var(--patina)]/35 bg-[var(--patina)]/10 font-medium text-[var(--fg)]'
                    : 'border-[var(--border)]/70 bg-[var(--surface)] text-[var(--fg-muted)]'
                }`}
              >
                {item.passed ? (
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--patina)]"
                    strokeWidth={1.75}
                  />
                ) : (
                  <Circle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--border-strong)]"
                    strokeWidth={1.75}
                  />
                )}
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Core Concept Card */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[var(--fg)]">
            <BookOpen className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={1.75} />
            핵심 개념 및 문법
          </div>
          <p className="text-xs leading-relaxed text-[var(--fg-muted)]">{mission.concept.explanation}</p>

          {/* Syntax Code Block (Cartographer's Console tone) */}
          <div className="relative mt-3 rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-3">
            <button
              type="button"
              onClick={handleCopySyntax}
              title="예시 복사"
              className="absolute right-2 top-2 rounded-lg p-1 text-[var(--terminal-muted)] transition hover:bg-[var(--terminal-chip-bg)] hover:text-[var(--terminal-fg)]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[var(--terminal-path)]" strokeWidth={1.75} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
            <pre className="overflow-x-auto pr-7 font-mono text-xs leading-relaxed text-[var(--terminal-prompt)]">
              {mission.concept.syntax}
            </pre>
          </div>

          {/* Options Table */}
          {mission.concept.options && mission.concept.options.length > 0 && (
            <div className="mt-3 space-y-1.5">
              <div className="text-[11px] font-semibold text-[var(--fg-muted)]">주요 옵션</div>
              <div className="divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)]">
                {mission.concept.options.map((opt) => (
                  <div
                    key={opt.flag}
                    className="flex items-start gap-2.5 bg-[var(--bg)]/55 px-2.5 py-1.5 text-xs"
                  >
                    <code className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--primary)]">
                      {opt.flag}
                    </code>
                    <span className="text-[var(--fg)]">{opt.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tip */}
          {mission.concept.tip && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--surface-subtle)]/75 px-3 py-2 text-xs text-[var(--fg)]">
              <Compass
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]"
                strokeWidth={1.75}
              />
              <span>{mission.concept.tip}</span>
            </div>
          )}
        </section>

        {/* Progressive Hints */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/45 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--fg)]">
              <Lightbulb className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={1.75} />
              <span className="tabular-nums">
                단계별 안내 ({revealedHints}/{mission.hints.length})
              </span>
            </div>
            {revealedHints < mission.hints.length && (
              <button
                type="button"
                onClick={() => setRevealedHints((n) => Math.min(mission.hints.length, n + 1))}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--primary)] transition hover:border-[var(--primary)]"
              >
                안내 열기
              </button>
            )}
          </div>
          {revealedHints > 0 && (
            <div className="mt-2.5 space-y-2">
              {mission.hints.slice(0, revealedHints).map((hint, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--fg)]"
                >
                  <span className="mr-1.5 font-mono font-bold text-[var(--primary)]">
                    #{idx + 1}
                  </span>
                  {hint}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Footer Navigation */}
      <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-subtle)]/55 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onPrev}
          disabled={!hasPrev}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg)] transition hover:border-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          이전 단계
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!hasNext}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--primary)] px-4 py-1.5 text-xs font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          다음 학습 단계
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
};
