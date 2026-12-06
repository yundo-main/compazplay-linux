import { DirNode, FileNode, FSNode, SymlinkNode } from './types';

const DEFAULT_TIME = 'Dec 05 14:20';

export function makeFile(
  name: string,
  content: string,
  permissions = 0o644,
  owner = 'yundo',
  group = 'yundo',
  mtime = DEFAULT_TIME,
  archiveEntries?: Record<string, string>,
): FileNode {
  return {
    name,
    type: 'file',
    content,
    permissions,
    owner,
    group,
    mtime,
    ...(archiveEntries ? { archiveEntries } : {}),
  };
}

export function makeDir(
  name: string,
  children: Record<string, FSNode> = {},
  permissions = 0o755,
  owner = 'yundo',
  group = 'yundo',
  mtime = DEFAULT_TIME,
): DirNode {
  return {
    name,
    type: 'dir',
    children,
    permissions,
    owner,
    group,
    mtime,
  };
}

export function makeSymlink(
  name: string,
  target: string,
  owner = 'yundo',
  group = 'yundo',
  mtime = DEFAULT_TIME,
): SymlinkNode {
  return {
    name,
    type: 'symlink',
    target,
    permissions: 0o777,
    owner,
    group,
    mtime,
  };
}

export function cloneFS<T extends FSNode>(node: T): T {
  return structuredClone(node);
}

export function normalizePath(inputPath: string, cwd: string, home = '/home/yundo'): string {
  let raw = inputPath.trim();
  if (!raw) return cwd;

  if (raw === '~') {
    raw = home;
  } else if (raw.startsWith('~/')) {
    raw = home + raw.slice(1);
  }

  const combined = raw.startsWith('/') ? raw : `${cwd === '/' ? '' : cwd}/${raw}`;
  const parts = combined.split('/');
  const resolved: string[] = [];

  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      resolved.pop();
    } else {
      resolved.push(part);
    }
  }

  return '/' + resolved.join('/');
}

export function splitParentAndName(absPath: string): { parent: string; name: string } {
  if (absPath === '/') return { parent: '/', name: '' };
  const cleaned = absPath.endsWith('/') && absPath.length > 1 ? absPath.slice(0, -1) : absPath;
  const idx = cleaned.lastIndexOf('/');
  const parent = idx <= 0 ? '/' : cleaned.slice(0, idx);
  const name = cleaned.slice(idx + 1);
  return { parent, name };
}

export function getNodeRaw(root: DirNode, absPath: string): FSNode | null {
  if (absPath === '/') return root;
  const parts = absPath.split('/').filter(Boolean);
  let curr: FSNode = root;

  for (let i = 0; i < parts.length; i++) {
    if (curr.type === 'symlink') {
      const targetPath = normalizePath(curr.target, '/' + parts.slice(0, i).join('/'));
      const resolved = getNode(root, targetPath);
      if (!resolved) return null;
      curr = resolved;
    }
    if (curr.type !== 'dir') return null;
    const next: FSNode | undefined = curr.children[parts[i]];
    if (!next) return null;
    curr = next;
  }
  return curr;
}

export function getNode(root: DirNode, absPath: string, depth = 0): FSNode | null {
  if (depth > 8) return null;
  const node = getNodeRaw(root, absPath);
  if (!node) return null;
  if (node.type === 'symlink') {
    const { parent } = splitParentAndName(absPath);
    const resolvedTarget = normalizePath(node.target, parent);
    return getNode(root, resolvedTarget, depth + 1);
  }
  return node;
}

export function ensureDir(root: DirNode, absPath: string, owner = 'yundo', group = 'yundo'): DirNode {
  if (absPath === '/') return root;
  const parts = absPath.split('/').filter(Boolean);
  let curr = root;
  for (const part of parts) {
    const existing = curr.children[part];
    if (!existing) {
      const next = makeDir(part, {}, 0o755, owner, group);
      curr.children[part] = next;
      curr = next;
    } else if (existing.type === 'dir') {
      curr = existing;
    } else {
      throw new Error(`'${part}': Not a directory`);
    }
  }
  return curr;
}

export function writeFileAt(
  root: DirNode,
  absPath: string,
  content: string,
  options?: { append?: boolean; permissions?: number; owner?: string; group?: string },
): FileNode {
  const { parent, name } = splitParentAndName(absPath);
  const parentNode = getNode(root, parent);
  if (!parentNode || parentNode.type !== 'dir') {
    throw new Error(`No such file or directory: ${absPath}`);
  }
  const existing = parentNode.children[name];
  if (existing && existing.type === 'dir') {
    throw new Error(`Is a directory: ${absPath}`);
  }
  if (existing && existing.type === 'file') {
    existing.content = options?.append ? existing.content + content : content;
    if (options?.permissions !== undefined) existing.permissions = options.permissions;
    existing.mtime = getNowTimestamp();
    return existing;
  }
  const file = makeFile(
    name,
    content,
    options?.permissions ?? 0o644,
    options?.owner ?? 'yundo',
    options?.group ?? 'yundo',
    getNowTimestamp(),
  );
  parentNode.children[name] = file;
  return file;
}

export function getNowTimestamp(): string {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = months[now.getMonth()];
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${m} ${d} ${hh}:${mm}`;
}

export function formatPermissions(node: FSNode): string {
  const prefix = node.type === 'dir' ? 'd' : node.type === 'symlink' ? 'l' : '-';
  const p = node.permissions;
  const triplet = (shift: number) => {
    const bits = (p >> shift) & 7;
    return (bits & 4 ? 'r' : '-') + (bits & 2 ? 'w' : '-') + (bits & 1 ? 'x' : '-');
  };
  return prefix + triplet(6) + triplet(3) + triplet(0);
}

export function formatOctal(perms: number): string {
  return (perms & 0o777).toString(8).padStart(3, '0');
}

export function getNodeSize(node: FSNode): number {
  if (node.type === 'file') return new TextEncoder().encode(node.content).length;
  if (node.type === 'symlink') return node.target.length;
  return 4096;
}

export function getRecursiveSize(node: FSNode): number {
  if (node.type !== 'dir') return Math.max(getNodeSize(node), 64);
  let total = 4096;
  for (const child of Object.values(node.children)) {
    total += getRecursiveSize(child);
  }
  return total;
}

export function formatHumanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}K`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}M`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)}G`;
}

export function applyChmod(currentPerm: number, modeSpec: string): number | null {
  // Numeric mode: e.g., 755, 0644, 600
  if (/^[0-7]{3,4}$/.test(modeSpec)) {
    return parseInt(modeSpec.slice(-3), 8);
  }

  // Symbolic mode: e.g., u+x, go-w, a=r, +x, u+rw,g+r,o-rwx
  let perm = currentPerm;
  const clauses = modeSpec.split(',');
  for (const clause of clauses) {
    const match = clause.match(/^([ugoa]*)([+\-=])([rwx]*)$/);
    if (!match) return null;
    const who = match[1] || 'a';
    const op = match[2];
    const perms = match[3];

    let bits = 0;
    if (perms.includes('r')) bits |= 4;
    if (perms.includes('w')) bits |= 2;
    if (perms.includes('x')) bits |= 1;

    const shifts: number[] = [];
    if (who.includes('u') || who.includes('a')) shifts.push(6);
    if (who.includes('g') || who.includes('a')) shifts.push(3);
    if (who.includes('o') || who.includes('a')) shifts.push(0);

    for (const shift of shifts) {
      const shiftedBits = bits << shift;
      const clearMask = 7 << shift;
      if (op === '+') {
        perm |= shiftedBits;
      } else if (op === '-') {
        perm &= ~shiftedBits;
      } else if (op === '=') {
        perm = (perm & ~clearMask) | shiftedBits;
      }
    }
  }
  return perm & 0o777;
}

export function matchGlob(pattern: string, text: string, caseInsensitive = false): boolean {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  const regex = new RegExp(`^${escaped}$`, caseInsensitive ? 'i' : undefined);
  return regex.test(text);
}

export function renderTree(
  node: FSNode,
  prefix = '',
  showHidden = false,
  counts = { dirs: 0, files: 0 },
): string[] {
  const lines: string[] = [];
  if (node.type !== 'dir') return lines;

  const entries = Object.values(node.children)
    .filter((child) => showHidden || !child.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name));

  entries.forEach((entry, idx) => {
    const isLast = idx === entries.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    const label =
      entry.type === 'symlink'
        ? `${entry.name} -> ${entry.target}`
        : entry.type === 'dir'
          ? `${entry.name}/`
          : entry.name;
    lines.push(`${prefix}${connector}${label}`);
    if (entry.type === 'dir') {
      counts.dirs += 1;
      const nextPrefix = prefix + (isLast ? '    ' : '│   ');
      lines.push(...renderTree(entry, nextPrefix, showHidden, counts));
    } else {
      counts.files += 1;
    }
  });
  return lines;
}

export function createBaseLinuxFS(): DirNode {
  const root = makeDir('/', {}, 0o755, 'root', 'root');

  // /home/yundo
  const yundoHome = makeDir('yundo', {
    '.bashrc': makeFile(
      '.bashrc',
      `# ~/.bashrc: executed by bash for non-login shells.\nexport EDITOR=nano\nexport LANG=ko_KR.UTF-8\nalias ll='ls -la'\nalias la='ls -a'\n`,
      0o644,
    ),
    '.profile': makeFile('.profile', '# ~/.profile: login shell environment\nPATH="$HOME/bin:$PATH"\n', 0o644),
    '.secret_note': makeFile(
      '.secret_note',
      '축하합니다! 숨김 파일(.으로 시작하는 파일)을 찾았습니다.\n리눅스에서는 설정 파일이 주로 점(.)으로 시작합니다.\n',
      0o644,
    ),
    'README.txt': makeFile(
      'README.txt',
      `==========================================\n  compazplay 쉘리아 대륙(Shellia) 실습실\n==========================================\n탐험가의 지도실에 오신 것을 환영합니다.\n이 가상 리눅스 환경에서는 쉘리아 대륙의 10개 거점을 따라 모든 리눅스 기초 명령어를 안전하게 실습할 수 있습니다.\n- 현재 홈 디렉토리: /home/yundo (~)\n- 실습 폴더: ~/workspace\n- 로그 샘플: /var/log/app.log\n`,
      0o644,
    ),
    workspace: makeDir('workspace', {
      'hello.txt': makeFile('hello.txt', 'Hello, Linux World!\n리눅스 기초 실습을 시작합니다.\n', 0o644),
      'fruits.txt': makeFile(
        'fruits.txt',
        'banana\napple\norange\napple\ngrape\nbanana\nkiwi\napple\n',
        0o644,
      ),
      'users.csv': makeFile(
        'users.csv',
        'id,name,role,team\n101,minji,backend,platform\n102,junho,devops,infra\n103,soyeon,frontend,web\n104,yundo,admin,infra\n105,haeun,data,ai\n',
        0o644,
      ),
      'v1.conf': makeFile('v1.conf', 'PORT=8080\nENV=development\nDEBUG=true\nMAX_CONN=100\n', 0o644),
      'v2.conf': makeFile('v2.conf', 'PORT=8080\nENV=production\nDEBUG=false\nMAX_CONN=500\n', 0o644),
      'notes.md': makeFile(
        'notes.md',
        '# Linux Study Notes\n1. Everything is a file in Linux.\n2. Use pipes to combine small tools.\n3. Always check permissions with ls -l.\n',
        0o644,
      ),
      'deploy.sh': makeFile(
        'deploy.sh',
        '#!/bin/bash\necho "[DEPLOY] Starting deployment..."\necho "[DEPLOY] User: $USER"\necho "[DEPLOY] Deployment complete!"\n',
        0o644,
      ),
      'secret.key': makeFile(
        'secret.key',
        '-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC\n-----END PRIVATE KEY-----\n',
        0o644,
      ),
      projects: makeDir('projects', {
        webapp: makeDir('webapp', {
          'index.html': makeFile('index.html', '<h1>Yundo WebApp</h1>\n', 0o644),
          'app.js': makeFile('app.js', 'console.log("Yundo App Running");\n', 0o644),
          'config.json': makeFile('config.json', '{"port": 3000, "mode": "prod"}\n', 0o644),
        }),
        docs: makeDir('docs', {
          'guide.txt': makeFile('guide.txt', 'Linux command line guide.\nRemember: grep searches text, find searches files.\n', 0o644),
          'todo.txt': makeFile('todo.txt', 'TODO: backup server logs\nDONE: configure nginx\nTODO: update firewall rules\n', 0o644),
        }),
      }),
    }),
    Documents: makeDir('Documents', {
      'linux_tips.txt': makeFile(
        'linux_tips.txt',
        'Tip 1: Tab 키로 파일명과 명령어를 자동 완성하세요.\nTip 2: 위/아래 화살표로 이전 명령어를 불러올 수 있습니다.\nTip 3: Ctrl+L 로 터미널 화면을 깨끗이 지울 수 있습니다.\n',
        0o644,
      ),
    }),
    Downloads: makeDir('Downloads', {}),
  }, 0o755, 'yundo', 'yundo');

  // /etc
  const etcDir = makeDir(
    'etc',
    {
      hostname: makeFile('hostname', 'shellia-lab\n', 0o644, 'root', 'root'),
      hosts: makeFile(
        'hosts',
        '127.0.0.1\tlocalhost\n127.0.1.1\tshellia-lab\n10.0.0.10\tdb.internal\n10.0.0.20\tapi.internal\n',
        0o644,
        'root',
        'root',
      ),
      'os-release': makeFile(
        'os-release',
        'PRETTY_NAME="Shellia Linux 24.04 LTS (compazplay)"\nNAME="Shellia Linux"\nVERSION_ID="24.04"\nID=ubuntu\nHOME_URL="https://linux.compazplay.com"\n',
        0o644,
        'root',
        'root',
      ),
      passwd: makeFile(
        'passwd',
        'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nyundo:x:1000:1000:Yundo Learner:/home/yundo:/bin/bash\ndevops:x:1001:1001:DevOps Bot:/home/devops:/bin/bash\n',
        0o644,
        'root',
        'root',
      ),
      group: makeFile(
        'group',
        'root:x:0:\nsudo:x:27:yundo\nwww-data:x:33:yundo\nyundo:x:1000:\ndevops:x:1001:yundo\n',
        0o644,
        'root',
        'root',
      ),
      nginx: makeDir(
        'nginx',
        {
          'nginx.conf': makeFile(
            'nginx.conf',
            'worker_processes auto;\nevents { worker_connections 1024; }\nhttp {\n  server {\n    listen 80;\n    server_name linux-lab.local;\n    root /var/www/html;\n  }\n}\n',
            0o644,
            'root',
            'root',
          ),
        },
        0o755,
        'root',
        'root',
      ),
    },
    0o755,
    'root',
    'root',
  );

  // /var/log
  const appLogContent = [
    '2026-12-05 09:00:01 INFO  [server] Booting Yundo API server v2.4',
    '2026-12-05 09:00:02 INFO  [db] Connected to PostgreSQL at 10.0.0.10:5432',
    '2026-12-05 09:01:15 INFO  [auth] User yundo logged in from 192.168.1.42',
    '2026-12-05 09:02:30 WARN  [cache] Redis latency spike detected: 145ms',
    '2026-12-05 09:03:11 ERROR [payment] Timeout while contacting gateway',
    '2026-12-05 09:04:00 INFO  [worker] Processed 128 queued jobs',
    '2026-12-05 09:05:44 error [auth] Invalid API token for client_09',
    '2026-12-05 09:06:12 INFO  [health] GET /healthz 200 OK (2ms)',
    '2026-12-05 09:07:59 ERROR [db] Deadlock detected on table orders',
    '2026-12-05 09:08:10 WARN  [disk] /var/log usage exceeded 75%',
    '2026-12-05 09:09:22 INFO  [server] Reloaded configuration successfully',
    '2026-12-05 09:10:05 ERROR [worker] Unhandled exception in job #4412',
    '2026-12-05 09:11:30 INFO  [health] GET /healthz 200 OK (1ms)',
    '2026-12-05 09:12:45 INFO  [backup] Daily snapshot completed',
  ].join('\n') + '\n';

  const nginxAccessLog = [
    '192.168.1.10 - - [05/Dec/2026:10:00:01] "GET / HTTP/1.1" 200 1024',
    '192.168.1.12 - - [05/Dec/2026:10:00:04] "GET /api/users HTTP/1.1" 200 512',
    '192.168.1.10 - - [05/Dec/2026:10:00:09] "POST /api/login HTTP/1.1" 401 128',
    '192.168.1.18 - - [05/Dec/2026:10:01:12] "GET /favicon.ico HTTP/1.1" 404 64',
    '192.168.1.10 - - [05/Dec/2026:10:01:15] "GET /dashboard HTTP/1.1" 200 4096',
    '192.168.1.12 - - [05/Dec/2026:10:02:00] "GET /api/status HTTP/1.1" 500 256',
  ].join('\n') + '\n';

  const varDir = makeDir(
    'var',
    {
      log: makeDir(
        'log',
        {
          'app.log': makeFile('app.log', appLogContent, 0o644, 'root', 'adm'),
          'syslog': makeFile(
            'syslog',
            'Dec 05 08:00:01 linux-lab systemd[1]: Started Daily apt download activities.\nDec 05 08:15:00 linux-lab sshd[412]: Accepted publickey for yundo from 192.168.1.42\nDec 05 08:30:12 linux-lab kernel: [1024.11] eth0: Link is Up - 1Gbps/Full\nDec 05 09:00:00 linux-lab cron[501]: (root) CMD (/opt/scripts/cleanup.sh)\n',
            0o644,
            'root',
            'adm',
          ),
          nginx: makeDir(
            'nginx',
            {
              'access.log': makeFile('access.log', nginxAccessLog, 0o644, 'www-data', 'adm'),
              'error.log': makeFile(
                'error.log',
                '2026/12/05 10:02:00 [error] 221#0: *45 upstream timed out (110: Connection timed out)\n',
                0o644,
                'www-data',
                'adm',
              ),
            },
            0o755,
            'www-data',
            'adm',
          ),
        },
        0o755,
        'root',
        'root',
      ),
      www: makeDir(
        'www',
        {
          html: makeDir(
            'html',
            {
              'index.html': makeFile('index.html', '<!doctype html><html><body><h1>Welcome to nginx!</h1></body></html>\n', 0o644, 'www-data', 'www-data'),
            },
            0o755,
            'www-data',
            'www-data',
          ),
        },
        0o755,
        'root',
        'root',
      ),
    },
    0o755,
    'root',
    'root',
  );

  // /usr/bin (represent key commands)
  const binCommands = [
    'bash', 'ls', 'cd', 'pwd', 'cat', 'grep', 'find', 'mkdir', 'rm', 'cp', 'mv',
    'chmod', 'chown', 'tar', 'gzip', 'curl', 'python3', 'nano', 'vi', 'ps', 'kill', 'ss',
  ];
  const usrBinChildren: Record<string, FSNode> = {};
  for (const cmd of binCommands) {
    usrBinChildren[cmd] = makeFile(cmd, `<ELF binary: /usr/bin/${cmd}>\n`, 0o755, 'root', 'root');
  }

  root.children = {
    bin: makeSymlink('bin', '/usr/bin', 'root', 'root'),
    etc: etcDir,
    home: makeDir('home', { yundo: yundoHome }, 0o755, 'root', 'root'),
    opt: makeDir(
      'opt',
      {
        scripts: makeDir(
          'scripts',
          {
            'cleanup.sh': makeFile('cleanup.sh', '#!/bin/bash\necho "Cleaning temporary files..."\n', 0o755, 'root', 'root'),
          },
          0o755,
          'root',
          'root',
        ),
      },
      0o755,
      'root',
      'root',
    ),
    root: makeDir('root', { '.bashrc': makeFile('.bashrc', '# root bashrc\n', 0o644, 'root', 'root') }, 0o700, 'root', 'root'),
    tmp: makeDir('tmp', { 'cache.tmp': makeFile('cache.tmp', 'temporary session cache\n', 0o644, 'yundo', 'yundo') }, 0o777, 'root', 'root'),
    usr: makeDir('usr', { bin: makeDir('bin', usrBinChildren, 0o755, 'root', 'root') }, 0o755, 'root', 'root'),
    var: varDir,
  };

  return root;
}
