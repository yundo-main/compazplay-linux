import React, { useState } from 'react';
import { ArrowRightLeft, Compass, FolderTree, Map as MapIcon, Play, ShieldCheck } from 'lucide-react';
import { FHS_GUIDE } from '../data/cheatsheet';
import { Chapter } from '../engine/types';

interface VisualToolsViewProps {
  chapters: Chapter[];
  completedIds: Set<string>;
  activeChapterId: string;
  onSelectMission: (missionId: string) => void;
  onTryInSandbox: (command: string) => void;
}

const SHELLIA_COORDS: { x: number; y: number }[] = [
  { x: 95, y: 215 },
  { x: 195, y: 150 },
  { x: 300, y: 195 },
  { x: 390, y: 120 },
  { x: 495, y: 170 },
  { x: 585, y: 105 },
  { x: 675, y: 175 },
  { x: 755, y: 110 },
  { x: 830, y: 190 },
  { x: 910, y: 125 },
];

const PRESETS = [
  { code: '755', label: '755 (실행 파일·디렉토리 표준)' },
  { code: '644', label: '644 (일반 텍스트 파일 표준)' },
  { code: '600', label: '600 (SSH 개인키·비밀 파일)' },
  { code: '700', label: '700 (비공개 개인 디렉토리)' },
  { code: '777', label: '777 (전체 허용 — 주의)' },
];

export const VisualToolsView: React.FC<VisualToolsViewProps> = ({
  chapters,
  completedIds,
  activeChapterId,
  onSelectMission,
  onTryInSandbox,
}) => {
  const [bits, setBits] = useState([
    { r: true, w: true, x: true },
    { r: true, w: false, x: true },
    { r: true, w: false, x: true },
  ]);
  const [selectedFhs, setSelectedFhs] = useState(FHS_GUIDE[0]);

  const toggleBit = (whoIdx: number, key: 'r' | 'w' | 'x') => {
    setBits((prev) =>
      prev.map((row, idx) => (idx === whoIdx ? { ...row, [key]: !row[key] } : row)),
    );
  };

  const applyPreset = (octal: string) => {
    const digits = octal.split('').map((d) => parseInt(d, 10));
    setBits(
      digits.map((n) => ({
        r: (n & 4) !== 0,
        w: (n & 2) !== 0,
        x: (n & 1) !== 0,
      })),
    );
  };

  const octalDigits = bits.map((b) => (b.r ? 4 : 0) + (b.w ? 2 : 0) + (b.x ? 1 : 0));
  const octalStr = octalDigits.join('');
  const symbolicStr =
    '-' +
    bits.map((b) => (b.r ? 'r' : '-') + (b.w ? 'w' : '-') + (b.x ? 'x' : '-')).join('');

  const whoLabels = [
    { name: '소유자 (User / u)', sub: '파일을 만든 계정' },
    { name: '그룹 (Group / g)', sub: '소유 그룹 구성원' },
    { name: '기타 (Others / o)', sub: '그 외 모든 사용자' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      {/* Hero Header */}
      <section className="cartographic-grid rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--primary)]">
          <Compass className="h-3 w-3" strokeWidth={1.75} />
          쉘리아 대륙 설계 도면
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--fg)]">
          쉘리아 대륙 항로 지도 & 시각화 도구
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[var(--fg-muted)]">
          쉘리아 대륙의 10개 학습 거점과 파일 권한(<code className="font-mono font-semibold text-[var(--primary)]">chmod</code>), 표준 디렉토리 계층(FHS), 표준 입출력 파이프라인을 도면으로 이해해 보세요.
        </p>
      </section>

      {/* 0. Shellia Continent Cartographic Route Map */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapIcon className="h-5 w-5 text-[var(--primary)]" strokeWidth={1.75} />
            <h2 className="font-display text-lg font-bold tracking-tight text-[var(--fg)]">
              쉘리아 대륙 (Shellia Continent) 항로 지도
            </h2>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[var(--fg-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--patina)]" /> 통과한 거점
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--primary)]" /> 현재 탐색 거점
            </span>
            <span className="hidden sm:inline">거점을 클릭하면 해당 실습 단계로 이동합니다.</span>
          </div>
        </div>

        <div className="cartographic-grid overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 p-3">
          <svg
            viewBox="0 0 1000 280"
            className="h-auto min-w-[760px] w-full"
            role="img"
            aria-label="쉘리아 대륙 10개 리눅스 학습 거점 항로 지도"
          >
            {/* Subtle Continent Silhouette */}
            <path
              d="M45 215 Q110 110 220 115 T410 80 Q530 55 640 85 T850 75 Q945 85 965 155 Q955 235 840 245 Q680 230 530 245 Q350 255 180 240 Z"
              fill="var(--surface)"
              fillOpacity="0.72"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            {/* Latitude / Longitude coordinate marks */}
            <text
              x="32"
              y="32"
              fill="var(--fg-muted)"
              fontSize="10"
              fontFamily="var(--font-mono)"
              opacity="0.75"
            >
              SHELLIA CONTINENT · 37°N 127°E · LINUX FUNDAMENTALS CHART
            </text>

            {/* Dashed Route Lines connecting 10 regions */}
            <polyline
              fill="none"
              stroke="var(--primary)"
              strokeWidth="1.8"
              strokeDasharray="5 5"
              strokeOpacity="0.65"
              points={SHELLIA_COORDS.map((c) => `${c.x},${c.y}`).join(' ')}
            />

            {/* 10 Region Landmarks */}
            {chapters.map((ch, idx) => {
              const coord = SHELLIA_COORDS[idx] ?? { x: 80 + idx * 90, y: 140 };
              const doneCount = ch.missions.filter((m) => completedIds.has(m.id)).length;
              const isCleared = doneCount === ch.missions.length;
              const isActive = ch.id === activeChapterId;
              const nextMission =
                ch.missions.find((m) => !completedIds.has(m.id)) ?? ch.missions[0];

              return (
                <g
                  key={ch.id}
                  onClick={() => onSelectMission(nextMission.id)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="19"
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth="1.4"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r="13"
                    fill={
                      isCleared
                        ? 'var(--patina)'
                        : isActive
                          ? 'var(--primary)'
                          : 'var(--surface)'
                    }
                    stroke={isCleared ? 'var(--patina)' : 'var(--primary)'}
                    strokeWidth="2"
                  />
                  <text
                    x={coord.x}
                    y={coord.y + 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                    fill={isCleared || isActive ? 'var(--primary-fg)' : 'var(--fg)'}
                  >
                    {String(ch.number).padStart(2, '0')}
                  </text>
                  <text
                    x={coord.x}
                    y={coord.y + 30}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill="var(--fg)"
                  >
                    {ch.region}
                  </text>
                  <text
                    x={coord.x}
                    y={coord.y + 44}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                    fill="var(--fg-muted)"
                  >
                    {doneCount}/{ch.missions.length}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* 1. Interactive chmod Calculator */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--primary)]" strokeWidth={1.75} />
            <h2 className="font-display text-lg font-bold tracking-tight text-[var(--fg)]">
              대화형 chmod 권한 계산기
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.code}
                type="button"
                title={p.label}
                onClick={() => applyPreset(p.code)}
                className={`rounded-xl px-2.5 py-1 font-mono text-xs tabular-nums transition ${
                  octalStr === p.code
                    ? 'bg-[var(--primary)] font-bold text-[var(--primary-fg)]'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:border-[var(--primary)] hover:text-[var(--fg)]'
                }`}
              >
                {p.code}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Matrix */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-[var(--border)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--surface-subtle)] text-[var(--fg-muted)]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">대상 (Who)</th>
                    <th className="px-3 py-2.5 text-center font-semibold">읽기 (r = 4)</th>
                    <th className="px-3 py-2.5 text-center font-semibold">쓰기 (w = 2)</th>
                    <th className="px-3 py-2.5 text-center font-semibold">실행 (x = 1)</th>
                    <th className="px-3 py-2.5 text-center font-semibold">합계</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] bg-[var(--bg)]/55">
                  {whoLabels.map((who, idx) => (
                    <tr key={who.name}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--fg)]">{who.name}</div>
                        <div className="text-[11px] text-[var(--fg-muted)]">{who.sub}</div>
                      </td>
                      {(['r', 'w', 'x'] as const).map((bitKey) => {
                        const active = bits[idx][bitKey];
                        return (
                          <td key={bitKey} className="px-3 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleBit(idx, bitKey)}
                              className={`h-8 w-12 rounded-xl font-mono text-xs font-bold transition ${
                                active
                                  ? 'bg-[var(--patina)]/18 text-[var(--patina)] ring-1 ring-[var(--patina)]/55'
                                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--primary)]'
                              }`}
                            >
                              {active ? bitKey : '-'}
                            </button>
                          </td>
                        );
                      })}
                      <td className="px-3 py-3 text-center font-mono text-base font-bold text-[var(--primary)] tabular-nums">
                        {octalDigits[idx]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Output */}
          <div className="cartographic-grid flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 p-4 lg:col-span-5">
            <div className="space-y-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                  8진수 숫자 모드 (Octal)
                </div>
                <div className="mt-1 font-mono text-3xl font-bold text-[var(--primary)] tabular-nums">
                  {octalStr}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                  ls -l 기호 표기
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-[var(--patina)]">
                  {symbolicStr}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                  적용 명령어
                </div>
                <div className="mt-1 rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-3 py-2 font-mono text-xs text-[var(--terminal-prompt)]">
                  chmod {octalStr} ~/workspace/deploy.sh
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onTryInSandbox(`chmod ${octalStr} ~/workspace/deploy.sh && ls -l ~/workspace/deploy.sh`)
              }
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]"
            >
              <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
              자유 콘솔에서 바로 적용해 보기
            </button>
          </div>
        </div>
      </section>

      {/* 2. FHS Directory Explorer */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-center gap-2">
          <FolderTree className="h-5 w-5 text-[var(--primary)]" strokeWidth={1.75} />
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--fg)]">
            리눅스 표준 디렉토리 계층 지도 (FHS)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-7">
            {FHS_GUIDE.map((item) => {
              const active = selectedFhs.path === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => setSelectedFhs(item)}
                  className={`rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)]/12'
                      : 'border-[var(--border)] bg-[var(--bg)]/60 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="font-mono text-base font-bold text-[var(--primary)]">{item.path}</div>
                  <div className="mt-1 text-xs font-medium text-[var(--fg)]">{item.name}</div>
                </button>
              );
            })}
          </div>

          <div className="cartographic-grid flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/75 p-4 lg:col-span-5">
            <div>
              <div className="font-mono text-xl font-bold text-[var(--primary)]">{selectedFhs.path}</div>
              <div className="mt-0.5 font-display text-sm font-bold text-[var(--fg)]">
                {selectedFhs.name}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--fg-muted)]">{selectedFhs.role}</p>
              <div className="mt-3">
                <div className="text-[11px] font-semibold text-[var(--fg-muted)]">대표 경로 예시</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {selectedFhs.examples.map((ex) => (
                    <code
                      key={ex}
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--patina)]"
                    >
                      {ex}
                    </code>
                  ))}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onTryInSandbox(`ls -la ${selectedFhs.path.split(' ')[0]}`)}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
              ls -la {selectedFhs.path.split(' ')[0]} 실행해 보기
            </button>
          </div>
        </div>
      </section>

      {/* 3. Redirection & Pipe Flow Guide */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-center gap-2">
          <ArrowRightLeft className="h-5 w-5 text-[var(--patina)]" strokeWidth={1.75} />
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--fg)]">
            표준 입출력 & 파이프(|) 신호 도면
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            {
              op: 'cmd > file',
              title: '표준출력(1) 덮어쓰기',
              flow: '[stdout] ──▶ [파일 덮어쓰기]',
              cmd: 'echo "Hello Redirect" > ~/workspace/demo.txt && cat ~/workspace/demo.txt',
            },
            {
              op: 'cmd 2> err.log',
              title: '표준에러(2) 분리 저장',
              flow: '[stderr] ──▶ [에러 전용 파일]',
              cmd: 'ls /no_such_dir 2> ~/workspace/err_demo.log && cat ~/workspace/err_demo.log',
            },
            {
              op: 'cmd1 | cmd2 | cmd3',
              title: '파이프라인 직렬 연결',
              flow: '[stdout] → [grep] → [sort] → [uniq -c]',
              cmd: 'cut -d " " -f 1 /var/log/nginx/access.log | sort | uniq -c | sort -r',
            },
          ].map((card) => (
            <div
              key={card.op}
              className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)]/65 p-4"
            >
              <div>
                <code className="rounded-full bg-[var(--patina)]/14 px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--patina)]">
                  {card.op}
                </code>
                <h3 className="mt-2 font-display text-sm font-bold text-[var(--fg)]">{card.title}</h3>
                <div className="mt-2 rounded-xl border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2.5 py-2 font-mono text-[11px] text-[var(--terminal-prompt)]">
                  {card.flow}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onTryInSandbox(card.cmd)}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <Play className="h-3 w-3" strokeWidth={1.75} />
                직접 실행해 보기
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
