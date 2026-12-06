import React, { useEffect, useRef, useState } from 'react';
import {
  CornerDownLeft,
  FileCode2,
  RotateCcw,
  Save,
  Terminal as TerminalIcon,
  Trash2,
  X,
} from 'lucide-react';
import { EditorSession, ShellState } from '../engine/types';
import { getAutocomplete } from '../engine/shell';

export interface TerminalEntry {
  id: number;
  cwd: string;
  user: string;
  hostname: string;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
}

interface TerminalPaneProps {
  shellState: ShellState;
  entries: TerminalEntry[];
  editorSession: EditorSession | null;
  quickCommands?: string[];
  onExecute: (cmd: string) => void;
  onClear: () => void;
  onReset: () => void;
  onSaveEditor: (filePath: string, content: string) => void;
  onCloseEditor: () => void;
  title?: string;
}

function formatPromptPath(cwd: string, home: string): string {
  if (cwd === home) return '~';
  if (cwd.startsWith(home + '/')) return '~' + cwd.slice(home.length);
  return cwd;
}

export const TerminalPane: React.FC<TerminalPaneProps> = ({
  shellState,
  entries,
  editorSession,
  quickCommands = [],
  onExecute,
  onClear,
  onReset,
  onSaveEditor,
  onCloseEditor,
  title = 'bash — yundo@linux-lab',
}) => {
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [editorText, setEditorText] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editorSession) {
      setEditorText(editorSession.content);
      setTimeout(() => editorRef.current?.focus(), 40);
    } else {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [editorSession]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, suggestions]);

  const submitCommand = (rawCmd?: string) => {
    const cmd = (rawCmd ?? input).trim();
    if (!cmd) return;
    setInput('');
    setHistoryIndex(null);
    setSuggestions([]);
    onExecute(cmd);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitCommand();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const { completed, suggestions: matches } = getAutocomplete(input, shellState);
      setInput(completed);
      setSuggestions(matches.length > 1 ? matches : []);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const hist = shellState.history;
      if (hist.length === 0) return;
      const nextIdx = historyIndex === null ? hist.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(hist[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const hist = shellState.history;
      if (historyIndex === null) return;
      if (historyIndex >= hist.length - 1) {
        setHistoryIndex(null);
        setInput('');
      } else {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(hist[nextIdx]);
      }
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      onClear();
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      setInput('');
      setSuggestions([]);
      return;
    }

    if (suggestions.length > 0) {
      setSuggestions([]);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (editorSession) onSaveEditor(editorSession.filePath, editorText);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCloseEditor();
    }
  };

  const promptPath = formatPromptPath(shellState.cwd, shellState.env.HOME || '/home/yundo');

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--terminal-border)] bg-[var(--terminal-bg)] text-[var(--terminal-fg)]">
      {/* Brass-trimmed Console Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--terminal-border)] bg-[var(--terminal-header)] px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--terminal-prompt)]/75" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--terminal-path)]/75" />
            <span className="h-2.5 w-2.5 rounded-full border border-[var(--terminal-muted)]/60" />
          </div>
          <div className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-[var(--terminal-fg)]">
            <TerminalIcon
              className="h-3.5 w-3.5 shrink-0 text-[var(--terminal-prompt)]"
              strokeWidth={1.75}
            />
            <span className="truncate">{title}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="hidden whitespace-nowrap rounded-md border border-[var(--terminal-border)] bg-[var(--terminal-chip-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--terminal-muted)] 2xl:inline">
            Tab 자동완성 · ↑↓ 기록
          </span>
          <button
            type="button"
            onClick={onClear}
            title="화면 지우기 (Ctrl+L)"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs text-[var(--terminal-muted)] transition hover:bg-[var(--terminal-chip-bg)] hover:text-[var(--terminal-fg)]"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">지우기</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            title="실습 환경 초기화"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs text-[var(--terminal-muted)] transition hover:bg-[var(--terminal-chip-bg)] hover:text-[var(--terminal-prompt)]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">초기화</span>
          </button>
        </div>
      </div>

      {/* Interactive Nano / Vi Editor Overlay */}
      {editorSession ? (
        <div className="flex flex-1 flex-col bg-[var(--terminal-bg)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--terminal-border)] bg-[var(--terminal-header)] px-4 py-2 font-mono text-xs">
            <div className="flex items-center gap-2 text-[var(--terminal-prompt)]">
              <FileCode2 className="h-4 w-4" strokeWidth={1.75} />
              <span className="font-semibold uppercase">{editorSession.editorName}</span>
              <span className="text-[var(--terminal-fg)]">{editorSession.filePath}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSaveEditor(editorSession.filePath, editorText)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--patina)] px-3 py-1 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
                저장 후 닫기 (Ctrl+S)
              </button>
              <button
                type="button"
                onClick={onCloseEditor}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--terminal-border)] px-2.5 py-1 text-xs text-[var(--terminal-muted)] transition hover:text-[var(--terminal-fg)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                취소 (Esc)
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 border-b border-[var(--terminal-border)] bg-[var(--terminal-chip-bg)] px-4 py-1.5 text-[11px] text-[var(--terminal-muted)]">
            <span>예시 스크립트 삽입:</span>
            <button
              type="button"
              onClick={() =>
                setEditorText('#!/bin/bash\necho "Hello, $USER!"\necho "Today is $(date)"\n')
              }
              className="rounded-lg border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-0.5 font-mono text-[var(--terminal-prompt)] transition hover:border-[var(--terminal-prompt)]"
            >
              Bash 인사 스크립트
            </button>
          </div>

          <textarea
            ref={editorRef}
            value={editorText}
            onChange={(e) => setEditorText(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            placeholder="# 여기에 파일 내용을 작성해 보세요..."
            className="flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-[var(--terminal-fg)] outline-none placeholder:text-[var(--terminal-muted)]/60"
          />
        </div>
      ) : (
        <>
          {/* Terminal Scrollback Area */}
          <div
            ref={scrollRef}
            onClick={() => inputRef.current?.focus()}
            className="flex-1 cursor-text overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed"
          >
            {/* Welcome Banner */}
            {entries.length === 0 && (
              <div className="mb-3 rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-header)] px-3.5 py-2.5 text-xs text-[var(--terminal-muted)]">
                <span className="font-semibold text-[var(--terminal-prompt)]">
                  쉘리아 대륙 · Shellia Linux 24.04 LTS
                </span>{' '}
                실습 콘솔에 연결되었습니다.{' '}
                <code className="rounded bg-[var(--terminal-chip-bg)] px-1.5 py-0.5 text-[var(--terminal-fg)]">
                  help
                </code>{' '}
                로 지원 명령어를 확인하거나 왼쪽 학습 단계를 시작해 보세요.
              </div>
            )}

            {entries.map((entry) => {
              const pPath = formatPromptPath(entry.cwd, shellState.env.HOME || '/home/yundo');
              return (
                <div key={entry.id} className="mb-2.5">
                  <div className="flex flex-wrap items-baseline gap-1.5 break-all">
                    <span className="font-semibold text-[var(--terminal-prompt)]">
                      {entry.user}@{entry.hostname}
                    </span>
                    <span className="text-[var(--terminal-muted)]">:</span>
                    <span className="font-semibold text-[var(--terminal-path)]">{pPath}</span>
                    <span className="text-[var(--terminal-muted)]">
                      {entry.user === 'root' ? '#' : '$'}
                    </span>
                    <span className="text-[var(--terminal-fg)]">{entry.command}</span>
                  </div>
                  {entry.stdout && (
                    <pre className="mt-1 whitespace-pre-wrap break-words text-[var(--terminal-fg)]/92">
                      {entry.stdout}
                    </pre>
                  )}
                  {entry.stderr && (
                    <pre className="mt-1 whitespace-pre-wrap break-words text-[var(--terminal-error)]">
                      {entry.stderr}
                    </pre>
                  )}
                </div>
              );
            })}

            {/* Active Prompt Line */}
            <div className="flex items-center gap-1.5">
              <span className="shrink-0 font-semibold text-[var(--terminal-prompt)]">
                {shellState.user}@{shellState.hostname}
              </span>
              <span className="shrink-0 text-[var(--terminal-muted)]">:</span>
              <span className="shrink-0 font-semibold text-[var(--terminal-path)]">{promptPath}</span>
              <span className="shrink-0 text-[var(--terminal-muted)]">
                {shellState.user === 'root' ? '#' : '$'}
              </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                placeholder="리눅스 명령어를 입력해 보세요..."
                className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-[var(--terminal-fg)] outline-none placeholder:text-[var(--terminal-muted)]/60"
              />
              <button
                type="button"
                onClick={() => submitCommand()}
                title="실행 (Enter)"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--terminal-prompt)]/20 text-[var(--terminal-prompt)] transition hover:bg-[var(--terminal-prompt)]/35"
              >
                <CornerDownLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>

            {/* Tab Autocomplete Suggestions */}
            {suggestions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-header)] p-2">
                {suggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      const parts = input.split(/\s+/);
                      const endsWithSpace = /\s$/.test(input);
                      if (endsWithSpace) {
                        setInput(input + sug);
                      } else {
                        const last = parts[parts.length - 1];
                        const slash = last.lastIndexOf('/');
                        const dirPart = slash >= 0 ? last.slice(0, slash + 1) : '';
                        const prefix = input.slice(0, input.length - last.length);
                        setInput(prefix + dirPart + sug);
                      }
                      setSuggestions([]);
                      inputRef.current?.focus();
                    }}
                    className="rounded-lg border border-[var(--terminal-border)] bg-[var(--terminal-chip-bg)] px-2 py-0.5 text-xs text-[var(--terminal-path)] transition hover:border-[var(--terminal-path)]"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Command Chips Bar */}
          {quickCommands.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--terminal-border)] bg-[var(--terminal-header)] px-3.5 py-2">
              <span className="mr-1 text-[11px] font-medium text-[var(--terminal-muted)]">
                빠른 입력:
              </span>
              {quickCommands.map((qc) => (
                <button
                  key={qc}
                  type="button"
                  onClick={() => {
                    setInput(qc);
                    inputRef.current?.focus();
                  }}
                  title="클릭해 입력창에 채우기"
                  className="rounded-lg border border-[var(--terminal-border)] bg-[var(--terminal-chip-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--terminal-fg)]/90 transition hover:border-[var(--terminal-prompt)] hover:text-[var(--terminal-prompt)]"
                >
                  {qc}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
