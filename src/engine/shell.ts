import { DirNode, ExecResult, FileNode, FSNode, ShellState } from './types';
import {
  applyChmod,
  cloneFS,
  ensureDir,
  formatHumanSize,
  formatOctal,
  formatPermissions,
  getNode,
  getNodeRaw,
  getNodeSize,
  getNowTimestamp,
  getRecursiveSize,
  makeDir,
  makeFile,
  makeSymlink,
  matchGlob,
  normalizePath,
  renderTree,
  splitParentAndName,
  writeFileAt,
} from './vfs';

export const ALL_COMMANDS = [
  'pwd', 'ls', 'cd', 'tree', 'mkdir', 'touch', 'cp', 'mv', 'rm', 'rmdir', 'ln', 'stat', 'file',
  'cat', 'tac', 'head', 'tail', 'nl', 'wc', 'sort', 'uniq', 'cut', 'tr', 'diff', 'tee', 'echo', 'printf',
  'grep', 'find', 'which', 'whereis',
  'chmod', 'chown', 'id', 'whoami', 'groups', 'sudo', 'su', 'umask',
  'uname', 'hostname', 'date', 'uptime', 'ps', 'top', 'kill', 'pkill', 'jobs', 'bg', 'fg', 'sleep',
  'df', 'du', 'free', 'history', 'clear', 'help', 'man',
  'tar', 'gzip', 'gunzip', 'zip', 'unzip', 'apt', 'dpkg',
  'ip', 'ifconfig', 'ping', 'curl', 'ss', 'netstat', 'dig', 'nslookup', 'ssh',
  'env', 'export', 'unset', 'alias', 'unalias', 'source', 'bash', 'sh', 'nano', 'vi', 'vim',
];

const MAN_PAGES: Record<string, string> = {
  ls: 'ls [옵션] [경로] — 디렉토리 내용을 목록으로 출력합니다.\n  -l  권한, 소유자, 크기, 수정시간 등 상세 정보 표시\n  -a  숨김 파일(.으로 시작) 포함 모두 표시\n  -h  파일 크기를 사람이 읽기 쉬운 단위(K, M, G)로 표시\n  -R  하위 디렉토리까지 재귀적으로 표시',
  cd: 'cd [경로] — 현재 작업 디렉토리를 변경합니다.\n  cd ~ 또는 cd   홈 디렉토리로 이동\n  cd ..          상위 디렉토리로 이동\n  cd -           직전 디렉토리로 이동',
  pwd: 'pwd — 현재 작업 디렉토리(Print Working Directory)의 절대 경로를 출력합니다.',
  mkdir: 'mkdir [옵션] 디렉토리... — 새 디렉토리를 생성합니다.\n  -p  중간 경로 디렉토리가 없으면 함께 생성',
  touch: 'touch 파일... — 빈 파일을 생성하거나 기존 파일의 수정 시간을 갱신합니다.',
  cp: 'cp [옵션] 원본 대상 — 파일 또는 디렉토리를 복사합니다.\n  -r, -R  디렉토리와 하위 내용을 재귀적으로 복사',
  mv: 'mv 원본 대상 — 파일/디렉토리를 이동하거나 이름을 변경합니다.',
  rm: 'rm [옵션] 대상... — 파일이나 디렉토리를 삭제합니다.\n  -r, -R  디렉토리를 재귀적으로 삭제\n  -f      존재하지 않는 파일에 대해 오류 없이 강제 삭제',
  ln: 'ln [-s] 원본 링크이름 — 파일 링크를 생성합니다.\n  -s  심볼릭(소프트) 링크 생성',
  cat: 'cat [-n] [파일...] — 파일 내용을 표준 출력으로 이어서 보여줍니다.\n  -n  각 줄 앞에 줄 번호를 붙여 출력',
  head: 'head [-n 줄수] [파일] — 파일의 처음 N줄(기본 10줄)을 출력합니다.',
  tail: 'tail [-n 줄수] [파일] — 파일의 마지막 N줄(기본 10줄)을 출력합니다.',
  wc: 'wc [-l|-w|-c] [파일] — 줄 수(-l), 단어 수(-w), 바이트 수(-c)를 계산합니다.',
  sort: 'sort [-r|-n|-u] [파일] — 텍스트 줄을 정렬합니다.\n  -r 역순, -n 숫자 기준, -u 중복 제거',
  uniq: 'uniq [-c|-d] [파일] — 인접한 중복 줄을 제거하거나 횟수(-c)를 셉니다. 보통 sort와 함께 사용합니다.',
  cut: 'cut -d 구분자 -f 필드 [파일] — 각 줄에서 특정 열(필드)을 추출합니다.',
  grep: 'grep [옵션] 패턴 [파일...] — 텍스트에서 패턴과 일치하는 줄을 검색합니다.\n  -i 대소문자 무시, -n 줄 번호 표시, -v 일치하지 않는 줄, -r 디렉토리 재귀 검색, -c 일치 개수',
  find: 'find [경로] [조건] — 디렉토리 트리에서 파일을 검색합니다.\n  -name 패턴    파일명 매칭 (와일드카드 * 지원)\n  -iname 패턴   대소문자 무시 파일명 매칭\n  -type f|d     f(파일) 또는 d(디렉토리) 필터',
  chmod: 'chmod 모드 파일... — 파일/디렉토리의 접근 권한을 변경합니다.\n  숫자 모드: 755(rwxr-xr-x), 644(rw-r--r--), 600(rw-------)\n  기호 모드: u+x, go-w, a+r, +x',
  chown: 'chown 소유자[:그룹] 파일... — 파일의 소유자 및 그룹을 변경합니다 (보통 sudo 필요).',
  ps: 'ps [aux|-ef] — 현재 실행 중인 프로세스 목록을 확인합니다.',
  kill: 'kill [-9] PID — 지정한 PID의 프로세스에 시그널을 보내 종료합니다.',
  df: 'df [-h] — 마운트된 파일시스템의 디스크 여유 공간을 확인합니다.',
  du: 'du [-sh|-h] [경로] — 디렉토리 및 파일의 디스크 사용량을 확인합니다.',
  free: 'free [-h] — 시스템 메모리(RAM) 및 스왑 사용량을 확인합니다.',
  tar: 'tar [옵션] 아카이브 [파일...] — 여러 파일을 하나로 묶거나 압축(.tar.gz)합니다.\n  -czvf 파일.tar.gz 대상  gzip 압축 아카이브 생성\n  -xzvf 파일.tar.gz       압축 해제 (-C 경로 지정 가능)\n  -tzvf 파일.tar.gz       압축 내부 목록 확인',
  apt: 'apt [update|list|install|remove] [패키지] — Debian/Ubuntu 계열 패키지 관리자입니다.',
  ss: 'ss [-tuln] — 열려 있는 네트워크 소켓과 리스닝 포트를 확인합니다.',
  curl: 'curl [-I|-s] URL — HTTP/HTTPS 요청을 보내 서버 응답을 확인합니다.',
  export: 'export KEY=VALUE — 현재 셸과 자식 프로세스에서 사용할 환경변수를 설정합니다.',
  alias: 'alias 이름=\'명령어\' — 자주 쓰는 명령어의 별칭을 등록합니다.',
  nano: 'nano 파일명 — 터미널 내장 텍스트 편집기를 열어 파일을 작성/수정합니다.',
};

interface Token {
  type: 'word' | 'op';
  value: string;
  quoted?: boolean;
}

function tokenize(line: string, env: Record<string, string>, home: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let buf = '';
  let hasBuf = false;
  let wasQuoted = false;

  const flush = () => {
    if (hasBuf) {
      tokens.push({ type: 'word', value: buf, quoted: wasQuoted });
      buf = '';
      hasBuf = false;
      wasQuoted = false;
    }
  };

  while (i < line.length) {
    const ch = line[i];

    // Comment
    if (ch === '#' && !hasBuf) {
      break;
    }

    // Whitespace
    if (/\s/.test(ch)) {
      flush();
      i++;
      continue;
    }

    // Single quotes (no expansion)
    if (ch === "'") {
      hasBuf = true;
      wasQuoted = true;
      i++;
      while (i < line.length && line[i] !== "'") {
        buf += line[i++];
      }
      if (i < line.length && line[i] === "'") i++;
      continue;
    }

    // Double quotes (expand $VAR)
    if (ch === '"') {
      hasBuf = true;
      wasQuoted = true;
      i++;
      while (i < line.length && line[i] !== '"') {
        if (line[i] === '\\' && i + 1 < line.length) {
          const next = line[i + 1];
          if (next === '"' || next === '\\' || next === '$') {
            buf += next;
            i += 2;
            continue;
          }
        }
        if (line[i] === '$') {
          const { value, nextIndex } = readEnvVar(line, i, env);
          buf += value;
          i = nextIndex;
          continue;
        }
        buf += line[i++];
      }
      if (i < line.length && line[i] === '"') i++;
      continue;
    }

    // Escape outside quotes
    if (ch === '\\' && i + 1 < line.length) {
      hasBuf = true;
      buf += line[i + 1];
      i += 2;
      continue;
    }

    // Operators: 2>&1, 2>>, 2>, >>, &&, ||, |, >, <, ;, &
    const rest = line.slice(i);
    if (!hasBuf && rest.startsWith('2>&1')) {
      tokens.push({ type: 'op', value: '2>&1' });
      i += 4;
      continue;
    }
    if (!hasBuf && rest.startsWith('2>>')) {
      tokens.push({ type: 'op', value: '2>>' });
      i += 3;
      continue;
    }
    if (!hasBuf && rest.startsWith('2>')) {
      tokens.push({ type: 'op', value: '2>' });
      i += 2;
      continue;
    }
    if (rest.startsWith('>>') || rest.startsWith('&&') || rest.startsWith('||')) {
      flush();
      tokens.push({ type: 'op', value: rest.slice(0, 2) });
      i += 2;
      continue;
    }
    if ('|><;&'.includes(ch)) {
      flush();
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    // Env var expansion
    if (ch === '$') {
      hasBuf = true;
      const { value, nextIndex } = readEnvVar(line, i, env);
      buf += value;
      i = nextIndex;
      continue;
    }

    // Tilde expansion at start of unquoted token
    if (ch === '~' && !hasBuf && (i + 1 === line.length || line[i + 1] === '/' || /\s/.test(line[i + 1]))) {
      hasBuf = true;
      buf += home;
      i++;
      continue;
    }

    hasBuf = true;
    buf += ch;
    i++;
  }

  flush();
  return tokens;
}

function readEnvVar(line: string, start: number, env: Record<string, string>): { value: string; nextIndex: number } {
  if (line[start + 1] === '?') {
    return { value: env['?'] ?? '0', nextIndex: start + 2 };
  }
  if (line[start + 1] === '{') {
    const end = line.indexOf('}', start + 2);
    if (end !== -1) {
      const key = line.slice(start + 2, end);
      return { value: env[key] ?? '', nextIndex: end + 1 };
    }
  }
  const match = line.slice(start + 1).match(/^[A-Za-z_][A-Za-z0-9_]*/);
  if (match) {
    return { value: env[match[0]] ?? '', nextIndex: start + 1 + match[0].length };
  }
  return { value: '$', nextIndex: start + 1 };
}

interface ParsedCommand {
  args: { value: string; quoted?: boolean }[];
  stdinFile?: string;
  stdoutFile?: string;
  stdoutAppend?: boolean;
  stderrFile?: string;
  stderrAppend?: boolean;
  stderrToStdout?: boolean;
  background?: boolean;
}

interface PipelineSegment {
  commands: ParsedCommand[];
  connector?: '&&' | '||' | ';';
}

function parseTokensToSegments(tokens: Token[]): PipelineSegment[] {
  const segments: PipelineSegment[] = [];
  let currentPipe: ParsedCommand[] = [];
  let currentCmd: ParsedCommand = { args: [] };

  const pushCmd = () => {
    if (currentCmd.args.length > 0) {
      currentPipe.push(currentCmd);
    }
    currentCmd = { args: [] };
  };

  const pushSegment = (connector?: '&&' | '||' | ';') => {
    pushCmd();
    if (currentPipe.length > 0) {
      segments.push({ commands: currentPipe, connector });
      currentPipe = [];
    }
  };

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.type === 'op') {
      if (tok.value === '|') {
        pushCmd();
      } else if (tok.value === '&&' || tok.value === '||' || tok.value === ';') {
        pushSegment(tok.value);
      } else if (tok.value === '&') {
        currentCmd.background = true;
        pushSegment(';');
      } else if (tok.value === '>' || tok.value === '>>') {
        const target = tokens[i + 1];
        if (target && target.type === 'word') {
          currentCmd.stdoutFile = target.value;
          currentCmd.stdoutAppend = tok.value === '>>';
          i++;
        }
      } else if (tok.value === '<') {
        const target = tokens[i + 1];
        if (target && target.type === 'word') {
          currentCmd.stdinFile = target.value;
          i++;
        }
      } else if (tok.value === '2>' || tok.value === '2>>') {
        const target = tokens[i + 1];
        if (target && target.type === 'word') {
          currentCmd.stderrFile = target.value;
          currentCmd.stderrAppend = tok.value === '2>>';
          i++;
        }
      } else if (tok.value === '2>&1') {
        currentCmd.stderrToStdout = true;
      }
    } else {
      currentCmd.args.push({ value: tok.value, quoted: tok.quoted });
    }
  }
  pushSegment();
  return segments;
}

function expandGlobs(args: { value: string; quoted?: boolean }[], state: ShellState): string[] {
  const expanded: string[] = [];
  for (let idx = 0; idx < args.length; idx++) {
    const arg = args[idx];
    // Don't glob-expand command name or quoted strings or flags
    if (idx === 0 || arg.quoted || (!arg.value.includes('*') && !arg.value.includes('?'))) {
      expanded.push(arg.value);
      continue;
    }

    // Split dir part and pattern part
    const slashIdx = arg.value.lastIndexOf('/');
    const dirPart = slashIdx >= 0 ? arg.value.slice(0, slashIdx) || '/' : '';
    const patPart = slashIdx >= 0 ? arg.value.slice(slashIdx + 1) : arg.value;
    const searchDirPath = dirPart ? normalizePath(dirPart, state.cwd, state.env.HOME) : state.cwd;
    const dirNode = getNode(state.fs, searchDirPath);

    if (dirNode && dirNode.type === 'dir') {
      const matches = Object.keys(dirNode.children)
        .filter((name) => {
          if (name.startsWith('.') && !patPart.startsWith('.')) return false;
          return matchGlob(patPart, name);
        })
        .sort()
        .map((name) => (dirPart ? `${dirPart === '/' ? '' : dirPart}/${name}` : name));

      if (matches.length > 0) {
        expanded.push(...matches);
        continue;
      }
    }
    expanded.push(arg.value);
  }
  return expanded;
}

export function executeLine(rawInput: string, state: ShellState, recordHistory = true): ExecResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { stdout: '', stderr: '', exitCode: 0 };
  }

  if (recordHistory) {
    state.history.push(trimmed);
  }

  // Expand top-level alias if first word matches
  const firstSpace = trimmed.search(/\s/);
  const firstWord = firstSpace === -1 ? trimmed : trimmed.slice(0, firstSpace);
  let effectiveInput = trimmed;
  if (state.aliases[firstWord] && !trimmed.startsWith('alias ') && !trimmed.startsWith('unalias ')) {
    effectiveInput = state.aliases[firstWord] + (firstSpace === -1 ? '' : trimmed.slice(firstSpace));
  }

  state.env['?'] = String(state.lastExitCode);
  state.env.PWD = state.cwd;

  const tokens = tokenize(effectiveInput, state.env, state.env.HOME || '/home/yundo');
  const segments = parseTokensToSegments(tokens);

  let totalStdout = '';
  let totalStderr = '';
  let lastExit = 0;
  let clearScreen = false;
  let openEditor: ExecResult['openEditor'];
  let prevConnector: '&&' | '||' | ';' | undefined;

  for (const segment of segments) {
    if (prevConnector === '&&' && lastExit !== 0) {
      prevConnector = segment.connector;
      continue;
    }
    if (prevConnector === '||' && lastExit === 0) {
      prevConnector = segment.connector;
      continue;
    }

    const segResult = executePipeline(segment.commands, state);
    totalStdout += segResult.stdout;
    totalStderr += segResult.stderr;
    lastExit = segResult.exitCode;
    if (segResult.clearScreen) clearScreen = true;
    if (segResult.openEditor) openEditor = segResult.openEditor;

    prevConnector = segment.connector;
  }

  state.lastExitCode = lastExit;
  state.env['?'] = String(lastExit);
  state.env.PWD = state.cwd;

  if (recordHistory) {
    state.commandLog.push({
      id: state.commandLog.length + 1,
      command: trimmed,
      cwd: state.cwd,
      stdout: totalStdout,
      stderr: totalStderr,
      exitCode: lastExit,
      timestamp: getNowTimestamp(),
    });
  }

  return {
    stdout: totalStdout,
    stderr: totalStderr,
    exitCode: lastExit,
    clearScreen,
    openEditor,
  };
}

function executePipeline(commands: ParsedCommand[], state: ShellState): ExecResult {
  let stdinData: string | null = null;
  let combinedStderr = '';
  let finalStdout = '';
  let lastExitCode = 0;
  let clearScreen = false;
  let openEditor: ExecResult['openEditor'];

  for (let i = 0; i < commands.length; i++) {
    const cmdSpec = commands[i];
    const isLast = i === commands.length - 1;

    // Input redirection
    let effectiveStdin = stdinData;
    if (cmdSpec.stdinFile) {
      const abs = normalizePath(cmdSpec.stdinFile, state.cwd, state.env.HOME);
      const node = getNode(state.fs, abs);
      if (!node) {
        combinedStderr += `bash: ${cmdSpec.stdinFile}: No such file or directory\n`;
        return { stdout: '', stderr: combinedStderr, exitCode: 1 };
      }
      if (node.type !== 'file') {
        combinedStderr += `bash: ${cmdSpec.stdinFile}: Is a directory\n`;
        return { stdout: '', stderr: combinedStderr, exitCode: 1 };
      }
      effectiveStdin = node.content;
    }

    const argv = expandGlobs(cmdSpec.args, state);

    // Handle background job (&)
    if (cmdSpec.background) {
      const pid = state.nextPid++;
      const existingJobs = state.processes.filter((p) => p.isBackgroundJob);
      const jobId = existingJobs.length + 1;
      state.processes.push({
        pid,
        ppid: 1024,
        user: state.user,
        cpu: 0.2,
        mem: 0.4,
        stat: 'S',
        start: getNowTimestamp().slice(-5),
        time: '0:00',
        command: argv.join(' '),
        isBackgroundJob: true,
        jobId,
      });
      finalStdout += `[${jobId}] ${pid}\n`;
      lastExitCode = 0;
      continue;
    }

    const res = runSingleCommand(argv, effectiveStdin, state);
    if (res.clearScreen) clearScreen = true;
    if (res.openEditor) openEditor = res.openEditor;

    let cmdOut = res.stdout;
    let cmdErr = res.stderr;
    lastExitCode = res.exitCode;

    if (cmdSpec.stderrToStdout) {
      cmdOut = cmdOut + cmdErr;
      cmdErr = '';
    }

    // Output redirections
    if (cmdSpec.stdoutFile) {
      const abs = normalizePath(cmdSpec.stdoutFile, state.cwd, state.env.HOME);
      try {
        if (abs !== '/dev/null') {
          writeFileAt(state.fs, abs, cmdOut, {
            append: cmdSpec.stdoutAppend,
            owner: state.user,
            group: state.group,
          });
        }
        cmdOut = '';
      } catch (e) {
        cmdErr += `bash: ${(e as Error).message}\n`;
        lastExitCode = 1;
      }
    }

    if (cmdSpec.stderrFile) {
      const abs = normalizePath(cmdSpec.stderrFile, state.cwd, state.env.HOME);
      try {
        if (abs !== '/dev/null') {
          writeFileAt(state.fs, abs, cmdErr, {
            append: cmdSpec.stderrAppend,
            owner: state.user,
            group: state.group,
          });
        }
        cmdErr = '';
      } catch (e) {
        cmdErr += `bash: ${(e as Error).message}\n`;
        lastExitCode = 1;
      }
    }

    combinedStderr += cmdErr;

    if (!isLast) {
      stdinData = cmdOut;
    } else {
      finalStdout += cmdOut;
    }
  }

  return {
    stdout: finalStdout,
    stderr: combinedStderr,
    exitCode: lastExitCode,
    clearScreen,
    openEditor,
  };
}

function parseFlags(args: string[]): { flags: Set<string>; params: Record<string, string>; positional: string[] } {
  const flags = new Set<string>();
  const params: Record<string, string> = {};
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--') {
      positional.push(...args.slice(i + 1));
      break;
    }
    if (a.startsWith('--') && a.length > 2) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        params[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        flags.add(a.slice(2));
      }
    } else if (a.startsWith('-') && a.length > 1 && !/^-\d+$/.test(a)) {
      for (const ch of a.slice(1)) {
        flags.add(ch);
      }
    } else {
      positional.push(a);
    }
  }

  return { flags, params, positional };
}

function runSingleCommand(argv: string[], stdin: string | null, state: ShellState, asRoot = false): ExecResult {
  if (argv.length === 0) return { stdout: '', stderr: '', exitCode: 0 };

  // Inline variable assignment: VAR=value
  if (argv.length === 1 && /^[A-Za-z_][A-Za-z0-9_]*=/.test(argv[0])) {
    const eq = argv[0].indexOf('=');
    const key = argv[0].slice(0, eq);
    const val = argv[0].slice(eq + 1);
    state.env[key] = val;
    return { stdout: '', stderr: '', exitCode: 0 };
  }

  const cmd = argv[0];
  const args = argv.slice(1);
  const home = state.env.HOME || '/home/yundo';
  const effectiveUser = asRoot ? 'root' : state.user;

  // Handle --help on any command
  if (args.includes('--help') && MAN_PAGES[cmd]) {
    return { stdout: MAN_PAGES[cmd] + '\n', stderr: '', exitCode: 0 };
  }

  // Handle direct script execution: ./script.sh or /path/to/script.sh
  if (cmd.startsWith('./') || cmd.startsWith('/')) {
    const abs = normalizePath(cmd, state.cwd, home);
    const node = getNode(state.fs, abs);
    if (!node) {
      return { stdout: '', stderr: `bash: ${cmd}: No such file or directory\n`, exitCode: 127 };
    }
    if (node.type !== 'file') {
      return { stdout: '', stderr: `bash: ${cmd}: Is a directory\n`, exitCode: 126 };
    }
    if ((node.permissions & 0o111) === 0 && !asRoot) {
      return { stdout: '', stderr: `bash: ${cmd}: Permission denied\n`, exitCode: 126 };
    }
    return runShellScript(node.content, state);
  }

  switch (cmd) {
    case 'clear':
      return { stdout: '', stderr: '', exitCode: 0, clearScreen: true };

    case 'pwd':
      return { stdout: state.cwd + '\n', stderr: '', exitCode: 0 };

    case 'whoami':
      return { stdout: effectiveUser + '\n', stderr: '', exitCode: 0 };

    case 'hostname':
      return { stdout: state.hostname + '\n', stderr: '', exitCode: 0 };

    case 'uname': {
      const { flags } = parseFlags(args);
      if (flags.has('a')) {
        return {
          stdout: `Linux ${state.hostname} 6.8.0-49-generic #49-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux\n`,
          stderr: '',
          exitCode: 0,
        };
      }
      if (flags.has('r')) return { stdout: '6.8.0-49-generic\n', stderr: '', exitCode: 0 };
      if (flags.has('m')) return { stdout: 'x86_64\n', stderr: '', exitCode: 0 };
      return { stdout: 'Linux\n', stderr: '', exitCode: 0 };
    }

    case 'date': {
      const now = new Date();
      return { stdout: now.toString() + '\n', stderr: '', exitCode: 0 };
    }

    case 'uptime':
      return {
        stdout: ' 20:42:10 up 3 days, 12:42,  1 user,  load average: 0.42, 0.35, 0.28\n',
        stderr: '',
        exitCode: 0,
      };

    case 'echo': {
      let newline = true;
      let interpretEscapes = false;
      let startIdx = 0;
      while (startIdx < args.length && /^-[neE]+$/.test(args[startIdx])) {
        if (args[startIdx].includes('n')) newline = false;
        if (args[startIdx].includes('e')) interpretEscapes = true;
        startIdx++;
      }
      let out = args.slice(startIdx).join(' ');
      if (interpretEscapes) {
        out = out.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
      }
      return { stdout: out + (newline ? '\n' : ''), stderr: '', exitCode: 0 };
    }

    case 'printf': {
      if (args.length === 0) return { stdout: '', stderr: '', exitCode: 0 };
      const text = args[0].replace(/\\n/g, '\n').replace(/\\t/g, '\t');
      return { stdout: text, stderr: '', exitCode: 0 };
    }

    case 'cd': {
      const target = args[0] ?? '~';
      if (target === '-') {
        const next = state.prevCwd || home;
        state.prevCwd = state.cwd;
        state.cwd = next;
        state.env.PWD = next;
        return { stdout: next + '\n', stderr: '', exitCode: 0 };
      }
      const abs = normalizePath(target, state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node) {
        return { stdout: '', stderr: `bash: cd: ${target}: No such file or directory\n`, exitCode: 1 };
      }
      if (node.type !== 'dir') {
        return { stdout: '', stderr: `bash: cd: ${target}: Not a directory\n`, exitCode: 1 };
      }
      state.prevCwd = state.cwd;
      state.cwd = abs;
      state.env.PWD = abs;
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'ls': {
      const { flags, positional } = parseFlags(args);
      const showAll = flags.has('a') || flags.has('A');
      const longFmt = flags.has('l');
      const human = flags.has('h');
      const recursive = flags.has('R');
      const targets = positional.length > 0 ? positional : ['.'];

      let stdout = '';
      let stderr = '';
      let exitCode = 0;

      const formatEntry = (entry: FSNode): string => {
        if (!longFmt) {
          return entry.type === 'dir' ? `${entry.name}/` : entry.name;
        }
        const perms = formatPermissions(entry);
        const links = entry.type === 'dir' ? Object.keys(entry.children).length + 2 : 1;
        const sizeNum = getNodeSize(entry);
        const sizeStr = human ? formatHumanSize(sizeNum).padStart(5) : String(sizeNum).padStart(5);
        const namePart =
          entry.type === 'symlink'
            ? `${entry.name} -> ${entry.target}`
            : entry.type === 'dir'
              ? `${entry.name}/`
              : entry.name;
        return `${perms} ${String(links).padStart(2)} ${entry.owner.padEnd(8)} ${entry.group.padEnd(8)} ${sizeStr} ${entry.mtime} ${namePart}`;
      };

      const listDir = (dir: DirNode, label?: string) => {
        if (label) stdout += `${label}:\n`;
        const entries = Object.values(dir.children)
          .filter((c) => showAll || !c.name.startsWith('.'))
          .sort((a, b) => a.name.localeCompare(b.name));

        if (longFmt) {
          const totalBlocks = entries.reduce((acc, e) => acc + Math.ceil(getNodeSize(e) / 1024), 0);
          stdout += `total ${totalBlocks}\n`;
          if (showAll && !flags.has('A')) {
            stdout += `${formatPermissions(dir)}  2 ${dir.owner.padEnd(8)} ${dir.group.padEnd(8)} ${human ? ' 4.0K' : ' 4096'} ${dir.mtime} .\n`;
            stdout += `drwxr-xr-x  2 root     root     ${human ? ' 4.0K' : ' 4096'} ${dir.mtime} ..\n`;
          }
          for (const entry of entries) {
            stdout += formatEntry(entry) + '\n';
          }
        } else {
          const names: string[] = [];
          if (showAll && !flags.has('A')) names.push('.', '..');
          for (const entry of entries) names.push(formatEntry(entry));
          if (names.length > 0) stdout += names.join('  ') + '\n';
        }

        if (recursive) {
          for (const entry of entries) {
            if (entry.type === 'dir') {
              stdout += '\n';
              listDir(entry, label ? `${label}/${entry.name}` : `./${entry.name}`);
            }
          }
        }
      };

      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        const abs = normalizePath(t, state.cwd, home);
        const rawNode = getNodeRaw(state.fs, abs);
        const node = longFmt && rawNode?.type === 'symlink' ? rawNode : getNode(state.fs, abs);
        if (!node) {
          stderr += `ls: cannot access '${t}': No such file or directory\n`;
          exitCode = 2;
          continue;
        }
        if (node.type !== 'dir') {
          stdout += formatEntry(node) + '\n';
        } else {
          if (i > 0) stdout += '\n';
          listDir(node, targets.length > 1 || recursive ? t : undefined);
        }
      }

      return { stdout, stderr, exitCode };
    }

    case 'tree': {
      const { flags, positional } = parseFlags(args);
      const showHidden = flags.has('a');
      const target = positional[0] ?? '.';
      const abs = normalizePath(target, state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node || node.type !== 'dir') {
        return { stdout: '', stderr: `tree: '${target}': No such directory\n`, exitCode: 1 };
      }
      const counts = { dirs: 0, files: 0 };
      const lines = [target, ...renderTree(node, '', showHidden, counts), '', `${counts.dirs} directories, ${counts.files} files`];
      return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'mkdir': {
      const { flags, positional } = parseFlags(args);
      if (positional.length === 0) {
        return { stdout: '', stderr: 'mkdir: missing operand\n', exitCode: 1 };
      }
      let stderr = '';
      let exitCode = 0;
      for (const dirPath of positional) {
        const abs = normalizePath(dirPath, state.cwd, home);
        if (flags.has('p')) {
          try {
            ensureDir(state.fs, abs, effectiveUser, state.group);
          } catch (e) {
            stderr += `mkdir: cannot create directory '${dirPath}': ${(e as Error).message}\n`;
            exitCode = 1;
          }
        } else {
          const { parent, name } = splitParentAndName(abs);
          const parentNode = getNode(state.fs, parent);
          if (!parentNode || parentNode.type !== 'dir') {
            stderr += `mkdir: cannot create directory '${dirPath}': No such file or directory\n`;
            exitCode = 1;
            continue;
          }
          if (parentNode.children[name]) {
            stderr += `mkdir: cannot create directory '${dirPath}': File exists\n`;
            exitCode = 1;
            continue;
          }
          parentNode.children[name] = makeDir(name, {}, 0o777 & ~state.umask, effectiveUser, state.group, getNowTimestamp());
        }
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'touch': {
      const { positional } = parseFlags(args);
      if (positional.length === 0) {
        return { stdout: '', stderr: 'touch: missing file operand\n', exitCode: 1 };
      }
      let stderr = '';
      let exitCode = 0;
      for (const filePath of positional) {
        const abs = normalizePath(filePath, state.cwd, home);
        const existing = getNodeRaw(state.fs, abs);
        if (existing) {
          existing.mtime = getNowTimestamp();
          continue;
        }
        try {
          writeFileAt(state.fs, abs, '', {
            permissions: 0o666 & ~state.umask,
            owner: effectiveUser,
            group: state.group,
          });
        } catch (e) {
          stderr += `touch: cannot touch '${filePath}': ${(e as Error).message}\n`;
          exitCode = 1;
        }
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'cp': {
      const { flags, positional } = parseFlags(args);
      const recursive = flags.has('r') || flags.has('R') || flags.has('a');
      if (positional.length < 2) {
        return { stdout: '', stderr: 'cp: missing destination file operand\n', exitCode: 1 };
      }
      const destArg = positional[positional.length - 1];
      const sources = positional.slice(0, -1);
      const destAbs = normalizePath(destArg, state.cwd, home);
      const destNode = getNode(state.fs, destAbs);
      let stderr = '';
      let exitCode = 0;

      for (const srcArg of sources) {
        const srcAbs = normalizePath(srcArg, state.cwd, home);
        const srcNode = getNode(state.fs, srcAbs);
        if (!srcNode) {
          stderr += `cp: cannot stat '${srcArg}': No such file or directory\n`;
          exitCode = 1;
          continue;
        }
        if (srcNode.type === 'dir' && !recursive) {
          stderr += `cp: -r not specified; omitting directory '${srcArg}'\n`;
          exitCode = 1;
          continue;
        }
        const cloned = cloneFS(srcNode);
        cloned.mtime = getNowTimestamp();
        if (destNode && destNode.type === 'dir') {
          destNode.children[cloned.name] = cloned;
        } else {
          const { parent, name } = splitParentAndName(destAbs);
          const parentNode = getNode(state.fs, parent);
          if (!parentNode || parentNode.type !== 'dir') {
            stderr += `cp: cannot create '${destArg}': No such file or directory\n`;
            exitCode = 1;
            continue;
          }
          cloned.name = name;
          parentNode.children[name] = cloned;
        }
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'mv': {
      const { positional } = parseFlags(args);
      if (positional.length < 2) {
        return { stdout: '', stderr: 'mv: missing destination file operand\n', exitCode: 1 };
      }
      const destArg = positional[positional.length - 1];
      const sources = positional.slice(0, -1);
      const destAbs = normalizePath(destArg, state.cwd, home);
      const destNode = getNode(state.fs, destAbs);
      let stderr = '';
      let exitCode = 0;

      for (const srcArg of sources) {
        const srcAbs = normalizePath(srcArg, state.cwd, home);
        const { parent: srcParentPath, name: srcName } = splitParentAndName(srcAbs);
        const srcParent = getNode(state.fs, srcParentPath);
        if (!srcParent || srcParent.type !== 'dir' || !srcParent.children[srcName]) {
          stderr += `mv: cannot stat '${srcArg}': No such file or directory\n`;
          exitCode = 1;
          continue;
        }
        const movingNode = srcParent.children[srcName];
        if (destNode && destNode.type === 'dir') {
          destNode.children[movingNode.name] = movingNode;
          delete srcParent.children[srcName];
        } else {
          const { parent: dstParentPath, name: dstName } = splitParentAndName(destAbs);
          const dstParent = getNode(state.fs, dstParentPath);
          if (!dstParent || dstParent.type !== 'dir') {
            stderr += `mv: cannot move '${srcArg}' to '${destArg}': No such file or directory\n`;
            exitCode = 1;
            continue;
          }
          movingNode.name = dstName;
          dstParent.children[dstName] = movingNode;
          delete srcParent.children[srcName];
        }
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'rm': {
      const { flags, positional } = parseFlags(args);
      const recursive = flags.has('r') || flags.has('R');
      const force = flags.has('f');
      if (positional.length === 0) {
        return { stdout: '', stderr: force ? '' : 'rm: missing operand\n', exitCode: force ? 0 : 1 };
      }
      let stderr = '';
      let exitCode = 0;
      for (const target of positional) {
        const abs = normalizePath(target, state.cwd, home);
        if (abs === '/' || abs === '/home' || abs === '/home/yundo') {
          stderr += `rm: refusing to remove protected system directory '${target}'\n`;
          exitCode = 1;
          continue;
        }
        const { parent, name } = splitParentAndName(abs);
        const parentNode = getNode(state.fs, parent);
        if (!parentNode || parentNode.type !== 'dir' || !parentNode.children[name]) {
          if (!force) {
            stderr += `rm: cannot remove '${target}': No such file or directory\n`;
            exitCode = 1;
          }
          continue;
        }
        const node = parentNode.children[name];
        if (node.type === 'dir' && !recursive) {
          stderr += `rm: cannot remove '${target}': Is a directory\n`;
          exitCode = 1;
          continue;
        }
        delete parentNode.children[name];
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'rmdir': {
      const { positional } = parseFlags(args);
      if (positional.length === 0) {
        return { stdout: '', stderr: 'rmdir: missing operand\n', exitCode: 1 };
      }
      let stderr = '';
      let exitCode = 0;
      for (const target of positional) {
        const abs = normalizePath(target, state.cwd, home);
        const { parent, name } = splitParentAndName(abs);
        const parentNode = getNode(state.fs, parent);
        if (!parentNode || parentNode.type !== 'dir' || !parentNode.children[name]) {
          stderr += `rmdir: failed to remove '${target}': No such file or directory\n`;
          exitCode = 1;
          continue;
        }
        const node = parentNode.children[name];
        if (node.type !== 'dir') {
          stderr += `rmdir: failed to remove '${target}': Not a directory\n`;
          exitCode = 1;
          continue;
        }
        if (Object.keys(node.children).length > 0) {
          stderr += `rmdir: failed to remove '${target}': Directory not empty\n`;
          exitCode = 1;
          continue;
        }
        delete parentNode.children[name];
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'ln': {
      const { flags, positional } = parseFlags(args);
      if (positional.length < 2) {
        return { stdout: '', stderr: 'ln: missing file operand\n', exitCode: 1 };
      }
      const [target, linkArg] = positional;
      const linkAbs = normalizePath(linkArg, state.cwd, home);
      const { parent, name } = splitParentAndName(linkAbs);
      const parentNode = getNode(state.fs, parent);
      if (!parentNode || parentNode.type !== 'dir') {
        return { stdout: '', stderr: `ln: failed to create link '${linkArg}': No such file or directory\n`, exitCode: 1 };
      }
      if (flags.has('s')) {
        parentNode.children[name] = makeSymlink(name, target, effectiveUser, state.group, getNowTimestamp());
      } else {
        const srcAbs = normalizePath(target, state.cwd, home);
        const srcNode = getNode(state.fs, srcAbs);
        if (!srcNode || srcNode.type !== 'file') {
          return { stdout: '', stderr: `ln: failed to access '${target}': No such file\n`, exitCode: 1 };
        }
        const copy = cloneFS(srcNode);
        copy.name = name;
        parentNode.children[name] = copy;
      }
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'stat': {
      const target = args[0];
      if (!target) return { stdout: '', stderr: 'stat: missing operand\n', exitCode: 1 };
      const abs = normalizePath(target, state.cwd, home);
      const node = getNodeRaw(state.fs, abs);
      if (!node) return { stdout: '', stderr: `stat: cannot stat '${target}': No such file or directory\n`, exitCode: 1 };
      const typeLabel = node.type === 'dir' ? 'directory' : node.type === 'symlink' ? 'symbolic link' : 'regular file';
      const out = [
        `  File: ${target}${node.type === 'symlink' ? ` -> ${node.target}` : ''}`,
        `  Size: ${getNodeSize(node)}\tType: ${typeLabel}`,
        `Access: (0${formatOctal(node.permissions)}/${formatPermissions(node)})  Uid: (${node.owner})  Gid: (${node.group})`,
        `Modify: ${node.mtime}`,
      ].join('\n') + '\n';
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'file': {
      const target = args[0];
      if (!target) return { stdout: '', stderr: 'file: missing operand\n', exitCode: 1 };
      const abs = normalizePath(target, state.cwd, home);
      const node = getNodeRaw(state.fs, abs);
      if (!node) return { stdout: `${target}: cannot open (No such file or directory)\n`, stderr: '', exitCode: 1 };
      if (node.type === 'dir') return { stdout: `${target}: directory\n`, stderr: '', exitCode: 0 };
      if (node.type === 'symlink') return { stdout: `${target}: symbolic link to ${node.target}\n`, stderr: '', exitCode: 0 };
      if (node.content.startsWith('#!/bin/bash')) return { stdout: `${target}: Bourne-Again shell script, UTF-8 Unicode text executable\n`, stderr: '', exitCode: 0 };
      if (node.name.endsWith('.tar.gz') || node.name.endsWith('.tgz')) return { stdout: `${target}: gzip compressed data, tar archive\n`, stderr: '', exitCode: 0 };
      return { stdout: `${target}: UTF-8 Unicode text\n`, stderr: '', exitCode: 0 };
    }

    case 'cat':
    case 'tac':
    case 'nl': {
      const { flags, positional } = parseFlags(args);
      const numberLines = cmd === 'nl' || flags.has('n');
      const texts: string[] = [];
      let stderr = '';
      let exitCode = 0;

      if (positional.length === 0) {
        if (stdin !== null) texts.push(stdin);
      } else {
        for (const p of positional) {
          const abs = normalizePath(p, state.cwd, home);
          const node = getNode(state.fs, abs);
          if (!node) {
            stderr += `${cmd}: ${p}: No such file or directory\n`;
            exitCode = 1;
            continue;
          }
          if (node.type !== 'file') {
            stderr += `${cmd}: ${p}: Is a directory\n`;
            exitCode = 1;
            continue;
          }
          texts.push(node.content);
        }
      }

      let combined = texts.join('');
      if (cmd === 'tac') {
        const lines = splitLinesPreserve(combined);
        combined = lines.reverse().join('\n') + (lines.length ? '\n' : '');
      }
      if (numberLines) {
        const lines = splitLinesPreserve(combined);
        combined = lines.map((l, idx) => `${String(idx + 1).padStart(6)}  ${l}`).join('\n') + (lines.length ? '\n' : '');
      }
      return { stdout: combined, stderr, exitCode };
    }

    case 'head':
    case 'tail': {
      let count = 10;
      const files: string[] = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          count = parseInt(args[i + 1], 10) || 10;
          i++;
        } else if (/^-\d+$/.test(args[i])) {
          count = parseInt(args[i].slice(1), 10) || 10;
        } else if (args[i].startsWith('-n') && args[i].length > 2) {
          count = parseInt(args[i].slice(2), 10) || 10;
        } else {
          files.push(args[i]);
        }
      }

      const contentRes = readTextInputs(files, stdin, state, cmd);
      if (contentRes.exitCode !== 0 && !contentRes.text) {
        return { stdout: '', stderr: contentRes.stderr, exitCode: contentRes.exitCode };
      }
      const lines = splitLinesPreserve(contentRes.text);
      const sliced = cmd === 'head' ? lines.slice(0, count) : lines.slice(-count);
      return {
        stdout: sliced.length ? sliced.join('\n') + '\n' : '',
        stderr: contentRes.stderr,
        exitCode: contentRes.exitCode,
      };
    }

    case 'wc': {
      const { flags, positional } = parseFlags(args);
      const showL = flags.has('l');
      const showW = flags.has('w');
      const showC = flags.has('c');
      const showAll = !showL && !showW && !showC;

      const formatCount = (text: string, label = '') => {
        const lines = splitLinesPreserve(text).length;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const bytes = new TextEncoder().encode(text).length;
        const parts: string[] = [];
        if (showAll || showL) parts.push(String(lines).padStart(4));
        if (showAll || showW) parts.push(String(words).padStart(4));
        if (showAll || showC) parts.push(String(bytes).padStart(4));
        return parts.join(' ') + (label ? ` ${label}` : '');
      };

      if (positional.length === 0) {
        return { stdout: formatCount(stdin ?? '') + '\n', stderr: '', exitCode: 0 };
      }

      let stdout = '';
      let stderr = '';
      let exitCode = 0;
      for (const f of positional) {
        const abs = normalizePath(f, state.cwd, home);
        const node = getNode(state.fs, abs);
        if (!node || node.type !== 'file') {
          stderr += `wc: ${f}: No such file or directory\n`;
          exitCode = 1;
          continue;
        }
        stdout += formatCount(node.content, f) + '\n';
      }
      return { stdout, stderr, exitCode };
    }

    case 'sort': {
      const { flags, positional } = parseFlags(args);
      const contentRes = readTextInputs(positional, stdin, state, 'sort');
      if (contentRes.exitCode !== 0 && !contentRes.text) {
        return { stdout: '', stderr: contentRes.stderr, exitCode: contentRes.exitCode };
      }
      let lines = splitLinesPreserve(contentRes.text);
      lines.sort((a, b) => {
        if (flags.has('n')) return (parseFloat(a) || 0) - (parseFloat(b) || 0);
        return a.localeCompare(b);
      });
      if (flags.has('r')) lines.reverse();
      if (flags.has('u')) lines = Array.from(new Set(lines));
      return { stdout: lines.length ? lines.join('\n') + '\n' : '', stderr: contentRes.stderr, exitCode: contentRes.exitCode };
    }

    case 'uniq': {
      const { flags, positional } = parseFlags(args);
      const contentRes = readTextInputs(positional, stdin, state, 'uniq');
      if (contentRes.exitCode !== 0 && !contentRes.text) {
        return { stdout: '', stderr: contentRes.stderr, exitCode: contentRes.exitCode };
      }
      const lines = splitLinesPreserve(contentRes.text);
      const groups: { line: string; count: number }[] = [];
      for (const l of lines) {
        if (groups.length > 0 && groups[groups.length - 1].line === l) {
          groups[groups.length - 1].count++;
        } else {
          groups.push({ line: l, count: 1 });
        }
      }
      const filtered = flags.has('d') ? groups.filter((g) => g.count > 1) : groups;
      const out = filtered.map((g) => (flags.has('c') ? `${String(g.count).padStart(7)} ${g.line}` : g.line));
      return { stdout: out.length ? out.join('\n') + '\n' : '', stderr: contentRes.stderr, exitCode: contentRes.exitCode };
    }

    case 'cut': {
      let delimiter = '\t';
      let fieldSpec = '1';
      const files: string[] = [];
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-d' && args[i + 1]) {
          delimiter = args[i + 1];
          i++;
        } else if (args[i].startsWith('-d') && args[i].length > 2) {
          delimiter = args[i].slice(2);
        } else if (args[i] === '-f' && args[i + 1]) {
          fieldSpec = args[i + 1];
          i++;
        } else if (args[i].startsWith('-f') && args[i].length > 2) {
          fieldSpec = args[i].slice(2);
        } else {
          files.push(args[i]);
        }
      }
      const fieldIndices = fieldSpec
        .split(',')
        .map((n) => parseInt(n, 10) - 1)
        .filter((n) => !Number.isNaN(n) && n >= 0);

      const contentRes = readTextInputs(files, stdin, state, 'cut');
      if (contentRes.exitCode !== 0 && !contentRes.text) {
        return { stdout: '', stderr: contentRes.stderr, exitCode: contentRes.exitCode };
      }
      const lines = splitLinesPreserve(contentRes.text);
      const out = lines.map((l) => {
        const cols = l.split(delimiter);
        return fieldIndices.map((idx) => cols[idx] ?? '').join(delimiter);
      });
      return { stdout: out.length ? out.join('\n') + '\n' : '', stderr: contentRes.stderr, exitCode: contentRes.exitCode };
    }

    case 'tr': {
      const { flags, positional } = parseFlags(args);
      const input = stdin ?? '';
      if (flags.has('d') && positional[0]) {
        const chars = new Set(expandTrSet(positional[0]).split(''));
        return { stdout: [...input].filter((c) => !chars.has(c)).join(''), stderr: '', exitCode: 0 };
      }
      if (positional.length < 2) {
        return { stdout: '', stderr: 'tr: missing operand\n', exitCode: 1 };
      }
      const set1 = expandTrSet(positional[0]);
      const set2 = expandTrSet(positional[1]);
      let out = '';
      for (const ch of input) {
        const idx = set1.indexOf(ch);
        if (idx !== -1) {
          out += set2[Math.min(idx, set2.length - 1)] ?? ch;
        } else {
          out += ch;
        }
      }
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'diff': {
      const { positional } = parseFlags(args);
      if (positional.length < 2) {
        return { stdout: '', stderr: 'diff: missing operand\n', exitCode: 2 };
      }
      const n1 = getNode(state.fs, normalizePath(positional[0], state.cwd, home));
      const n2 = getNode(state.fs, normalizePath(positional[1], state.cwd, home));
      if (!n1 || n1.type !== 'file' || !n2 || n2.type !== 'file') {
        return { stdout: '', stderr: 'diff: No such file or directory\n', exitCode: 2 };
      }
      const l1 = splitLinesPreserve(n1.content);
      const l2 = splitLinesPreserve(n2.content);
      const maxLen = Math.max(l1.length, l2.length);
      const diffs: string[] = [];
      for (let i = 0; i < maxLen; i++) {
        if (l1[i] !== l2[i]) {
          diffs.push(`${i + 1}c${i + 1}`);
          if (l1[i] !== undefined) diffs.push(`< ${l1[i]}`);
          diffs.push('---');
          if (l2[i] !== undefined) diffs.push(`> ${l2[i]}`);
        }
      }
      return {
        stdout: diffs.length ? diffs.join('\n') + '\n' : '',
        stderr: '',
        exitCode: diffs.length ? 1 : 0,
      };
    }

    case 'tee': {
      const { flags, positional } = parseFlags(args);
      const data = stdin ?? '';
      let stderr = '';
      let exitCode = 0;
      for (const fileArg of positional) {
        const abs = normalizePath(fileArg, state.cwd, home);
        try {
          writeFileAt(state.fs, abs, data, {
            append: flags.has('a'),
            owner: effectiveUser,
            group: state.group,
          });
        } catch (e) {
          stderr += `tee: ${fileArg}: ${(e as Error).message}\n`;
          exitCode = 1;
        }
      }
      return { stdout: data, stderr, exitCode };
    }

    case 'grep': {
      const { flags, positional } = parseFlags(args);
      if (positional.length === 0) {
        return { stdout: '', stderr: 'Usage: grep [OPTION]... PATTERNS [FILE]...\n', exitCode: 2 };
      }
      const pattern = positional[0];
      const targets = positional.slice(1);
      const ignoreCase = flags.has('i');
      const showLineNum = flags.has('n');
      const invert = flags.has('v');
      const countOnly = flags.has('c');
      const recursive = flags.has('r') || flags.has('R');

      let regex: RegExp;
      try {
        regex = new RegExp(pattern, ignoreCase ? 'i' : undefined);
      } catch {
        regex = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), ignoreCase ? 'i' : undefined);
      }

      const outLines: string[] = [];
      let stderr = '';
      let matchedAny = false;

      const searchContent = (content: string, prefixLabel?: string) => {
        const lines = splitLinesPreserve(content);
        let count = 0;
        lines.forEach((line, idx) => {
          const hit = regex.test(line);
          if (invert ? !hit : hit) {
            matchedAny = true;
            count++;
            if (!countOnly) {
              const parts: string[] = [];
              if (prefixLabel) parts.push(prefixLabel);
              if (showLineNum) parts.push(String(idx + 1));
              parts.push(line);
              outLines.push(parts.join(':'));
            }
          }
        });
        if (countOnly) {
          outLines.push(prefixLabel ? `${prefixLabel}:${count}` : String(count));
        }
      };

      const walkAndSearch = (dir: DirNode, baseLabel: string) => {
        for (const child of Object.values(dir.children).sort((a, b) => a.name.localeCompare(b.name))) {
          const childLabel = `${baseLabel}/${child.name}`;
          if (child.type === 'file') {
            searchContent(child.content, childLabel);
          } else if (child.type === 'dir') {
            walkAndSearch(child, childLabel);
          }
        }
      };

      if (targets.length === 0 && !recursive) {
        if (stdin !== null) searchContent(stdin);
      } else {
        const effTargets = targets.length > 0 ? targets : ['.'];
        const showPrefix = effTargets.length > 1 || recursive;
        for (const t of effTargets) {
          const abs = normalizePath(t, state.cwd, home);
          const node = getNode(state.fs, abs);
          if (!node) {
            stderr += `grep: ${t}: No such file or directory\n`;
            continue;
          }
          if (node.type === 'dir') {
            if (recursive) {
              walkAndSearch(node, t.replace(/\/$/, ''));
            } else {
              stderr += `grep: ${t}: Is a directory\n`;
            }
          } else if (node.type === 'file') {
            searchContent(node.content, showPrefix ? t : undefined);
          }
        }
      }

      return {
        stdout: outLines.length ? outLines.join('\n') + '\n' : '',
        stderr,
        exitCode: matchedAny ? 0 : 1,
      };
    }

    case 'find': {
      let startPath = '.';
      let namePattern: string | null = null;
      let caseInsensitive = false;
      let typeFilter: 'f' | 'd' | null = null;
      let maxDepth = 99;

      let i = 0;
      if (args[0] && !args[0].startsWith('-')) {
        startPath = args[0];
        i = 1;
      }
      for (; i < args.length; i++) {
        if (args[i] === '-name' && args[i + 1]) {
          namePattern = args[++i];
          caseInsensitive = false;
        } else if (args[i] === '-iname' && args[i + 1]) {
          namePattern = args[++i];
          caseInsensitive = true;
        } else if (args[i] === '-type' && args[i + 1]) {
          const t = args[++i];
          if (t === 'f' || t === 'd') typeFilter = t;
        } else if (args[i] === '-maxdepth' && args[i + 1]) {
          maxDepth = parseInt(args[++i], 10) || 99;
        }
      }

      const abs = normalizePath(startPath, state.cwd, home);
      const startNode = getNode(state.fs, abs);
      if (!startNode) {
        return { stdout: '', stderr: `find: '${startPath}': No such file or directory\n`, exitCode: 1 };
      }

      const results: string[] = [];
      const visit = (node: FSNode, displayPath: string, depth: number) => {
        const typeMatch =
          !typeFilter ||
          (typeFilter === 'f' && node.type === 'file') ||
          (typeFilter === 'd' && node.type === 'dir');
        const nameMatch = !namePattern || matchGlob(namePattern, node.name, caseInsensitive);

        if (typeMatch && nameMatch) {
          results.push(displayPath);
        }
        if (node.type === 'dir' && depth < maxDepth) {
          const base = displayPath === '/' ? '' : displayPath.replace(/\/$/, '');
          for (const child of Object.values(node.children).sort((a, b) => a.name.localeCompare(b.name))) {
            visit(child, `${base}/${child.name}`, depth + 1);
          }
        }
      };

      visit(startNode, startPath, 0);
      return { stdout: results.length ? results.join('\n') + '\n' : '', stderr: '', exitCode: 0 };
    }

    case 'which':
    case 'whereis': {
      const target = args[0];
      if (!target) return { stdout: '', stderr: '', exitCode: 1 };
      if (ALL_COMMANDS.includes(target)) {
        const out =
          cmd === 'which'
            ? `/usr/bin/${target}\n`
            : `${target}: /usr/bin/${target} /usr/share/man/man1/${target}.1.gz\n`;
        return { stdout: out, stderr: '', exitCode: 0 };
      }
      return { stdout: '', stderr: `${cmd}: no ${target} in (${state.env.PATH})\n`, exitCode: 1 };
    }

    case 'chmod': {
      const { flags, positional } = parseFlags(args);
      if (positional.length < 2) {
        return { stdout: '', stderr: 'chmod: missing operand\n', exitCode: 1 };
      }
      const [modeSpec, ...targets] = positional;
      const recursive = flags.has('R');
      let stderr = '';
      let exitCode = 0;

      const applyNode = (node: FSNode) => {
        const updated = applyChmod(node.permissions, modeSpec);
        if (updated === null) {
          stderr += `chmod: invalid mode: '${modeSpec}'\n`;
          exitCode = 1;
          return;
        }
        node.permissions = updated;
        if (recursive && node.type === 'dir') {
          for (const child of Object.values(node.children)) applyNode(child);
        }
      };

      for (const t of targets) {
        const abs = normalizePath(t, state.cwd, home);
        const node = getNode(state.fs, abs);
        if (!node) {
          stderr += `chmod: cannot access '${t}': No such file or directory\n`;
          exitCode = 1;
          continue;
        }
        applyNode(node);
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'chown': {
      const { flags, positional } = parseFlags(args);
      if (positional.length < 2) {
        return { stdout: '', stderr: 'chown: missing operand\n', exitCode: 1 };
      }
      if (!asRoot && state.user !== 'root') {
        return { stdout: '', stderr: 'chown: Operation not permitted (sudo 를 사용해 실행하세요)\n', exitCode: 1 };
      }
      const [ownerSpec, ...targets] = positional;
      const [newOwner, newGroup] = ownerSpec.split(':');
      const recursive = flags.has('R');
      let stderr = '';
      let exitCode = 0;

      const applyOwner = (node: FSNode) => {
        if (newOwner) node.owner = newOwner;
        if (newGroup) node.group = newGroup;
        if (recursive && node.type === 'dir') {
          for (const child of Object.values(node.children)) applyOwner(child);
        }
      };

      for (const t of targets) {
        const abs = normalizePath(t, state.cwd, home);
        const node = getNode(state.fs, abs);
        if (!node) {
          stderr += `chown: cannot access '${t}': No such file or directory\n`;
          exitCode = 1;
          continue;
        }
        applyOwner(node);
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'id':
      return {
        stdout:
          effectiveUser === 'root'
            ? 'uid=0(root) gid=0(root) groups=0(root)\n'
            : 'uid=1000(yundo) gid=1000(yundo) groups=1000(yundo),27(sudo),33(www-data),1001(devops)\n',
        stderr: '',
        exitCode: 0,
      };

    case 'groups':
      return {
        stdout: effectiveUser === 'root' ? 'root\n' : 'yundo sudo www-data devops\n',
        stderr: '',
        exitCode: 0,
      };

    case 'umask': {
      if (args.length === 0) {
        return { stdout: '0' + formatOctal(state.umask) + '\n', stderr: '', exitCode: 0 };
      }
      if (/^[0-7]{3,4}$/.test(args[0])) {
        state.umask = parseInt(args[0].slice(-3), 8);
        return { stdout: '', stderr: '', exitCode: 0 };
      }
      return { stdout: '', stderr: `umask: ${args[0]}: octal number out of range\n`, exitCode: 1 };
    }

    case 'sudo': {
      if (args.length === 0) {
        return { stdout: '', stderr: 'usage: sudo <command>\n', exitCode: 1 };
      }
      return runSingleCommand(args, stdin, state, true);
    }

    case 'su': {
      const target = args[0] === '-' ? args[1] || 'root' : args[0] || 'root';
      if (target === 'yundo' || target === 'root' || target === 'devops') {
        state.user = target;
        state.env.USER = target;
        return { stdout: `Switched user to ${target} (실습 시뮬레이션)\n`, stderr: '', exitCode: 0 };
      }
      return { stdout: '', stderr: `su: user ${target} does not exist\n`, exitCode: 1 };
    }

    case 'ps': {
      const joined = args.join(' ');
      if (joined.includes('aux') || joined.includes('-ef') || joined.includes('-e')) {
        const header = 'USER       PID  %CPU %MEM STAT START   TIME COMMAND';
        const rows = state.processes.map(
          (p) =>
            `${p.user.padEnd(8)} ${String(p.pid).padStart(5)}  ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)} ${p.stat.padEnd(4)} ${p.start.padEnd(5)} ${p.time.padStart(6)} ${p.command}`,
        );
        return { stdout: [header, ...rows].join('\n') + '\n', stderr: '', exitCode: 0 };
      }
      const userProcs = state.processes.filter((p) => p.user === state.user);
      const header = '  PID TTY          TIME CMD';
      const rows = userProcs.map((p) => `${String(p.pid).padStart(5)} pts/0    00:${p.time.padStart(5, '0')} ${p.command.split(' ')[0]}`);
      return { stdout: [header, ...rows].join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'top': {
      const sorted = [...state.processes].sort((a, b) => b.cpu - a.cpu);
      const lines = [
        `top - 20:42:10 up 3 days, 12:42, 1 user, load average: 0.42, 0.35, 0.28`,
        `Tasks: ${state.processes.length} total,   1 running, ${state.processes.length - 1} sleeping,   0 stopped`,
        `%Cpu(s): 24.1 us,  2.3 sy,  0.0 ni, 73.6 id`,
        `MiB Mem :   7968.0 total,   4120.4 free,   2314.2 used,   1533.4 buff/cache`,
        '',
        '  PID USER      %CPU %MEM  TIME+  COMMAND',
        ...sorted.map(
          (p) => `${String(p.pid).padStart(5)} ${p.user.padEnd(9)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)}  ${p.time.padStart(6)} ${p.command}`,
        ),
        '',
        '(웹 실습실에서는 스냅샷 모드로 출력됩니다)',
      ];
      return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'kill': {
      const filteredArgs = args.filter((a) => !a.startsWith('-'));
      if (filteredArgs.length === 0) {
        return { stdout: '', stderr: 'kill: usage: kill [-9] pid ...\n', exitCode: 1 };
      }
      let stderr = '';
      let exitCode = 0;
      for (const pidStr of filteredArgs) {
        const pid = parseInt(pidStr, 10);
        if (pid === 1) {
          stderr += 'kill: (1) - Operation not permitted\n';
          exitCode = 1;
          continue;
        }
        const idx = state.processes.findIndex((p) => p.pid === pid);
        if (idx === -1) {
          stderr += `bash: kill: (${pidStr}) - No such process\n`;
          exitCode = 1;
          continue;
        }
        state.processes.splice(idx, 1);
      }
      return { stdout: '', stderr, exitCode };
    }

    case 'pkill': {
      const pat = args.find((a) => !a.startsWith('-'));
      if (!pat) return { stdout: '', stderr: 'pkill: no matching criteria specified\n', exitCode: 1 };
      const before = state.processes.length;
      state.processes = state.processes.filter((p) => p.pid === 1 || !p.command.includes(pat));
      return { stdout: '', stderr: '', exitCode: state.processes.length < before ? 0 : 1 };
    }

    case 'jobs': {
      const jobs = state.processes.filter((p) => p.isBackgroundJob);
      if (jobs.length === 0) return { stdout: '', stderr: '', exitCode: 0 };
      const out = jobs.map((j) => `[${j.jobId}]+  Running                 ${j.command} & (PID: ${j.pid})`).join('\n') + '\n';
      return { stdout: out, stderr: '', exitCode: 0 };
    }

    case 'bg':
    case 'fg':
      return { stdout: `${cmd}: job control simulated in web terminal\n`, stderr: '', exitCode: 0 };

    case 'sleep':
      return { stdout: '', stderr: '', exitCode: 0 };

    case 'df': {
      const { flags } = parseFlags(args);
      if (flags.has('h')) {
        return {
          stdout: [
            'Filesystem      Size  Used Avail Use% Mounted on',
            '/dev/vda1        40G   14G   25G  36% /',
            'tmpfs           3.9G  1.2M  3.9G   1% /dev/shm',
            '/dev/vdb1       100G   76G   24G  76% /var/log',
          ].join('\n') + '\n',
          stderr: '',
          exitCode: 0,
        };
      }
      return {
        stdout: [
          'Filesystem     1K-blocks     Used Available Use% Mounted on',
          '/dev/vda1       41943040 14680064  26214400  36% /',
          'tmpfs            4089446     1228   4088218   1% /dev/shm',
          '/dev/vdb1      104857600 79691776  25165824  76% /var/log',
        ].join('\n') + '\n',
        stderr: '',
        exitCode: 0,
      };
    }

    case 'du': {
      const { flags, positional } = parseFlags(args);
      const human = flags.has('h');
      const summary = flags.has('s');
      const targets = positional.length > 0 ? positional : ['.'];
      let stdout = '';
      let stderr = '';
      let exitCode = 0;

      for (const t of targets) {
        const abs = normalizePath(t, state.cwd, home);
        const node = getNode(state.fs, abs);
        if (!node) {
          stderr += `du: cannot access '${t}': No such file or directory\n`;
          exitCode = 1;
          continue;
        }
        const total = getRecursiveSize(node);
        const fmt = (b: number) => (human ? formatHumanSize(b).padEnd(6) : String(Math.ceil(b / 1024)).padEnd(6));
        if (summary || node.type !== 'dir') {
          stdout += `${fmt(total)}\t${t}\n`;
        } else {
          for (const child of Object.values(node.children)) {
            stdout += `${fmt(getRecursiveSize(child))}\t${t === '.' ? './' + child.name : t + '/' + child.name}\n`;
          }
          stdout += `${fmt(total)}\t${t}\n`;
        }
      }
      return { stdout, stderr, exitCode };
    }

    case 'free': {
      const { flags } = parseFlags(args);
      if (flags.has('h')) {
        return {
          stdout: [
            '               total        used        free      shared  buff/cache   available',
            'Mem:           7.8Gi       2.3Gi       4.0Gi       124Mi       1.5Gi       5.2Gi',
            'Swap:          2.0Gi          0B       2.0Gi',
          ].join('\n') + '\n',
          stderr: '',
          exitCode: 0,
        };
      }
      return {
        stdout: [
          '               total        used        free      shared  buff/cache   available',
          'Mem:         8159232     2369740     4219289      126976     1570203     5452595',
          'Swap:        2097152           0     2097152',
        ].join('\n') + '\n',
        stderr: '',
        exitCode: 0,
      };
    }

    case 'tar': {
      // Support tar -czvf archive.tar.gz target..., tar -xzvf archive.tar.gz [-C dir], tar -tzvf archive.tar.gz
      let mode: 'c' | 'x' | 't' | null = null;
      let verbose = false;
      let archivePath = '';
      let targetDir = state.cwd;
      const items: string[] = [];

      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-C' && args[i + 1]) {
          targetDir = normalizePath(args[++i], state.cwd, home);
        } else if (a === '-f' && args[i + 1]) {
          archivePath = args[++i];
        } else if (i === 0 && (a.startsWith('-') || /^[cxvztf]+$/.test(a))) {
          const fl = a.replace(/^-/, '');
          if (fl.includes('c')) mode = 'c';
          if (fl.includes('x')) mode = 'x';
          if (fl.includes('t')) mode = 't';
          if (fl.includes('v')) verbose = true;
          if (fl.includes('f') && args[i + 1]) {
            archivePath = args[++i];
          }
        } else {
          items.push(a);
        }
      }

      if (!mode || !archivePath) {
        return { stdout: '', stderr: 'tar: 사용법 예: tar -czvf backup.tar.gz projects/ 또는 tar -xzvf backup.tar.gz\n', exitCode: 1 };
      }

      const archiveAbs = normalizePath(archivePath, state.cwd, home);

      if (mode === 'c') {
        if (items.length === 0) {
          return { stdout: '', stderr: 'tar: Cowardly refusing to create an empty archive\n', exitCode: 1 };
        }
        const entries: Record<string, string> = {};
        const logLines: string[] = [];

        const collect = (node: FSNode, relPath: string) => {
          if (node.type === 'file') {
            entries[relPath] = node.content;
            logLines.push(relPath);
          } else if (node.type === 'dir') {
            logLines.push(relPath + '/');
            for (const child of Object.values(node.children)) {
              collect(child, `${relPath}/${child.name}`);
            }
          }
        };

        for (const item of items) {
          const itemAbs = normalizePath(item, state.cwd, home);
          const node = getNode(state.fs, itemAbs);
          if (!node) {
            return { stdout: '', stderr: `tar: ${item}: Cannot stat: No such file or directory\n`, exitCode: 2 };
          }
          collect(node, item.replace(/\/$/, ''));
        }

        const archiveContent = `[TAR ARCHIVE: ${Object.keys(entries).length} files]\n${Object.keys(entries).join('\n')}\n`;
        const { parent, name } = splitParentAndName(archiveAbs);
        const parentNode = getNode(state.fs, parent);
        if (!parentNode || parentNode.type !== 'dir') {
          return { stdout: '', stderr: `tar: ${archivePath}: Cannot open: No such file or directory\n`, exitCode: 2 };
        }
        parentNode.children[name] = makeFile(name, archiveContent, 0o644, effectiveUser, state.group, getNowTimestamp(), entries);
        return { stdout: verbose ? logLines.join('\n') + '\n' : '', stderr: '', exitCode: 0 };
      }

      const archNode = getNode(state.fs, archiveAbs);
      if (!archNode || archNode.type !== 'file' || !archNode.archiveEntries) {
        return { stdout: '', stderr: `tar: ${archivePath}: Cannot open archive\n`, exitCode: 2 };
      }

      if (mode === 't') {
        return { stdout: Object.keys(archNode.archiveEntries).join('\n') + '\n', stderr: '', exitCode: 0 };
      }

      if (mode === 'x') {
        const destDirNode = getNode(state.fs, targetDir);
        if (!destDirNode || destDirNode.type !== 'dir') {
          return { stdout: '', stderr: `tar: ${targetDir}: Cannot open: No such file or directory\n`, exitCode: 2 };
        }
        const extracted: string[] = [];
        for (const [relPath, content] of Object.entries(archNode.archiveEntries)) {
          const fullDest = normalizePath(relPath, targetDir, home);
          const { parent } = splitParentAndName(fullDest);
          ensureDir(state.fs, parent, effectiveUser, state.group);
          writeFileAt(state.fs, fullDest, content, { owner: effectiveUser, group: state.group });
          extracted.push(relPath);
        }
        return { stdout: verbose ? extracted.join('\n') + '\n' : '', stderr: '', exitCode: 0 };
      }
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'gzip': {
      const target = args.find((a) => !a.startsWith('-'));
      if (!target) return { stdout: '', stderr: 'gzip: missing file operand\n', exitCode: 1 };
      const abs = normalizePath(target, state.cwd, home);
      const { parent, name } = splitParentAndName(abs);
      const parentNode = getNode(state.fs, parent);
      const node = parentNode?.type === 'dir' ? parentNode.children[name] : null;
      if (!parentNode || parentNode.type !== 'dir' || !node || node.type !== 'file') {
        return { stdout: '', stderr: `gzip: ${target}: No such file\n`, exitCode: 1 };
      }
      parentNode.children[name + '.gz'] = makeFile(
        name + '.gz',
        `[GZIP] ${node.content}`,
        node.permissions,
        node.owner,
        node.group,
        getNowTimestamp(),
        { [name]: node.content },
      );
      delete parentNode.children[name];
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'gunzip': {
      const target = args.find((a) => !a.startsWith('-'));
      if (!target) return { stdout: '', stderr: 'gunzip: missing file operand\n', exitCode: 1 };
      const abs = normalizePath(target, state.cwd, home);
      const { parent, name } = splitParentAndName(abs);
      const parentNode = getNode(state.fs, parent);
      const node = parentNode?.type === 'dir' ? parentNode.children[name] : null;
      if (!node || node.type !== 'file' || !name.endsWith('.gz')) {
        return { stdout: '', stderr: `gunzip: ${target}: unknown suffix -- ignored\n`, exitCode: 1 };
      }
      const origName = name.slice(0, -3);
      const origContent = node.archiveEntries?.[origName] ?? node.content.replace(/^\[GZIP\] /, '');
      (parentNode as DirNode).children[origName] = makeFile(origName, origContent, 0o644, node.owner, node.group, getNowTimestamp());
      delete (parentNode as DirNode).children[name];
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'zip': {
      const { positional } = parseFlags(args);
      if (positional.length < 2) return { stdout: '', stderr: 'zip: usage: zip archive.zip file1 [file2...]\n', exitCode: 1 };
      const [zipArg, ...targets] = positional;
      const entries: Record<string, string> = {};
      const lines: string[] = [];
      for (const t of targets) {
        const node = getNode(state.fs, normalizePath(t, state.cwd, home));
        if (!node) return { stdout: '', stderr: `zip warning: name not matched: ${t}\n`, exitCode: 1 };
        const walk = (n: FSNode, rel: string) => {
          if (n.type === 'file') {
            entries[rel] = n.content;
            lines.push(`  adding: ${rel} (deflated 42%)`);
          } else if (n.type === 'dir') {
            for (const ch of Object.values(n.children)) walk(ch, `${rel}/${ch.name}`);
          }
        };
        walk(node, t.replace(/\/$/, ''));
      }
      const zipAbs = normalizePath(zipArg.endsWith('.zip') ? zipArg : zipArg + '.zip', state.cwd, home);
      const { parent, name } = splitParentAndName(zipAbs);
      const parentNode = getNode(state.fs, parent);
      if (!parentNode || parentNode.type !== 'dir') return { stdout: '', stderr: `zip: cannot create ${zipArg}\n`, exitCode: 1 };
      parentNode.children[name] = makeFile(name, `[ZIP ARCHIVE]\n${Object.keys(entries).join('\n')}\n`, 0o644, effectiveUser, state.group, getNowTimestamp(), entries);
      return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'unzip': {
      const { positional } = parseFlags(args);
      const zipArg = positional[0];
      if (!zipArg) return { stdout: '', stderr: 'unzip: missing archive\n', exitCode: 1 };
      const node = getNode(state.fs, normalizePath(zipArg, state.cwd, home));
      if (!node || node.type !== 'file' || !node.archiveEntries) {
        return { stdout: '', stderr: `unzip: cannot find or open ${zipArg}\n`, exitCode: 9 };
      }
      const lines = [`Archive:  ${zipArg}`];
      for (const [rel, content] of Object.entries(node.archiveEntries)) {
        const full = normalizePath(rel, state.cwd, home);
        ensureDir(state.fs, splitParentAndName(full).parent, effectiveUser, state.group);
        writeFileAt(state.fs, full, content, { owner: effectiveUser, group: state.group });
        lines.push(`  inflating: ${rel}`);
      }
      return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
    }

    case 'apt': {
      const sub = args[0];
      if (!sub) return { stdout: 'Usage: apt [update | list | install <pkg> | remove <pkg>]\n', stderr: '', exitCode: 0 };
      if (sub === 'update') {
        if (!asRoot && state.user !== 'root') {
          return { stdout: '', stderr: 'E: Could not open lock file - open (13: Permission denied) — sudo apt update 를 사용하세요\n', exitCode: 100 };
        }
        state.aptUpdated = true;
        return {
          stdout: [
            'Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease',
            'Get:2 http://archive.ubuntu.com/ubuntu noble-updates InRelease [126 kB]',
            'Reading package lists... Done',
            'All packages are up to date.',
          ].join('\n') + '\n',
          stderr: '',
          exitCode: 0,
        };
      }
      if (sub === 'list') {
        const installedOnly = args.includes('--installed');
        const list = state.packages.filter((p) => !installedOnly || p.installed);
        const lines = ['Listing... Done', ...list.map((p) => `${p.name}/noble ${p.version} amd64${p.installed ? ' [installed]' : ''}`)];
        return { stdout: lines.join('\n') + '\n', stderr: '', exitCode: 0 };
      }
      if (sub === 'install') {
        if (!asRoot && state.user !== 'root') {
          return { stdout: '', stderr: 'E: Permission denied — sudo apt install <패키지> 를 사용하세요\n', exitCode: 100 };
        }
        const pkgName = args.slice(1).find((a) => !a.startsWith('-'));
        if (!pkgName) return { stdout: '', stderr: 'apt install: 패키지 이름을 입력하세요\n', exitCode: 1 };
        let pkg = state.packages.find((p) => p.name === pkgName);
        if (!pkg) {
          pkg = { name: pkgName, version: '1.0.0-1ubuntu1', description: `${pkgName} utility`, installed: false };
          state.packages.push(pkg);
        }
        if (pkg.installed) {
          return { stdout: `${pkgName} is already the newest version (${pkg.version}).\n`, stderr: '', exitCode: 0 };
        }
        pkg.installed = true;
        return {
          stdout: [
            'Reading package lists... Done',
            'Building dependency tree... Done',
            `The following NEW packages will be installed:\n  ${pkg.name}`,
            `Unpacking ${pkg.name} (${pkg.version}) ...`,
            `Setting up ${pkg.name} (${pkg.version}) ...`,
          ].join('\n') + '\n',
          stderr: '',
          exitCode: 0,
        };
      }
      if (sub === 'remove') {
        if (!asRoot && state.user !== 'root') {
          return { stdout: '', stderr: 'E: Permission denied — sudo apt remove <패키지> 를 사용하세요\n', exitCode: 100 };
        }
        const pkgName = args.slice(1).find((a) => !a.startsWith('-'));
        const pkg = state.packages.find((p) => p.name === pkgName);
        if (!pkg || !pkg.installed) {
          return { stdout: '', stderr: `Package '${pkgName}' is not installed, so not removed\n`, exitCode: 100 };
        }
        pkg.installed = false;
        return { stdout: `Removing ${pkg.name} (${pkg.version}) ...\n`, stderr: '', exitCode: 0 };
      }
      return { stdout: '', stderr: `E: Invalid operation ${sub}\n`, exitCode: 100 };
    }

    case 'dpkg': {
      if (args.includes('-l')) {
        const header = 'Desired=Unknown/Install/Remove/Purge/Hold\n||/ Name           Version              Description\n+++-==============-====================-=================================';
        const rows = state.packages
          .filter((p) => p.installed)
          .map((p) => `ii  ${p.name.padEnd(14)} ${p.version.padEnd(20)} ${p.description}`);
        return { stdout: [header, ...rows].join('\n') + '\n', stderr: '', exitCode: 0 };
      }
      return { stdout: 'dpkg: -l 옵션으로 설치된 패키지 목록을 확인하세요.\n', stderr: '', exitCode: 0 };
    }

    case 'ip':
    case 'ifconfig': {
      return {
        stdout: [
          '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN',
          '    inet 127.0.0.1/8 scope host lo',
          '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP',
          '    link/ether 02:42:ac:11:00:02 brd ff:ff:ff:ff:ff:ff',
          '    inet 192.168.1.42/24 brd 192.168.1.255 scope global eth0',
        ].join('\n') + '\n',
        stderr: '',
        exitCode: 0,
      };
    }

    case 'ss':
    case 'netstat': {
      return {
        stdout: [
          'Netid  State   Recv-Q  Send-Q   Local Address:Port    Peer Address:Port  Process',
          'tcp    LISTEN  0       128      0.0.0.0:22            0.0.0.0:*          users:(("sshd",pid=412))',
          'tcp    LISTEN  0       511      0.0.0.0:80            0.0.0.0:*          users:(("nginx",pid=221))',
          'tcp    LISTEN  0       511      127.0.0.1:3000        0.0.0.0:*          users:(("node",pid=710))',
          'tcp    LISTEN  0       128      127.0.0.1:5432        0.0.0.0:*          users:(("postgres",pid=302))',
        ].join('\n') + '\n',
        stderr: '',
        exitCode: 0,
      };
    }

    case 'ping': {
      const target = args.find((a) => !a.startsWith('-') && !/^\d+$/.test(a));
      if (!target) return { stdout: '', stderr: 'ping: usage error: Destination address required\n', exitCode: 1 };
      const ipMap: Record<string, string> = {
        localhost: '127.0.0.1',
        '127.0.0.1': '127.0.0.1',
        '8.8.8.8': '8.8.8.8',
        'db.internal': '10.0.0.10',
        'api.internal': '10.0.0.20',
      };
      const resolvedIp = ipMap[target] ?? '93.184.216.34';
      return {
        stdout: [
          `PING ${target} (${resolvedIp}) 56(84) bytes of data.`,
          `64 bytes from ${resolvedIp}: icmp_seq=1 ttl=64 time=0.412 ms`,
          `64 bytes from ${resolvedIp}: icmp_seq=2 ttl=64 time=0.388 ms`,
          `64 bytes from ${resolvedIp}: icmp_seq=3 ttl=64 time=0.405 ms`,
          `--- ${target} ping statistics ---`,
          `3 packets transmitted, 3 received, 0% packet loss, time 204ms`,
        ].join('\n') + '\n',
        stderr: '',
        exitCode: 0,
      };
    }

    case 'curl': {
      const { flags, positional } = parseFlags(args);
      const url = positional[0];
      if (!url) return { stdout: '', stderr: 'curl: try \'curl --help\' for more information\n', exitCode: 2 };
      const headersOnly = flags.has('I');
      if (url.includes('localhost:3000') || url.includes('127.0.0.1:3000') || url.includes('api.internal')) {
        if (headersOnly) {
          return {
            stdout: 'HTTP/1.1 200 OK\nContent-Type: application/json\nX-Powered-By: Yundo-API\nDate: Sat, 05 Dec 2026 11:42:00 GMT\n',
            stderr: '',
            exitCode: 0,
          };
        }
        return {
          stdout: '{"status":"ok","service":"yundo-api","version":"2.4.0","uptime":"3d 12h"}\n',
          stderr: '',
          exitCode: 0,
        };
      }
      if (headersOnly) {
        return {
          stdout: 'HTTP/1.1 200 OK\nServer: nginx/1.24.0 (Ubuntu)\nContent-Type: text/html; charset=utf-8\n',
          stderr: '',
          exitCode: 0,
        };
      }
      return {
        stdout: '<!doctype html><html><body><h1>Welcome to nginx!</h1></body></html>\n',
        stderr: '',
        exitCode: 0,
      };
    }

    case 'dig':
    case 'nslookup': {
      const host = args.find((a) => !a.startsWith('-')) ?? 'api.internal';
      const ip = host === 'db.internal' ? '10.0.0.10' : host === 'api.internal' ? '10.0.0.20' : '93.184.216.34';
      return {
        stdout: `Server:\t\t127.0.0.53\nAddress:\t127.0.0.53#53\n\nName:\t${host}\nAddress: ${ip}\n`,
        stderr: '',
        exitCode: 0,
      };
    }

    case 'ssh': {
      const target = args[0];
      if (!target) return { stdout: '', stderr: 'usage: ssh user@host\n', exitCode: 1 };
      return {
        stdout: `[SSH 시뮬레이션] ${target} 에 키 인증 연결 확인 완료 (원격 명령 테스트 모드)\n`,
        stderr: '',
        exitCode: 0,
      };
    }

    case 'env': {
      const out = Object.entries(state.env)
        .filter(([k]) => k !== '?')
        .map(([k, v]) => `${k}=${v}`)
        .join('\n');
      return { stdout: out + '\n', stderr: '', exitCode: 0 };
    }

    case 'export': {
      if (args.length === 0) {
        const out = Object.entries(state.env)
          .filter(([k]) => k !== '?')
          .map(([k, v]) => `declare -x ${k}="${v}"`)
          .join('\n');
        return { stdout: out + '\n', stderr: '', exitCode: 0 };
      }
      for (const a of args) {
        const eq = a.indexOf('=');
        if (eq > 0) {
          const k = a.slice(0, eq);
          const v = a.slice(eq + 1);
          state.env[k] = v;
        }
      }
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'unset': {
      for (const key of args) delete state.env[key];
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'alias': {
      if (args.length === 0) {
        const out = Object.entries(state.aliases)
          .map(([k, v]) => `alias ${k}='${v}'`)
          .join('\n');
        return { stdout: out ? out + '\n' : '', stderr: '', exitCode: 0 };
      }
      const joined = args.join(' ');
      const eq = joined.indexOf('=');
      if (eq > 0) {
        const name = joined.slice(0, eq).trim();
        const val = joined.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
        state.aliases[name] = val;
        return { stdout: '', stderr: '', exitCode: 0 };
      }
      const existing = state.aliases[args[0]];
      if (existing) return { stdout: `alias ${args[0]}='${existing}'\n`, stderr: '', exitCode: 0 };
      return { stdout: '', stderr: `bash: alias: ${args[0]}: not found\n`, exitCode: 1 };
    }

    case 'unalias': {
      for (const name of args) delete state.aliases[name];
      return { stdout: '', stderr: '', exitCode: 0 };
    }

    case 'source':
    case '.': {
      const target = args[0];
      if (!target) return { stdout: '', stderr: 'bash: source: filename argument required\n', exitCode: 2 };
      const abs = normalizePath(target, state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node || node.type !== 'file') {
        return { stdout: '', stderr: `bash: ${target}: No such file or directory\n`, exitCode: 1 };
      }
      return runShellScript(node.content, state);
    }

    case 'bash':
    case 'sh': {
      const target = args[0];
      if (!target) return { stdout: 'GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)\n', stderr: '', exitCode: 0 };
      const abs = normalizePath(target, state.cwd, home);
      const node = getNode(state.fs, abs);
      if (!node || node.type !== 'file') {
        return { stdout: '', stderr: `bash: ${target}: No such file or directory\n`, exitCode: 127 };
      }
      return runShellScript(node.content, state);
    }

    case 'nano':
    case 'vi':
    case 'vim': {
      const target = args[0];
      if (!target) return { stdout: '', stderr: `${cmd}: 편집할 파일명을 입력하세요 (예: ${cmd} hello.sh)\n`, exitCode: 1 };
      const abs = normalizePath(target, state.cwd, home);
      const node = getNode(state.fs, abs);
      if (node && node.type === 'dir') {
        return { stdout: '', stderr: `${cmd}: ${target}: Is a directory\n`, exitCode: 1 };
      }
      return {
        stdout: '',
        stderr: '',
        exitCode: 0,
        openEditor: {
          filePath: abs,
          content: node?.type === 'file' ? node.content : '',
          editorName: cmd === 'nano' ? 'nano' : 'vi',
        },
      };
    }

    case 'history': {
      const out = state.history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n');
      return { stdout: out ? out + '\n' : '', stderr: '', exitCode: 0 };
    }

    case 'man': {
      const topic = args[0];
      if (!topic) return { stdout: '어떤 명령어의 매뉴얼을 보시겠습니까? 예: man ls, man grep, man chmod\n', stderr: '', exitCode: 0 };
      if (MAN_PAGES[topic]) {
        return {
          stdout: `=== MANUAL: ${topic.toUpperCase()}(1) ===\n${MAN_PAGES[topic]}\n`,
          stderr: '',
          exitCode: 0,
        };
      }
      return { stdout: '', stderr: `No manual entry for ${topic}\n`, exitCode: 16 };
    }

    case 'help': {
      return {
        stdout: [
          'Yundo Linux Lab 가상 셸 — 지원 명령어 요약:',
          '  탐색/파일 : pwd, ls, cd, tree, mkdir, touch, cp, mv, rm, rmdir, ln, stat, file',
          '  텍스트    : cat, tac, head, tail, nl, wc, sort, uniq, cut, tr, diff, tee, echo',
          '  검색      : grep, find, which, whereis',
          '  권한/계정 : chmod, chown, id, whoami, groups, sudo, su, umask',
          '  시스템    : uname, hostname, date, uptime, ps, top, kill, pkill, jobs, df, du, free',
          '  압축/패키지: tar, gzip, gunzip, zip, unzip, apt, dpkg',
          '  네트워크/셸: ip, ss, ping, curl, dig, env, export, alias, bash, nano, vi, man, history, clear',
          '  파이프/리다이렉션: |, >, >>, <, 2>, 2>&1, &&, ||, ;, &',
        ].join('\n') + '\n',
        stderr: '',
        exitCode: 0,
      };
    }

    default:
      return {
        stdout: '',
        stderr: `bash: ${cmd}: command not found (도움말은 'help' 또는 'man <명령어>' 를 입력하세요)\n`,
        exitCode: 127,
      };
  }
}

function runShellScript(scriptContent: string, state: ShellState): ExecResult {
  const lines = scriptContent.split(/\r?\n/);
  let stdout = '';
  let stderr = '';
  let exitCode = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const res = executeLine(line, state, false);
    stdout += res.stdout;
    stderr += res.stderr;
    exitCode = res.exitCode;
  }

  return { stdout, stderr, exitCode };
}

function readTextInputs(
  files: string[],
  stdin: string | null,
  state: ShellState,
  cmdName: string,
): { text: string; stderr: string; exitCode: number } {
  if (files.length === 0) {
    return { text: stdin ?? '', stderr: '', exitCode: 0 };
  }
  const chunks: string[] = [];
  let stderr = '';
  let exitCode = 0;
  const home = state.env.HOME || '/home/yundo';
  for (const f of files) {
    const abs = normalizePath(f, state.cwd, home);
    const node = getNode(state.fs, abs);
    if (!node) {
      stderr += `${cmdName}: ${f}: No such file or directory\n`;
      exitCode = 1;
      continue;
    }
    if (node.type !== 'file') {
      stderr += `${cmdName}: ${f}: Is a directory\n`;
      exitCode = 1;
      continue;
    }
    chunks.push(node.content);
  }
  return { text: chunks.join(''), stderr, exitCode };
}

function splitLinesPreserve(text: string): string[] {
  if (!text) return [];
  const raw = text.split('\n');
  if (raw.length > 0 && raw[raw.length - 1] === '') raw.pop();
  return raw;
}

function expandTrSet(spec: string): string {
  if (spec === '[:lower:]') return 'abcdefghijklmnopqrstuvwxyz';
  if (spec === '[:upper:]') return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < spec.length; i++) {
    if (spec[i + 1] === '-' && spec[i + 2]) {
      const start = spec.charCodeAt(i);
      const end = spec.charCodeAt(i + 2);
      for (let c = start; c <= end; c++) result += String.fromCharCode(c);
      i += 2;
    } else {
      result += spec[i];
    }
  }
  return result;
}

export function getAutocomplete(input: string, state: ShellState): { completed: string; suggestions: string[] } {
  const home = state.env.HOME || '/home/yundo';
  const parts = input.split(/\s+/);
  const endsWithSpace = /\s$/.test(input);

  // Command completion
  if (parts.length <= 1 && !endsWithSpace) {
    const prefix = parts[0] || '';
    const matches = ALL_COMMANDS.filter((c) => c.startsWith(prefix)).sort();
    if (matches.length === 1) return { completed: matches[0] + ' ', suggestions: matches };
    return { completed: input, suggestions: matches.slice(0, 12) };
  }

  // File/Directory path completion
  const currentToken = endsWithSpace ? '' : parts[parts.length - 1];
  const slashIdx = currentToken.lastIndexOf('/');
  const dirPrefix = slashIdx >= 0 ? currentToken.slice(0, slashIdx + 1) : '';
  const namePrefix = slashIdx >= 0 ? currentToken.slice(slashIdx + 1) : currentToken;

  const lookupDir = dirPrefix ? normalizePath(dirPrefix, state.cwd, home) : state.cwd;
  const dirNode = getNode(state.fs, lookupDir);
  if (!dirNode || dirNode.type !== 'dir') return { completed: input, suggestions: [] };

  const matches = Object.values(dirNode.children)
    .filter((child) => {
      if (child.name.startsWith('.') && !namePrefix.startsWith('.')) return false;
      return child.name.startsWith(namePrefix);
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const suggestions = matches.map((m) => (m.type === 'dir' ? m.name + '/' : m.name));

  if (matches.length === 1) {
    const match = matches[0];
    const replacement = dirPrefix + match.name + (match.type === 'dir' ? '/' : '');
    const before = endsWithSpace ? input : input.slice(0, input.length - currentToken.length);
    return { completed: before + replacement, suggestions };
  }

  return { completed: input, suggestions: suggestions.slice(0, 12) };
}
