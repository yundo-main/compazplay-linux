import React, { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  Link2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { DirNode, ShellState } from '../engine/types';
import { formatOctal, formatPermissions, getNode } from '../engine/vfs';

interface StateInspectorProps {
  shellState: ShellState;
}

export const StateInspector: React.FC<StateInspectorProps> = ({ shellState }) => {
  const [tab, setTab] = useState<'files' | 'procs' | 'env'>('files');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    '/': true,
    '/home': true,
    '/home/yundo': true,
    '/home/yundo/workspace': true,
    '/var': false,
    '/var/log': false,
    '/etc': false,
  });
  const [previewPath, setPreviewPath] = useState<string | null>(null);

  const toggleDir = (path: string) => {
    setExpanded((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const previewNode = previewPath ? getNode(shellState.fs, previewPath) : null;

  const renderTreeNodes = (dir: DirNode, basePath: string, depth: number) => {
    const entries = Object.values(dir.children).sort((a, b) => {
      if (a.type === 'dir' && b.type !== 'dir') return -1;
      if (a.type !== 'dir' && b.type === 'dir') return 1;
      return a.name.localeCompare(b.name);
    });

    return entries.map((node) => {
      const fullPath = basePath === '/' ? `/${node.name}` : `${basePath}/${node.name}`;
      const isDir = node.type === 'dir';
      const isCwd = fullPath === shellState.cwd;
      const isOpen = !!expanded[fullPath] || shellState.cwd.startsWith(fullPath + '/');

      return (
        <div key={fullPath}>
          <button
            type="button"
            onClick={() => {
              if (isDir) {
                toggleDir(fullPath);
              } else {
                setPreviewPath(fullPath);
              }
            }}
            style={{ paddingLeft: `${depth * 10 + 6}px` }}
            title={`${fullPath} (${formatPermissions(node)}, ${node.owner}:${node.group})`}
            className={`group flex w-full items-center justify-between gap-1.5 rounded-lg py-1 pr-2 text-left text-xs transition ${
              isCwd
                ? 'bg-[var(--primary)]/14 font-semibold text-[var(--fg)]'
                : previewPath === fullPath
                  ? 'bg-[var(--patina)]/12 font-medium text-[var(--patina)]'
                  : 'text-[var(--fg)] hover:bg-[var(--surface-subtle)]/75'
            }`}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              {isDir ? (
                <>
                  {isOpen ? (
                    <ChevronDown className="h-3 w-3 shrink-0 text-[var(--fg-muted)]" strokeWidth={1.75} />
                  ) : (
                    <ChevronRight className="h-3 w-3 shrink-0 text-[var(--fg-muted)]" strokeWidth={1.75} />
                  )}
                  {isOpen ? (
                    <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" strokeWidth={1.75} />
                  ) : (
                    <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" strokeWidth={1.75} />
                  )}
                </>
              ) : node.type === 'symlink' ? (
                <>
                  <span className="w-3 shrink-0" />
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-[var(--patina)]" strokeWidth={1.75} />
                </>
              ) : (
                <>
                  <span className="w-3 shrink-0" />
                  <FileText
                    className={`h-3.5 w-3.5 shrink-0 ${
                      (node.permissions & 0o100) !== 0
                        ? 'text-[var(--patina)]'
                        : 'text-[var(--fg-muted)]'
                    }`}
                    strokeWidth={1.75}
                  />
                </>
              )}
              <span className="truncate font-mono text-[11.5px]">
                {node.name}
                {node.type === 'symlink' ? ` → ${node.target}` : ''}
              </span>
              {isCwd && (
                <span className="rounded bg-[var(--primary)]/18 px-1 font-mono text-[10px] font-bold text-[var(--primary)]">
                  PWD
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1 font-mono text-[10px] text-[var(--fg-muted)] tabular-nums">
              {node.owner !== 'yundo' && node.owner !== 'root' && (
                <span className="font-semibold text-[var(--primary)]">{node.owner}</span>
              )}
              <span
                title={formatPermissions(node)}
                className={`rounded px-1 py-0.2 ${
                  (node.permissions & 0o777) === 0o600
                    ? 'bg-[var(--primary)]/16 font-semibold text-[var(--primary)]'
                    : (node.permissions & 0o100) !== 0 && node.type === 'file'
                      ? 'bg-[var(--patina)]/16 font-semibold text-[var(--patina)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
                }`}
              >
                {formatOctal(node.permissions)}
              </span>
            </div>
          </button>
          {isDir && isOpen && renderTreeNodes(node, fullPath, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      {/* Tab Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-subtle)]/55 px-1.5 pt-2">
        <button
          type="button"
          onClick={() => setTab('files')}
          className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap border-b-2 px-1.5 py-1.5 text-[11px] font-semibold transition ${
            tab === 'files'
              ? 'border-[var(--primary)] text-[var(--primary)]'
              : 'border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]'
          }`}
        >
          <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          파일
        </button>
        <button
          type="button"
          onClick={() => setTab('procs')}
          className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap border-b-2 px-1.5 py-1.5 text-[11px] font-semibold tabular-nums transition ${
            tab === 'procs'
              ? 'border-[var(--primary)] text-[var(--primary)]'
              : 'border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]'
          }`}
        >
          <Activity className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          프로세스 ({shellState.processes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('env')}
          className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap border-b-2 px-1.5 py-1.5 text-[11px] font-semibold transition ${
            tab === 'env'
              ? 'border-[var(--primary)] text-[var(--primary)]'
              : 'border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          환경변수
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {tab === 'files' && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-2">{renderTreeNodes(shellState.fs, '/', 0)}</div>
            {previewNode && previewNode.type === 'file' && previewPath && (
              <div className="max-h-44 border-t border-[var(--border)] bg-[var(--bg)] p-2.5">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-[11px] font-semibold text-[var(--primary)]">
                    {previewPath} ({formatPermissions(previewNode)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewPath(null)}
                    className="rounded-lg p-0.5 text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
                <pre className="max-h-32 overflow-auto whitespace-pre-wrap rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 font-mono text-[11px] leading-relaxed text-[var(--fg)]">
                  {previewNode.content || '(빈 파일)'}
                </pre>
              </div>
            )}
          </div>
        )}

        {tab === 'procs' && (
          <div className="flex-1 overflow-y-auto p-2.5">
            <div className="space-y-1.5">
              {shellState.processes.map((proc) => (
                <div
                  key={proc.pid}
                  className={`rounded-xl border px-2.5 py-2 font-mono text-[11px] ${
                    proc.cpu > 80
                      ? 'border-[var(--danger)]/45 bg-[var(--danger)]/8'
                      : 'border-[var(--border)] bg-[var(--bg)]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--fg)] tabular-nums">
                        PID {proc.pid}
                      </span>
                      <span className="text-[var(--fg-muted)]">{proc.user}</span>
                      {proc.isBackgroundJob && (
                        <span className="rounded-full bg-[var(--patina)]/15 px-1.5 py-0.2 text-[10px] font-semibold text-[var(--patina)]">
                          JOB [{proc.jobId}]
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-semibold tabular-nums ${
                        proc.cpu > 80 ? 'text-[var(--danger)]' : 'text-[var(--patina)]'
                      }`}
                    >
                      CPU {proc.cpu.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1 truncate text-[var(--fg-muted)]">{proc.command}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'env' && (
          <div className="flex-1 space-y-3 overflow-y-auto p-3 font-mono text-xs">
            <div>
              <div className="mb-1.5 font-sans text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Environment Variables
              </div>
              <div className="space-y-1">
                {Object.entries(shellState.env)
                  .filter(([k]) => k !== '?')
                  .map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 px-2 py-1 text-[11px]"
                    >
                      <span className="shrink-0 font-semibold text-[var(--primary)]">{k}</span>
                      <span className="truncate text-right text-[var(--fg)]" title={v}>
                        {v}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
            <div>
              <div className="mb-1.5 font-sans text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Aliases
              </div>
              <div className="space-y-1">
                {Object.entries(shellState.aliases).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 px-2 py-1 text-[11px]"
                  >
                    <span className="font-semibold text-[var(--patina)]">{k}</span>
                    <span className="truncate text-[var(--fg)]">&apos;{v}&apos;</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
