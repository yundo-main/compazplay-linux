import { Chapter, ShellState } from '../engine/types';
import { getNode, getNodeRaw } from '../engine/vfs';

function hasRan(state: ShellState, regex: RegExp, requireSuccess = true): boolean {
  return state.commandLog.some(
    (entry) => regex.test(entry.command) && (!requireSuccess || entry.exitCode === 0),
  );
}

export const CURRICULUM: Chapter[] = [
  // =========================================================================
  // CHAPTER 1
  // =========================================================================
  {
    id: 'ch1',
    number: 1,
    region: '항구 관측소',
    title: '리눅스 입문 & 터미널 기초',
    subtitle: '셸 프롬프트 이해, 시스템 정보 확인, 도움말과 기록 활용',
    category: '입문',
    missions: [
      {
        id: 'm1-1',
        chapterId: 'ch1',
        title: '현재 사용자와 시스템 정보 확인하기',
        difficulty: '입문',
        summary: '터미널에서 내가 누구인지, 어떤 리눅스 커널과 호스트에서 작업 중인지 확인합니다.',
        concept: {
          explanation:
            '리눅스 서버에 접속하면 가장 먼저 현재 로그인한 계정(whoami), 서버 이름(hostname), 그리고 운영체제/커널 정보(uname)를 파악하는 습관이 중요합니다.',
          syntax: 'whoami\nhostname\nuname -a',
          options: [
            { flag: 'uname -a', desc: '커널 이름, 호스트명, 버전, 아키텍처 등 전체 정보 출력' },
            { flag: 'uname -r', desc: '리눅스 커널 릴리스 버전만 출력' },
          ],
          tip: '프롬프트의 yundo@linux-lab:~ 에서 앞부분은 사용자명, @ 뒤는 호스트명, : 뒤는 현재 경로입니다.',
        },
        objective: 'whoami, hostname, uname -a 명령어를 각각 실행해 시스템 기본 정보를 확인하세요.',
        checks: [
          { id: 'c1', label: 'whoami 로 현재 사용자 확인', check: (s) => hasRan(s, /^whoami\b/) },
          { id: 'c2', label: 'hostname 으로 호스트 이름 확인', check: (s) => hasRan(s, /^hostname\b/) },
          { id: 'c3', label: 'uname -a 로 커널 전체 정보 확인', check: (s) => hasRan(s, /^uname\s+.*-a/) },
        ],
        hints: [
          '각 명령어를 한 줄씩 입력하고 Enter를 누르면 됩니다.',
          '순서대로 whoami → hostname → uname -a 를 입력해 보세요.',
        ],
        quickCommands: ['whoami', 'hostname', 'uname -a'],
      },
      {
        id: 'm1-2',
        chapterId: 'ch1',
        title: '출력, 매뉴얼 조회, 명령어 기록 확인',
        difficulty: '입문',
        summary: 'echo로 문자열을 출력하고, 모르는 명령어는 man으로 찾아보며, history로 기록을 확인합니다.',
        concept: {
          explanation:
            '모든 리눅스 명령어 옵션을 외울 필요는 없습니다. man(매뉴얼)이나 --help로 즉시 사용법을 확인하고, history로 과거 실행 기록을 되돌아볼 수 있습니다.',
          syntax: 'echo "Hello Linux"\nman ls\nhistory',
          options: [
            { flag: 'echo [문자열]', desc: '텍스트나 환경변수($USER 등)를 터미널에 출력' },
            { flag: 'man [명령어]', desc: '해당 명령어의 공식 매뉴얼 표시' },
            { flag: 'history', desc: '지금까지 입력한 명령어 목록 확인' },
          ],
          tip: '키보드 위(↑)/아래(↓) 화살표로 이전 명령어를 빠르게 불러올 수 있으며, Ctrl+L 로 화면을 정리할 수 있습니다.',
        },
        objective: 'echo로 인사말을 출력하고, man ls로 매뉴얼을 확인한 뒤 history로 기록을 조회하세요.',
        checks: [
          { id: 'c1', label: 'echo 명령어로 텍스트 출력', check: (s) => hasRan(s, /^echo\s+.+/) },
          { id: 'c2', label: 'man ls 로 ls 매뉴얼 조회', check: (s) => hasRan(s, /^man\s+ls\b/) },
          { id: 'c3', label: 'history 로 명령어 기록 확인', check: (s) => hasRan(s, /^history\b/) },
        ],
        hints: [
          'echo 뒤에 원하는 문장을 적어보세요. 예: echo "Hello Linux"',
          'man ls 와 history 를 차례대로 실행해 보세요.',
        ],
        quickCommands: ['echo "Hello Linux"', 'man ls', 'history'],
      },
      {
        id: 'm1-3',
        chapterId: 'ch1',
        title: '리눅스 배포판 버전 파일 확인하기',
        difficulty: '입문',
        summary: '리눅스의 핵심 철학 "모든 것은 파일이다"를 체험하며 /etc/os-release를 읽어봅니다.',
        concept: {
          explanation:
            '리눅스에서는 시스템 설정, 하드웨어 정보, 배포판 정보까지 대부분 텍스트 파일로 저장됩니다. /etc/os-release 파일에는 현재 설치된 리눅스 배포판의 이름과 버전이 기록되어 있습니다.',
          syntax: 'cat /etc/os-release',
          options: [{ flag: 'cat [파일]', desc: '파일 내용을 터미널 화면에 그대로 출력' }],
        },
        objective: 'cat 명령어를 사용해 /etc/os-release 파일의 내용을 확인하세요.',
        checks: [
          {
            id: 'c1',
            label: '/etc/os-release 내용 조회 완료',
            check: (s) => hasRan(s, /\bcat\b.*\/etc\/os-release/),
          },
        ],
        hints: ['파일 내용을 출력하는 명령어는 cat 입니다.', '정확히 cat /etc/os-release 를 입력해 보세요.'],
        quickCommands: ['cat /etc/os-release', 'date'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 2
  // =========================================================================
  {
    id: 'ch2',
    number: 2,
    region: '루트 분기점',
    title: '파일시스템 구조 & 디렉토리 탐색',
    subtitle: '절대/상대경로, 숨김 파일, 리눅스 표준 디렉토리 계층 이해',
    category: '탐색',
    missions: [
      {
        id: 'm2-1',
        chapterId: 'ch2',
        title: '현재 위치 확인과 디렉토리 이동 (pwd, cd)',
        difficulty: '입문',
        summary: 'pwd로 현재 경로를 확인하고 cd로 workspace 디렉토리로 이동합니다.',
        concept: {
          explanation:
            '터미널에는 GUI 탐색기가 없으므로 항상 "내가 지금 어디에 있는지(pwd)"를 확인하고, cd(Change Directory)로 이동합니다.',
          syntax: 'pwd\ncd workspace',
          options: [
            { flag: 'pwd', desc: 'Print Working Directory — 현재 절대 경로 출력' },
            { flag: 'cd [경로]', desc: '지정한 디렉토리로 이동' },
          ],
          tip: '경로를 입력할 때 앞 몇 글자만 치고 Tab 키를 누르면 자동 완성됩니다!',
        },
        objective: 'pwd로 현재 위치를 확인한 뒤, /home/yundo/workspace 디렉토리로 이동하세요.',
        checks: [
          { id: 'c1', label: 'pwd 명령어 실행', check: (s) => hasRan(s, /^pwd\b/) },
          { id: 'c2', label: '현재 위치가 /home/yundo/workspace 인 상태', check: (s) => s.cwd === '/home/yundo/workspace' },
        ],
        hints: [
          '홈 디렉토리(/home/yundo) 안에 workspace 폴더가 있습니다.',
          'pwd 실행 후 cd workspace 를 입력해 보세요.',
        ],
        quickCommands: ['pwd', 'ls', 'cd workspace'],
      },
      {
        id: 'm2-2',
        chapterId: 'ch2',
        title: '숨김 파일과 상세 정보 조회 (ls -la)',
        difficulty: '입문',
        summary: '점(.)으로 시작하는 숨김 파일과 권한·크기·소유자 상세 정보를 함께 확인합니다.',
        concept: {
          explanation:
            '리눅스에서는 파일명이 점(.)으로 시작하면 일반 ls 에서 보이지 않는 숨김 파일이 됩니다. -a(all)와 -l(long) 옵션을 조합한 ls -la 는 실무에서 가장 많이 쓰이는 명령어입니다.',
          syntax: 'ls -la\nls -lh',
          options: [
            { flag: '-l', desc: '권한, 링크 수, 소유자, 그룹, 크기, 수정시간 상세 출력' },
            { flag: '-a', desc: '숨김 파일(.bashrc, .secret_note 등) 모두 표시' },
            { flag: '-h', desc: '파일 크기를 KB, MB 등 읽기 쉬운 단위로 표시' },
          ],
        },
        objective: '홈 디렉토리에서 숨김 파일을 포함한 상세 목록을 확인하고 .secret_note 내용을 읽어보세요.',
        checks: [
          {
            id: 'c1',
            label: 'ls -la (또는 -al) 로 숨김 파일과 상세 정보 조회',
            check: (s) => hasRan(s, /^ls\s+.*(-la|-al|-a\s+-l|-l\s+-a)/) || hasRan(s, /^ll\b/),
          },
          {
            id: 'c2',
            label: '숨김 파일 .secret_note 내용 읽기',
            check: (s) => hasRan(s, /\bcat\b.*\.secret_note/),
          },
        ],
        hints: [
          '옵션은 하나로 합쳐서 ls -la 처럼 쓸 수 있습니다.',
          'ls -la 를 입력한 뒤 cat .secret_note 를 실행해 보세요.',
        ],
        quickCommands: ['ls -la', 'cat .secret_note'],
      },
      {
        id: 'm2-3',
        chapterId: 'ch2',
        title: '절대경로 vs 상대경로 (., .., ~, -)',
        difficulty: '기초',
        summary: '루트(/)부터 시작하는 절대경로와 특수 기호(.., ~, -)를 이용한 빠른 이동을 익힙니다.',
        concept: {
          explanation:
            '절대경로는 항상 최상위 루트 / 로 시작합니다(예: /var/log). 상대경로는 현재 위치 기준으로 이동하며 .. 는 상위 디렉토리, ~ 는 홈 디렉토리, cd - 는 직전 디렉토리를 의미합니다.',
          syntax: 'cd /var/log\ncd ..\ncd ~',
          options: [
            { flag: '.', desc: '현재 디렉토리' },
            { flag: '..', desc: '바로 위 상위 디렉토리' },
            { flag: '~', desc: '현재 사용자의 홈 디렉토리 (/home/yundo)' },
            { flag: 'cd -', desc: '방금 전 머물렀던 디렉토리로 되돌아가기' },
          ],
        },
        objective: '절대경로로 /var/log/nginx 에 이동한 뒤, 상위 디렉토리(..)로 한 단계 올라와 /var/log 에 위치하세요.',
        checks: [
          {
            id: 'c1',
            label: '/var/log/nginx 디렉토리 방문',
            check: (s) => s.commandLog.some((e) => e.cwd === '/var/log/nginx'),
          },
          {
            id: 'c2',
            label: 'cd .. 를 사용해 상위 디렉토리로 이동',
            check: (s) => hasRan(s, /^cd\s+\.\./),
          },
          {
            id: 'c3',
            label: '최종 위치가 /var/log 인 상태',
            check: (s) => s.cwd === '/var/log',
          },
        ],
        hints: [
          '먼저 cd /var/log/nginx 를 입력해 절대경로로 이동하세요.',
          '그다음 cd .. 를 입력하면 /var/log 로 한 단계 올라옵니다.',
        ],
        quickCommands: ['cd /var/log/nginx', 'pwd', 'cd ..'],
      },
      {
        id: 'm2-4',
        chapterId: 'ch2',
        title: '디렉토리 계층 트리 구조 파악하기 (tree)',
        difficulty: '기초',
        summary: '리눅스 최상위 구조(/)와 프로젝트 폴더 구조를 tree 명령어로 한눈에 확인합니다.',
        concept: {
          explanation:
            '리눅스 표준 파일시스템(FHS)에서는 /etc(설정), /var(로그/가변데이터), /home(사용자), /tmp(임시파일), /usr(프로그램) 등으로 역할이 명확히 나뉩니다. tree는 폴더 구조를 시각적으로 보여줍니다.',
          syntax: 'ls /\ntree ~/workspace/projects',
          options: [{ flag: 'tree -a', desc: '숨김 파일까지 포함해 트리 출력' }],
        },
        objective: '루트(/) 디렉토리 목록을 확인하고, ~/workspace/projects 의 트리 구조를 tree로 출력하세요.',
        checks: [
          { id: 'c1', label: 'ls / 로 루트 디렉토리 구성 확인', check: (s) => hasRan(s, /^ls\s+.*\/(\s|$)/) },
          { id: 'c2', label: 'tree 로 프로젝트 폴더 구조 확인', check: (s) => hasRan(s, /^tree\b/) },
        ],
        hints: [
          'ls / 를 실행하면 etc, home, var, usr, tmp 같은 핵심 디렉토리가 보입니다.',
          'tree ~/workspace/projects 를 입력해 보세요.',
        ],
        quickCommands: ['ls /', 'tree ~/workspace/projects'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 3
  // =========================================================================
  {
    id: 'ch3',
    number: 3,
    region: '기록 공방',
    title: '파일 & 디렉토리 조작 마스터',
    subtitle: '생성(mkdir/touch), 복사(cp), 이동(mv), 삭제(rm), 심볼릭 링크(ln)',
    category: '파일관리',
    missions: [
      {
        id: 'm3-1',
        chapterId: 'ch3',
        title: '중첩 디렉토리와 빈 파일 생성 (mkdir -p, touch)',
        difficulty: '입문',
        summary: 'mkdir -p로 여러 단계 폴더를 한 번에 만들고, touch로 빈 파일들을 생성합니다.',
        concept: {
          explanation:
            '일반 mkdir은 상위 폴더가 없으면 에러가 나지만, -p(parents) 옵션을 주면 중간 경로까지 한 번에 만들어 줍니다. touch는 빈 파일을 빠르게 여러 개 만들 때 유용합니다.',
          syntax: 'mkdir -p lab/src/utils\ntouch lab/README.md lab/src/index.js',
          options: [
            { flag: 'mkdir -p', desc: '존재하지 않는 상위 디렉토리까지 모두 생성' },
            { flag: 'touch 파일1 파일2', desc: '여러 개의 빈 파일을 동시에 생성' },
          ],
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: '~/workspace 안에 app/src/components 중첩 디렉토리를 만들고, app/README.md 파일을 생성하세요.',
        checks: [
          {
            id: 'c1',
            label: '~/workspace/app/src/components 디렉토리 존재',
            check: (s) => getNode(s.fs, '/home/yundo/workspace/app/src/components')?.type === 'dir',
          },
          {
            id: 'c2',
            label: '~/workspace/app/README.md 파일 존재',
            check: (s) => getNode(s.fs, '/home/yundo/workspace/app/README.md')?.type === 'file',
          },
        ],
        hints: [
          '현재 위치가 ~/workspace 입니다. mkdir -p 를 사용해 보세요.',
          'mkdir -p app/src/components && touch app/README.md 를 실행해 보세요.',
        ],
        quickCommands: ['mkdir -p app/src/components', 'touch app/README.md', 'tree app'],
      },
      {
        id: 'm3-2',
        chapterId: 'ch3',
        title: '파일 및 디렉토리 복사 (cp, cp -r)',
        difficulty: '입문',
        summary: '단일 파일 복사와 디렉토리 전체를 재귀 복사(-r)하는 차이를 익힙니다.',
        concept: {
          explanation:
            'cp는 기본적으로 파일만 복사합니다. 디렉토리를 복사할 때는 반드시 -r(recursive) 옵션을 붙여야 내부 파일까지 모두 복사됩니다.',
          syntax: 'cp 원본파일 사본파일\ncp -r 원본폴더 사본폴더',
          options: [{ flag: '-r / -R', desc: '디렉토리와 하위 파일 모두 재귀적으로 복사' }],
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: 'hello.txt를 hello_backup.txt로 복사하고, projects 폴더 전체를 projects_backup으로 복사하세요.',
        checks: [
          {
            id: 'c1',
            label: 'hello_backup.txt 파일 복사 완료',
            check: (s) => getNode(s.fs, '/home/yundo/workspace/hello_backup.txt')?.type === 'file',
          },
          {
            id: 'c2',
            label: 'projects_backup 디렉토리 및 내부 파일 복사 완료',
            check: (s) => getNode(s.fs, '/home/yundo/workspace/projects_backup/webapp/app.js')?.type === 'file',
          },
        ],
        hints: [
          '파일은 cp hello.txt hello_backup.txt 로 복사합니다.',
          '디렉토리는 -r 옵션을 붙여 cp -r projects projects_backup 으로 복사하세요.',
        ],
        quickCommands: ['cp hello.txt hello_backup.txt', 'cp -r projects projects_backup', 'ls -la'],
      },
      {
        id: 'm3-3',
        chapterId: 'ch3',
        title: '파일 이동과 이름 변경 (mv)',
        difficulty: '입문',
        summary: '리눅스에서는 이동과 이름 변경 모두 mv 명령어 하나로 처리합니다.',
        concept: {
          explanation:
            'mv(move)는 대상이 기존 디렉토리이면 그 안으로 파일을 이동하고, 존재하지 않는 이름이면 파일 이름을 변경합니다.',
          syntax: 'mv 기존이름 새이름\nmv 파일 대상폴더/',
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: 'archive 디렉토리를 만든 뒤, notes.md의 이름을 study_notes.md로 바꾸어 archive/ 안으로 이동하세요.',
        checks: [
          {
            id: 'c1',
            label: '~/workspace/archive 디렉토리 생성',
            check: (s) => getNode(s.fs, '/home/yundo/workspace/archive')?.type === 'dir',
          },
          {
            id: 'c2',
            label: 'archive/study_notes.md 파일이 존재하고 원본 notes.md는 이동됨',
            check: (s) =>
              getNode(s.fs, '/home/yundo/workspace/archive/study_notes.md')?.type === 'file' &&
              getNode(s.fs, '/home/yundo/workspace/notes.md') === null,
          },
        ],
        hints: [
          '먼저 mkdir archive 로 폴더를 만드세요.',
          'mv notes.md archive/study_notes.md 한 줄로 이동과 이름 변경을 동시에 할 수 있습니다!',
        ],
        quickCommands: ['mkdir archive', 'mv notes.md archive/study_notes.md', 'ls archive'],
      },
      {
        id: 'm3-4',
        chapterId: 'ch3',
        title: '파일과 디렉토리 삭제하기 (rm, rm -r)',
        difficulty: '기초',
        summary: '불필요한 임시 파일과 폴더를 안전하게 삭제합니다. 리눅스 터미널 삭제는 휴지통이 없으므로 주의해야 합니다.',
        concept: {
          explanation:
            'rm으로 삭제한 파일은 복구하기 어렵습니다. 빈 디렉토리는 rmdir, 파일이 들어있는 디렉토리는 rm -r 로 삭제합니다. 와일드카드(*)를 쓰기 전에는 항상 ls로 대상을 먼저 확인하는 것이 안전합니다.',
          syntax: 'rm 파일명\nrm -r 디렉토리명\nrm -rf 강제삭제대상',
          options: [
            { flag: '-r', desc: '디렉토리와 내부 파일까지 재귀 삭제' },
            { flag: '-f', desc: '확인 없이(존재하지 않아도 에러 없이) 강제 삭제' },
          ],
          tip: '실무에서 rm -rf / 같은 치명적인 실수를 막기 위해 항상 경로를 두 번 확인하세요!',
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
          const ws = getNode(s.fs, '/home/yundo/workspace');
          if (ws && ws.type === 'dir') {
            ws.children['old_temp.log'] = {
              name: 'old_temp.log',
              type: 'file',
              content: 'temporary log to remove\n',
              permissions: 0o644,
              owner: 'yundo',
              group: 'yundo',
              mtime: 'Dec 05 14:20',
            };
            ws.children['trash_dir'] = {
              name: 'trash_dir',
              type: 'dir',
              permissions: 0o755,
              owner: 'yundo',
              group: 'yundo',
              mtime: 'Dec 05 14:20',
              children: {
                'junk.txt': {
                  name: 'junk.txt',
                  type: 'file',
                  content: 'junk\n',
                  permissions: 0o644,
                  owner: 'yundo',
                  group: 'yundo',
                  mtime: 'Dec 05 14:20',
                },
              },
            };
          }
        },
        objective: '~/workspace 안에 있는 old_temp.log 파일과 trash_dir 디렉토리를 모두 삭제하세요.',
        checks: [
          {
            id: 'c1',
            label: 'old_temp.log 파일 삭제 완료',
            check: (s) => getNode(s.fs, '/home/yundo/workspace/old_temp.log') === null,
          },
          {
            id: 'c2',
            label: 'trash_dir 디렉토리 삭제 완료',
            check: (s) => getNode(s.fs, '/home/yundo/workspace/trash_dir') === null,
          },
        ],
        hints: [
          'old_temp.log 는 일반 파일이므로 rm old_temp.log 로 삭제합니다.',
          'trash_dir 는 안에 파일이 들어있으므로 rm -r trash_dir 로 삭제하세요.',
        ],
        quickCommands: ['ls', 'rm old_temp.log', 'rm -r trash_dir'],
      },
      {
        id: 'm3-5',
        chapterId: 'ch3',
        title: '심볼릭 링크(바로가기) 생성하기 (ln -s)',
        difficulty: '기초',
        summary: '실제 파일을 복사하지 않고 원본 경로를 가리키는 심볼릭 링크를 만듭니다.',
        concept: {
          explanation:
            '심볼릭 링크(소프트 링크)는 윈도우의 바로가기와 비슷합니다. 웹서버 설정(nginx sites-enabled)이나 최신 배포 버전(current -> releases/v2)을 가리킬 때 매우 자주 사용합니다.',
          syntax: 'ln -s 원본경로 링크이름',
          options: [{ flag: '-s', desc: '심볼릭 링크(Symbolic Link) 생성' }],
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: '/var/log/app.log 를 가리키는 심볼릭 링크 current.log 를 ~/workspace 안에 생성하고 ls -l 로 확인하세요.',
        checks: [
          {
            id: 'c1',
            label: 'current.log 심볼릭 링크가 /var/log/app.log 를 가리킴',
            check: (s) => {
              const n = getNodeRaw(s.fs, '/home/yundo/workspace/current.log');
              return n?.type === 'symlink' && n.target === '/var/log/app.log';
            },
          },
          {
            id: 'c2',
            label: 'ls -l 로 링크 화살표(->) 확인',
            check: (s) => hasRan(s, /^ls\s+.*-.*l/),
          },
        ],
        hints: [
          '인자 순서는 "ln -s [원본] [만들 링크 이름]" 입니다.',
          'ln -s /var/log/app.log current.log 실행 후 ls -l current.log 를 확인해 보세요.',
        ],
        quickCommands: ['ln -s /var/log/app.log current.log', 'ls -l current.log'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 4
  // =========================================================================
  {
    id: 'ch4',
    number: 4,
    region: '문서 서고',
    title: '파일 조회 & 텍스트 처리 기초',
    subtitle: 'head/tail 로그 확인, wc 집계, sort/uniq 정렬·중복 제거, cut/diff',
    category: '텍스트',
    missions: [
      {
        id: 'm4-1',
        chapterId: 'ch4',
        title: '로그 파일 앞·뒤 일부만 읽기 (head, tail)',
        difficulty: '입문',
        summary: '수만 줄짜리 로그 파일은 cat 대신 head와 tail로 앞부분과 최신 뒷부분만 확인합니다.',
        concept: {
          explanation:
            '운영 서버의 로그는 매우 큽니다. head -n N 은 처음 N줄, tail -n N 은 마지막(최신) N줄만 안전하게 출력해 줍니다.',
          syntax: 'head -n 5 /var/log/app.log\ntail -n 3 /var/log/app.log',
          options: [{ flag: '-n 숫자', desc: '출력할 줄 수를 지정 (기본값 10줄)' }],
        },
        objective: '/var/log/app.log 의 처음 5줄을 head로, 마지막 3줄을 tail로 확인하세요.',
        checks: [
          { id: 'c1', label: 'head -n 5 로 /var/log/app.log 앞 5줄 조회', check: (s) => hasRan(s, /^head\s+.*(5|-n\s*5).*app\.log/) },
          { id: 'c2', label: 'tail -n 3 으로 /var/log/app.log 뒤 3줄 조회', check: (s) => hasRan(s, /^tail\s+.*(3|-n\s*3).*app\.log/) },
        ],
        hints: [
          'head -n 5 [파일경로] 형식으로 입력합니다.',
          'head -n 5 /var/log/app.log 와 tail -n 3 /var/log/app.log 를 각각 실행하세요.',
        ],
        quickCommands: ['head -n 5 /var/log/app.log', 'tail -n 3 /var/log/app.log'],
      },
      {
        id: 'm4-2',
        chapterId: 'ch4',
        title: '줄 수 세기와 줄 번호 출력 (wc, cat -n)',
        difficulty: '입문',
        summary: '파일이 총 몇 줄인지 세고, 각 줄에 번호를 붙여 가독성 있게 조회합니다.',
        concept: {
          explanation:
            'wc(word count)는 줄 수(-l), 단어 수(-w), 바이트 수(-c)를 계산합니다. cat -n 또는 nl 은 줄 번호를 함께 표시합니다.',
          syntax: 'wc -l /var/log/app.log\ncat -n ~/workspace/users.csv',
          options: [
            { flag: 'wc -l', desc: '줄(Line) 수만 출력' },
            { flag: 'cat -n', desc: '각 줄 앞에 번호 표시' },
          ],
        },
        objective: '/var/log/app.log 의 총 줄 수를 wc -l 로 세고, ~/workspace/users.csv 를 줄 번호와 함께 출력하세요.',
        checks: [
          { id: 'c1', label: 'wc -l 로 /var/log/app.log 줄 수 계산', check: (s) => hasRan(s, /^wc\s+.*-l.*app\.log/) },
          { id: 'c2', label: 'users.csv 줄 번호 포함 출력 (cat -n 또는 nl)', check: (s) => hasRan(s, /^(cat\s+.*-n|nl\b).*users\.csv/) },
        ],
        hints: [
          '줄 수만 세려면 wc -l 옵션을 사용합니다.',
          'wc -l /var/log/app.log 와 cat -n ~/workspace/users.csv 를 실행해 보세요.',
        ],
        quickCommands: ['wc -l /var/log/app.log', 'cat -n ~/workspace/users.csv'],
      },
      {
        id: 'm4-3',
        chapterId: 'ch4',
        title: '텍스트 정렬과 중복 제거 (sort, uniq)',
        difficulty: '기초',
        summary: 'fruits.txt의 항목들을 알파벳순으로 정렬하고 중복을 제거하거나 빈도를 셉니다.',
        concept: {
          explanation:
            'uniq는 "인접한" 중복 줄만 합치기 때문에 항상 sort로 먼저 정렬한 뒤 파이프(|)로 uniq에 넘겨야 정확하게 동작합니다. uniq -c 를 쓰면 각 항목이 몇 번 나왔는지 카운트할 수 있습니다.',
          syntax: 'sort fruits.txt\nsort fruits.txt | uniq -c',
          options: [
            { flag: 'sort -r', desc: '내림차순(역순) 정렬' },
            { flag: 'uniq -c', desc: '중복 횟수(count)를 앞에 표시' },
          ],
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: 'fruits.txt를 정렬한 뒤 파이프로 uniq -c 에 넘겨 과일별 등장 횟수를 확인하세요.',
        checks: [
          {
            id: 'c1',
            label: 'sort 와 uniq -c 조합 실행 완료',
            check: (s) => hasRan(s, /\bsort\b.*fruits\.txt.*\|\s*uniq\s+.*-c/),
          },
        ],
        hints: [
          '먼저 sort fruits.txt 결과를 보고, 파이프(|) 뒤에 uniq -c 를 붙여보세요.',
          'sort fruits.txt | uniq -c 를 실행하면 각 과일의 개수가 깔끔하게 나옵니다.',
        ],
        quickCommands: ['cat fruits.txt', 'sort fruits.txt | uniq -c'],
      },
      {
        id: 'm4-4',
        chapterId: 'ch4',
        title: '필드 추출과 파일 비교 (cut, diff)',
        difficulty: '기초',
        summary: 'CSV에서 원하는 열만 추출(cut)하고, 두 설정 파일의 차이점(diff)을 비교합니다.',
        concept: {
          explanation:
            'cut은 쉼표(,)나 콜론(:) 같은 구분자(-d)로 텍스트를 나누어 특정 열(-f)만 뽑아냅니다. diff는 두 파일의 다른 줄만 정확히 찾아냅니다.',
          syntax: 'cut -d "," -f 2,3 users.csv\ndiff v1.conf v2.conf',
          options: [
            { flag: '-d 구분자', desc: '열을 나누는 기준 문자 지정 (예: -d ",")' },
            { flag: '-f 번호', desc: '추출할 열 번호 지정 (예: -f 2 또는 -f 1,3)' },
          ],
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: 'users.csv에서 쉼표(,) 기준으로 2번째 열(name)을 추출하고, v1.conf와 v2.conf의 차이를 diff로 비교하세요.',
        checks: [
          { id: 'c1', label: 'cut 으로 users.csv 의 2번 필드 추출', check: (s) => hasRan(s, /^cut\b.*-d.*-f.*2.*users\.csv/) },
          { id: 'c2', label: 'diff 로 v1.conf 와 v2.conf 비교', check: (s) => hasRan(s, /^diff\b.*v1\.conf.*v2\.conf/, false) },
        ],
        hints: [
          'diff는 두 파일이 다르면 종료코드 1을 반환하는 것이 정상입니다.',
          'cut -d "," -f 2 users.csv 와 diff v1.conf v2.conf 를 실행해 보세요.',
        ],
        quickCommands: ['cut -d "," -f 2 users.csv', 'diff v1.conf v2.conf'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 5
  // =========================================================================
  {
    id: 'ch5',
    number: 5,
    region: '탐색 등대',
    title: '검색의 기술 — grep & find',
    subtitle: '텍스트 패턴 검색(grep)과 파일 시스템 탐색(find) 완벽 구분',
    category: '검색',
    missions: [
      {
        id: 'm5-1',
        chapterId: 'ch5',
        title: '로그에서 에러 검색하기 (grep -in)',
        difficulty: '입문',
        summary: '대소문자 구분 없이 ERROR / error 로그를 모두 찾아내고 몇 번째 줄인지 함께 표시합니다.',
        concept: {
          explanation:
            'grep은 파일 "내용(텍스트)" 안에서 패턴이 포함된 줄을 찾습니다. 실제 로그에는 ERROR, error, Error 등이 섞여 있으므로 -i(대소문자 무시)와 -n(줄 번호)을 자주 함께 씁니다.',
          syntax: 'grep -in "error" /var/log/app.log',
          options: [
            { flag: '-i', desc: '대소문자 구분 무시 (ignore case)' },
            { flag: '-n', desc: '일치한 줄의 번호 함께 출력' },
            { flag: '-c', desc: '일치하는 줄의 개수만 출력' },
          ],
        },
        objective: '/var/log/app.log 에서 대소문자를 무시하고(-i) 줄 번호와 함께(-n) "error" 를 검색하세요.',
        checks: [
          {
            id: 'c1',
            label: 'grep -in (또는 -ni) 로 /var/log/app.log 검색 완료',
            check: (s) => hasRan(s, /^grep\s+.*(-in|-ni|-i\s+-n|-n\s+-i).*error.*app\.log/i),
          },
        ],
        hints: [
          '옵션 -i 와 -n 은 합쳐서 -in 으로 쓸 수 있습니다.',
          'grep -in "error" /var/log/app.log 를 실행해 보세요.',
        ],
        quickCommands: ['grep -in "error" /var/log/app.log', 'grep -ic "error" /var/log/app.log'],
      },
      {
        id: 'm5-2',
        chapterId: 'ch5',
        title: '디렉토리 재귀 검색(-r)과 제외 필터(-v)',
        difficulty: '기초',
        summary: '하위 모든 파일에서 키워드를 찾고(-r), 특정 단어가 없는 줄만 걸러냅니다(-v).',
        concept: {
          explanation:
            '프로젝트 전체 코드에서 특정 단어가 어느 파일에 들어있는지 찾을 때 grep -r 을 사용합니다. 반대로 불필요한 INFO 로그를 제외하고 보고 싶을 때는 grep -v 를 사용합니다.',
          syntax: 'grep -r "TODO" ~/workspace/projects\ngrep -v "INFO" /var/log/app.log',
          options: [
            { flag: '-r', desc: '하위 디렉토리의 모든 파일을 재귀적으로 검색' },
            { flag: '-v', desc: '패턴이 포함되지 않은 줄만 반전 출력' },
          ],
        },
        objective: '~/workspace/projects 전체에서 "TODO" 를 재귀 검색하고, /var/log/app.log 에서 "INFO" 를 제외한 줄만 출력하세요.',
        checks: [
          { id: 'c1', label: 'grep -r 로 projects 내 "TODO" 검색', check: (s) => hasRan(s, /^grep\s+.*-.*r.*TODO/i) },
          { id: 'c2', label: 'grep -v 로 "INFO" 제외 로그 출력', check: (s) => hasRan(s, /^grep\s+.*-.*v.*INFO.*app\.log/) },
        ],
        hints: [
          '첫 번째 명령어: grep -r "TODO" ~/workspace/projects',
          '두 번째 명령어: grep -v "INFO" /var/log/app.log',
        ],
        quickCommands: ['grep -r "TODO" ~/workspace/projects', 'grep -v "INFO" /var/log/app.log'],
      },
      {
        id: 'm5-3',
        chapterId: 'ch5',
        title: '이름과 타입으로 파일 찾기 (find)',
        difficulty: '기초',
        summary: 'grep이 파일 "내용"을 찾는다면, find는 파일의 "이름·타입·위치"를 찾습니다.',
        concept: {
          explanation:
            'find [시작경로] [조건] 형식으로 사용합니다. -name "*.txt" 처럼 와일드카드를 쓸 때는 셸 확장을 막기 위해 반드시 따옴표로 감싸야 합니다.',
          syntax: 'find ~/workspace -name "*.txt"\nfind ~/workspace -type d',
          options: [
            { flag: '-name "패턴"', desc: '파일명 패턴 일치 검색 (대소문자 구분)' },
            { flag: '-type f / d', desc: 'f는 일반 파일만, d는 디렉토리만 검색' },
          ],
        },
        objective: '~/workspace 아래에서 .txt 확장자 파일들을 모두 찾고, 디렉토리(-type d)만 따로 검색해 보세요.',
        checks: [
          { id: 'c1', label: 'find 로 *.txt 파일 검색', check: (s) => hasRan(s, /^find\b.*-i?name\s+['"]?\*\.txt['"]?/) },
          { id: 'c2', label: 'find -type d 로 디렉토리만 검색', check: (s) => hasRan(s, /^find\b.*-type\s+d/) },
        ],
        hints: [
          'find ~/workspace -name "*.txt" 를 먼저 실행해 보세요.',
          '이어서 find ~/workspace -type d 를 실행하면 폴더만 골라냅니다.',
        ],
        quickCommands: ['find ~/workspace -name "*.txt"', 'find ~/workspace -type d'],
      },
      {
        id: 'm5-4',
        chapterId: 'ch5',
        title: '명령어 위치(which)와 파일 유형(file) 판별',
        difficulty: '입문',
        summary: '실행 파일이 PATH 중 어디에 있는지 찾고, 확장자에 속지 않고 실제 파일 유형을 확인합니다.',
        concept: {
          explanation:
            'which는 내가 입력한 명령어가 실제로 어느 경로(/usr/bin/...)에 있는지 알려줍니다. file은 리눅스에서 확장자 없이도 파일 헤더를 분석해 텍스트인지 스크립트인지 판별합니다.',
          syntax: 'which grep\nfile ~/workspace/deploy.sh',
        },
        objective: 'which로 bash의 경로를 확인하고, file로 ~/workspace/deploy.sh 의 실제 파일 유형을 판별하세요.',
        checks: [
          { id: 'c1', label: 'which bash 실행', check: (s) => hasRan(s, /^which\s+bash\b/) },
          { id: 'c2', label: 'file 명령어로 deploy.sh 유형 확인', check: (s) => hasRan(s, /^file\b.*deploy\.sh/) },
        ],
        hints: [
          'which bash 와 file ~/workspace/deploy.sh 를 각각 입력해 보세요.',
        ],
        quickCommands: ['which bash', 'file ~/workspace/deploy.sh'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 6
  // =========================================================================
  {
    id: 'ch6',
    number: 6,
    region: '수로 운하',
    title: '입출력 리다이렉션 & 파이프라인',
    subtitle: '>, >>, 2>, |, tee 로 작은 명령어들을 강력하게 조합하기',
    category: '파이프',
    missions: [
      {
        id: 'm6-1',
        chapterId: 'ch6',
        title: '출력 파일 저장(>)과 이어쓰기(>>)',
        difficulty: '입문',
        summary: '화면(stdout)으로 나갈 출력 결과를 파일에 덮어쓰기(>)하거나 끝에 추가(>>)합니다.',
        concept: {
          explanation:
            '> 는 기존 파일 내용을 지우고 새로 덮어씁니다. 반면 >> 는 기존 내용을 유지한 채 맨 아래에 새 줄을 추가합니다. 실수로 중요한 로그에 > 를 쓰지 않도록 주의하세요!',
          syntax: 'echo "First line" > memo.txt\necho "Second line" >> memo.txt',
          options: [
            { flag: '>', desc: '표준 출력을 파일에 덮어쓰기 (파일이 없으면 생성)' },
            { flag: '>>', desc: '표준 출력을 파일 끝에 이어쓰기 (Append)' },
          ],
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: 'echo 와 > 를 사용해 ~/workspace/report.txt 를 생성하고, >> 로 두 번째 줄을 추가해 총 2줄 이상 만드세요.',
        checks: [
          {
            id: 'c1',
            label: '> 와 >> 리다이렉션 모두 사용',
            check: (s) => hasRan(s, /[^>]>\s*.*report\.txt/) && hasRan(s, />>\s*.*report\.txt/),
          },
          {
            id: 'c2',
            label: '~/workspace/report.txt 에 2줄 이상 저장됨',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/report.txt');
              if (!n || n.type !== 'file') return false;
              return n.content.trim().split('\n').filter(Boolean).length >= 2;
            },
          },
        ],
        hints: [
          '먼저 echo "Line 1" > report.txt 로 파일을 만드세요.',
          '그다음 echo "Line 2" >> report.txt 로 두 번째 줄을 추가하세요.',
        ],
        quickCommands: ['echo "Daily Report" > report.txt', 'echo "Status: OK" >> report.txt', 'cat report.txt'],
      },
      {
        id: 'm6-2',
        chapterId: 'ch6',
        title: '파이프(|)로 에러 로그만 추출해 저장하기',
        difficulty: '기초',
        summary: '앞 명령어의 출력(stdout)을 뒤 명령어의 입력(stdin)으로 연결하는 파이프를 실습합니다.',
        concept: {
          explanation:
            '유닉스 철학의 핵심은 "한 가지 일을 잘하는 도구를 파이프(|)로 연결하는 것"입니다. 로그 필터링 결과를 다시 리다이렉션(>)으로 파일에 저장할 수도 있습니다.',
          syntax: 'cat /var/log/app.log | grep -i "error" > errors.log',
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: '파이프(|)를 활용해 /var/log/app.log 에서 대소문자 무시 "error" 줄만 걸러 ~/workspace/errors.log 에 저장하세요.',
        checks: [
          {
            id: 'c1',
            label: '파이프(|)가 포함된 명령어 실행',
            check: (s) => hasRan(s, /\|/),
          },
          {
            id: 'c2',
            label: '~/workspace/errors.log 에 에러 로그 4줄 저장됨',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/errors.log');
              if (!n || n.type !== 'file') return false;
              const lines = n.content.trim().split('\n').filter(Boolean);
              return lines.length === 4 && lines.every((l) => /error/i.test(l));
            },
          },
        ],
        hints: [
          'cat /var/log/app.log | grep -i error 로 먼저 화면에 4줄이 나오는지 확인해 보세요.',
          '마지막에 > errors.log 를 붙이면 파일로 저장됩니다.',
        ],
        quickCommands: ['cat /var/log/app.log | grep -i error > errors.log', 'cat errors.log'],
      },
      {
        id: 'm6-3',
        chapterId: 'ch6',
        title: '다단 파이프라인으로 Nginx 접속 IP 집계하기',
        difficulty: '실전',
        summary: '실제 서버 장애 분석처럼 cut | sort | uniq -c | sort -r 파이프라인을 구성합니다.',
        concept: {
          explanation:
            'Nginx 접근 로그(/var/log/nginx/access.log)의 첫 번째 열은 클라이언트 IP입니다. cut으로 IP만 자르고 → sort로 정렬 → uniq -c로 횟수 집계 → sort -r로 많은 순서대로 정렬할 수 있습니다.',
          syntax: 'cut -d " " -f 1 /var/log/nginx/access.log | sort | uniq -c | sort -r',
        },
        objective: '다단 파이프라인으로 /var/log/nginx/access.log 의 접속 IP별 요청 횟수를 집계하세요.',
        checks: [
          {
            id: 'c1',
            label: 'access.log 에서 IP 추출 후 sort | uniq -c 파이프라인 실행',
            check: (s) => hasRan(s, /access\.log.*\|\s*sort\b.*\|\s*uniq\s+.*-c/),
          },
        ],
        hints: [
          '공백을 구분자로 첫 번째 열을 뽑으려면 cut -d " " -f 1 /var/log/nginx/access.log 를 씁니다.',
          '전체 명령어: cut -d " " -f 1 /var/log/nginx/access.log | sort | uniq -c | sort -r',
        ],
        quickCommands: [
          'cat /var/log/nginx/access.log',
          'cut -d " " -f 1 /var/log/nginx/access.log | sort | uniq -c | sort -r',
        ],
      },
      {
        id: 'm6-4',
        chapterId: 'ch6',
        title: '표준에러 분리(2>)와 tee로 화면·파일 동시 출력',
        difficulty: '실전',
        summary: '에러 메시지(stderr, 2번)만 별도 파일로 보내고, tee로 화면 확인과 저장을 동시에 수행합니다.',
        concept: {
          explanation:
            '리눅스 프로세스는 0(표준입력), 1(표준출력), 2(표준에러) 스트림을 가집니다. 2> 는 에러 메시지만 파일로 저장합니다. tee는 파이프 중간에서 화면에도 보여주고 파일에도 기록하는 T자형 분기 도구입니다.',
          syntax: 'ls /no_such_dir 2> err.txt\necho "Build OK" | tee build.log',
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: '존재하지 않는 경로를 ls로 조회할 때 발생하는 에러를 2> err.txt 로 저장하고, tee 를 이용해 build.log 파일을 생성하세요.',
        checks: [
          {
            id: 'c1',
            label: '~/workspace/err.txt 에 에러 메시지 저장됨',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/err.txt');
              return n?.type === 'file' && n.content.trim().length > 0;
            },
          },
          {
            id: 'c2',
            label: 'tee 로 ~/workspace/build.log 생성 완료',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/build.log');
              return hasRan(s, /\btee\b.*build\.log/) && n?.type === 'file' && n.content.trim().length > 0;
            },
          },
        ],
        hints: [
          'ls /not_found_path 2> err.txt 를 실행하면 화면 대신 err.txt 에 에러가 기록됩니다.',
          'echo "Build Success" | tee build.log 를 실행해 보세요.',
        ],
        quickCommands: ['ls /not_found_path 2> err.txt', 'cat err.txt', 'echo "Build Success" | tee build.log'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 7
  // =========================================================================
  {
    id: 'ch7',
    number: 7,
    region: '인장 성채',
    title: '사용자, 그룹 & 파일 권한',
    subtitle: 'rwx 권한 체계, chmod 숫자/기호 모드, sudo, chown 완전 이해',
    category: '권한',
    missions: [
      {
        id: 'm7-1',
        chapterId: 'ch7',
        title: '사용자 계정·그룹 확인 (id, /etc/passwd)',
        difficulty: '입문',
        summary: 'UID, GID와 소속 그룹을 확인하고 리눅스 사용자 계정 파일 구조를 살펴봅니다.',
        concept: {
          explanation:
            '리눅스는 다중 사용자 OS입니다. 모든 계정은 고유한 UID와 GID를 가지며 /etc/passwd 파일에 저장됩니다. sudo 그룹에 속한 사용자만 관리자 명령을 실행할 수 있습니다.',
          syntax: 'id\ngroups\ncat /etc/passwd',
        },
        objective: 'id 명령어로 내 UID/그룹을 확인하고, /etc/passwd 파일 내용을 조회하세요.',
        checks: [
          { id: 'c1', label: 'id 명령어로 UID/GID 확인', check: (s) => hasRan(s, /^id\b/) },
          { id: 'c2', label: '/etc/passwd 파일 조회', check: (s) => hasRan(s, /\bcat\b.*\/etc\/passwd/) },
        ],
        hints: ['id 와 cat /etc/passwd 를 순서대로 실행해 보세요.'],
        quickCommands: ['id', 'groups', 'cat /etc/passwd'],
      },
      {
        id: 'm7-2',
        chapterId: 'ch7',
        title: '실행 권한 부여 후 스크립트 실행 (chmod +x)',
        difficulty: '기초',
        summary: '실행 권한(x)이 없어 거부되는 deploy.sh 에 권한을 부여하고 실행합니다.',
        concept: {
          explanation:
            'r(읽기)=4, w(쓰기)=2, x(실행)=1 입니다. 스크립트 파일에 실행 권한이 없으면 ./deploy.sh 실행 시 Permission denied 가 발생합니다. chmod +x 또는 chmod 755 로 실행 권한을 부여합니다.',
          syntax: 'chmod +x deploy.sh\n# 또는\nchmod 755 deploy.sh\n./deploy.sh',
          options: [
            { flag: '755 (rwxr-xr-x)', desc: '소유자 모든 권한, 그룹/기타 읽기·실행 권한' },
            { flag: 'u+x / +x', desc: '기호 모드로 실행 권한 추가' },
          ],
          tip: '상단 "권한 계산기" 탭에서 rwx와 숫자(755, 644, 600)의 관계를 직접 클릭하며 확인할 수 있습니다!',
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: '~/workspace/deploy.sh 에 실행 권한을 부여한 뒤 ./deploy.sh 를 성공적으로 실행하세요.',
        checks: [
          {
            id: 'c1',
            label: 'deploy.sh 에 실행 권한(x)이 설정됨',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/deploy.sh');
              return !!n && (n.permissions & 0o100) !== 0;
            },
          },
          {
            id: 'c2',
            label: './deploy.sh 스크립트 정상 실행 완료',
            check: (s) => hasRan(s, /\.\/deploy\.sh/, true),
          },
        ],
        hints: [
          '먼저 ./deploy.sh 를 실행해 Permission denied 에러를 직접 확인해 보세요.',
          'chmod +x deploy.sh (또는 chmod 755 deploy.sh) 실행 후 ./deploy.sh 를 다시 실행하세요.',
        ],
        quickCommands: ['ls -l deploy.sh', 'chmod +x deploy.sh', './deploy.sh'],
      },
      {
        id: 'm7-3',
        chapterId: 'ch7',
        title: '비밀키 보안 권한 설정 (chmod 600)',
        difficulty: '기초',
        summary: 'SSH 개인키처럼 소유자만 읽고 써야 하는 파일에 600(rw-------) 권한을 적용합니다.',
        concept: {
          explanation:
            'SSH 개인키나 비밀번호 파일이 다른 사용자에게 읽기 허용(644)되어 있으면 보안 위험으로 SSH 접속 자체가 거부됩니다. 소유자만 읽기/쓰기 가능하도록 600(rw-------)으로 잠가야 합니다.',
          syntax: 'chmod 600 secret.key\nls -l secret.key',
          options: [
            { flag: '600 (rw-------)', desc: '소유자만 읽기/쓰기 가능, 그룹·기타 접근 전면 차단' },
            { flag: '644 (rw-r--r--)', desc: '일반 텍스트 파일 기본 권한' },
          ],
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: '~/workspace/secret.key 의 권한을 정확히 600 (-rw-------) 으로 변경하세요.',
        checks: [
          {
            id: 'c1',
            label: 'secret.key 권한이 600 (-rw-------) 으로 설정됨',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/secret.key');
              return !!n && (n.permissions & 0o777) === 0o600;
            },
          },
        ],
        hints: [
          '소유자 rw(4+2=6), 그룹 ---(0), 기타 ---(0) 이므로 숫자 모드는 600 입니다.',
          'chmod 600 secret.key 를 입력하고 ls -l secret.key 로 확인하세요.',
        ],
        quickCommands: ['ls -l secret.key', 'chmod 600 secret.key', 'ls -l secret.key'],
      },
      {
        id: 'm7-4',
        chapterId: 'ch7',
        title: 'sudo 권한으로 파일 소유자 변경 (chown)',
        difficulty: '기초',
        summary: '일반 계정은 파일 소유자를 바꿀 수 없으므로 sudo와 함께 chown을 사용합니다.',
        concept: {
          explanation:
            'chown(change owner)은 파일이나 디렉토리의 소유자와 그룹을 바꿉니다. 웹서버 파일의 소유자를 www-data:www-data 로 바꿀 때처럼 root 권한(sudo)이 필요합니다.',
          syntax: 'sudo chown www-data:www-data index.html',
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace/projects/webapp';
          s.env.PWD = s.cwd;
        },
        objective: 'sudo chown 을 사용해 ~/workspace/projects/webapp/index.html 의 소유자와 그룹을 www-data:www-data 로 변경하세요.',
        checks: [
          {
            id: 'c1',
            label: 'index.html 소유자 및 그룹이 www-data:www-data 로 변경됨',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/projects/webapp/index.html');
              return !!n && n.owner === 'www-data' && n.group === 'www-data';
            },
          },
        ],
        hints: [
          'sudo 없이 chown을 실행하면 Operation not permitted 오류가 발생합니다.',
          'sudo chown www-data:www-data index.html 를 입력해 보세요.',
        ],
        quickCommands: ['ls -l index.html', 'sudo chown www-data:www-data index.html', 'ls -l index.html'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 8
  // =========================================================================
  {
    id: 'ch8',
    number: 8,
    region: '시계탑 기관실',
    title: '프로세스 & 시스템 모니터링',
    subtitle: 'ps/top 프로세스 추적, kill 종료, 백그라운드(&), df/du/free 리소스 점검',
    category: '시스템',
    missions: [
      {
        id: 'm8-1',
        chapterId: 'ch8',
        title: 'CPU 폭주 프로세스 찾아 종료하기 (ps aux, kill)',
        difficulty: '기초',
        summary: 'CPU를 94% 점유 중인 문제 프로세스의 PID를 찾아 kill로 안전하게 종료합니다.',
        concept: {
          explanation:
            'ps aux 는 현재 시스템의 모든 프로세스와 PID, CPU/메모리 사용률을 보여줍니다. 장애를 일으키는 프로세스는 PID를 확인해 kill PID (정상 종료 요청) 또는 kill -9 PID (강제 종료)로 멈춥니다.',
          syntax: 'ps aux\nps aux | grep python3\nkill 888',
          options: [
            { flag: 'ps aux', desc: '모든 사용자의 프로세스 상세 목록 출력' },
            { flag: 'kill [PID]', desc: 'SIGTERM(15) 신호로 정상 종료 요청' },
            { flag: 'kill -9 [PID]', desc: 'SIGKILL(9) 신호로 즉시 강제 종료' },
          ],
        },
        objective: 'ps aux 로 CPU 사용률이 비정상적으로 높은 runaway_worker.py 프로세스(PID 888)를 찾아 종료하세요.',
        checks: [
          { id: 'c1', label: 'ps aux 로 프로세스 목록 확인', check: (s) => hasRan(s, /^ps\b.*(aux|-ef)/) },
          {
            id: 'c2',
            label: 'PID 888 (runaway_worker.py) 프로세스 종료 완료',
            check: (s) => !s.processes.some((p) => p.pid === 888),
          },
        ],
        hints: [
          '먼저 ps aux 를 입력해 %CPU 가 94.2 인 프로세스의 PID 를 확인하세요.',
          'kill 888 또는 kill -9 888 을 실행한 뒤 ps aux 로 사라졌는지 확인하세요.',
        ],
        quickCommands: ['ps aux', 'kill 888', 'ps aux | grep python3'],
      },
      {
        id: 'm8-2',
        chapterId: 'ch8',
        title: '백그라운드 작업 실행과 확인 (&, jobs)',
        difficulty: '기초',
        summary: '명령어 끝에 & 를 붙여 백그라운드로 실행하고 jobs로 작업 상태를 확인합니다.',
        concept: {
          explanation:
            '오래 걸리는 작업을 실행할 때 명령어 끝에 & 를 붙이면 터미널을 점유하지 않고 백그라운드에서 실행됩니다. jobs 명령어로 현재 백그라운드 작업 목록을 볼 수 있습니다.',
          syntax: 'sleep 60 &\njobs',
        },
        objective: 'sleep 60 & 로 백그라운드 작업을 시작한 뒤, jobs 명령어로 실행 중인 작업을 확인하세요.',
        checks: [
          {
            id: 'c1',
            label: '백그라운드(&) 작업 실행됨',
            check: (s) => s.processes.some((p) => p.isBackgroundJob),
          },
          { id: 'c2', label: 'jobs 로 백그라운드 작업 목록 확인', check: (s) => hasRan(s, /^jobs\b/) },
        ],
        hints: [
          'sleep 60 & 를 입력하면 [1] 1100 처럼 작업 번호와 PID가 출력됩니다.',
          '이어서 jobs 를 실행해 보세요.',
        ],
        quickCommands: ['sleep 60 &', 'jobs'],
      },
      {
        id: 'm8-3',
        chapterId: 'ch8',
        title: '디스크·폴더 용량 및 메모리 상태 점검 (df, du, free)',
        difficulty: '입문',
        summary: '서버 장애 1순위인 디스크 부족과 메모리 부족 상태를 3가지 핵심 명령어로 진단합니다.',
        concept: {
          explanation:
            'df -h 는 전체 디스크(파티션) 남은 공간, du -sh 는 특정 폴더가 차지하는 용량, free -h 는 RAM 메모리 여유량을 사람이 읽기 좋은 단위(-h)로 보여줍니다.',
          syntax: 'df -h\ndu -sh ~/workspace\nfree -h',
          options: [
            { flag: 'df -h', desc: 'Disk Free — 파일시스템별 전체/사용/남은 용량' },
            { flag: 'du -sh [경로]', desc: 'Disk Usage — 해당 폴더의 총합(-s) 용량' },
            { flag: 'free -h', desc: 'RAM 및 Swap 메모리 사용 현황' },
          ],
        },
        objective: 'df -h, du -sh ~/workspace, free -h 세 명령어를 모두 실행해 서버 리소스를 점검하세요.',
        checks: [
          { id: 'c1', label: 'df -h 로 디스크 여유 공간 확인', check: (s) => hasRan(s, /^df\s+.*-h/) },
          { id: 'c2', label: 'du -sh 로 디렉토리 용량 확인', check: (s) => hasRan(s, /^du\s+.*-(sh|hs)/) },
          { id: 'c3', label: 'free -h 로 메모리 상태 확인', check: (s) => hasRan(s, /^free\s+.*-h/) },
        ],
        hints: [
          '세 명령어 모두 -h(human-readable) 옵션을 붙이면 GB/MB 단위로 깔끔하게 보입니다.',
          'df -h → du -sh ~/workspace → free -h 순서로 입력해 보세요.',
        ],
        quickCommands: ['df -h', 'du -sh ~/workspace', 'free -h'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 9
  // =========================================================================
  {
    id: 'ch9',
    number: 9,
    region: '보급 창고',
    title: '압축/아카이브 & 패키지 관리',
    subtitle: 'tar.gz 백업·해제와 apt/dpkg 소프트웨어 설치 관리',
    category: '운영',
    missions: [
      {
        id: 'm9-1',
        chapterId: 'ch9',
        title: 'tar.gz 압축 아카이브 생성 및 목록 확인',
        difficulty: '기초',
        summary: 'projects 폴더를 하나의 .tar.gz 백업 파일로 압축하고, 풀지 않고 내부 목록을 확인합니다.',
        concept: {
          explanation:
            '리눅스 표준 압축 형식은 tar(묶기) + gzip(압축) 조합인 .tar.gz 입니다. -c(생성), -z(gzip), -v(과정 출력), -f(파일명 지정) 옵션을 조합해 사용합니다. -t 를 쓰면 압축을 풀지 않고 안의 파일 목록만 미리 볼 수 있습니다.',
          syntax: 'tar -czvf backup.tar.gz projects\ntar -tzvf backup.tar.gz',
          options: [
            { flag: '-c', desc: 'Create — 새 아카이브 생성' },
            { flag: '-x', desc: 'Extract — 아카이브 압축 해제' },
            { flag: '-t', desc: 'List — 내부 파일 목록만 확인' },
            { flag: '-z', desc: 'gzip 압축/해제 사용' },
            { flag: '-v / -f', desc: 'v: 진행 과정 출력, f: 아카이브 파일명 지정(항상 맨 끝)' },
          ],
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: '~/workspace 에서 projects 폴더를 backup.tar.gz 로 압축하고, tar -tzvf 로 내부 목록을 확인하세요.',
        checks: [
          {
            id: 'c1',
            label: '~/workspace/backup.tar.gz 아카이브 파일 생성 완료',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/backup.tar.gz');
              return n?.type === 'file' && !!n.archiveEntries && Object.keys(n.archiveEntries).length > 0;
            },
          },
          {
            id: 'c2',
            label: 'tar -tzvf (또는 -tf) 로 아카이브 내용 확인',
            check: (s) => hasRan(s, /^tar\s+.*t.*backup\.tar\.gz/),
          },
        ],
        hints: [
          '압축할 때는 c(create), 목록을 볼 때는 t(list) 를 사용합니다.',
          'tar -czvf backup.tar.gz projects 실행 후 tar -tzvf backup.tar.gz 를 실행하세요.',
        ],
        quickCommands: ['tar -czvf backup.tar.gz projects', 'tar -tzvf backup.tar.gz'],
      },
      {
        id: 'm9-2',
        chapterId: 'ch9',
        title: '지정한 폴더에 압축 해제하기 (tar -xzvf -C)',
        difficulty: '기초',
        summary: '복구용 디렉토리를 만들고 -C 옵션으로 원하는 위치에 압축을 안전하게 풉니다.',
        concept: {
          explanation:
            '현재 디렉토리가 지저분해지지 않도록 tar -xzvf 파일.tar.gz -C 대상폴더 형식으로 압축이 풀릴 경로를 명시하는 습관이 좋습니다.',
          syntax: 'mkdir restored\ntar -xzvf backup.tar.gz -C restored',
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
          // Pre-create backup.tar.gz so mission works standalone
          const ws = getNode(s.fs, '/home/yundo/workspace');
          if (ws && ws.type === 'dir') {
            ws.children['backup.tar.gz'] = {
              name: 'backup.tar.gz',
              type: 'file',
              content: '[TAR ARCHIVE: 2 files]\nprojects/webapp/app.js\nprojects/docs/guide.txt\n',
              permissions: 0o644,
              owner: 'yundo',
              group: 'yundo',
              mtime: 'Dec 05 14:20',
              archiveEntries: {
                'projects/webapp/app.js': 'console.log("Yundo App Running");\n',
                'projects/docs/guide.txt': 'Linux command line guide.\n',
              },
            };
          }
        },
        objective: 'restored 디렉토리를 생성하고 backup.tar.gz 를 restored 폴더 안에 압축 해제하세요.',
        checks: [
          {
            id: 'c1',
            label: 'restored/projects/webapp/app.js 복구 완료',
            check: (s) => getNode(s.fs, '/home/yundo/workspace/restored/projects/webapp/app.js')?.type === 'file',
          },
        ],
        hints: [
          '먼저 mkdir restored 로 압축을 풀 폴더를 만드세요.',
          'tar -xzvf backup.tar.gz -C restored 를 실행한 뒤 tree restored 로 확인해 보세요.',
        ],
        quickCommands: ['mkdir restored', 'tar -xzvf backup.tar.gz -C restored', 'tree restored'],
      },
      {
        id: 'm9-3',
        chapterId: 'ch9',
        title: 'apt 패키지 저장소 갱신 및 도구 설치',
        difficulty: '입문',
        summary: 'Ubuntu/Debian 계열 패키지 관리자 apt로 목록을 업데이트하고 jq 패키지를 설치합니다.',
        concept: {
          explanation:
            '리눅스에서는 웹사이트에서 설치 파일을 다운로드하지 않고 패키지 관리자(Ubuntu는 apt, RHEL은 dnf)로 소프트웨어를 설치합니다. 설치 전 sudo apt update 로 패키지 목록을 최신화하는 것이 정석입니다.',
          syntax: 'sudo apt update\nsudo apt install jq\ndpkg -l',
        },
        objective: 'sudo apt update 로 패키지 목록을 갱신한 뒤, JSON 처리 도구인 jq 패키지를 설치하세요.',
        checks: [
          { id: 'c1', label: 'sudo apt update 실행 완료', check: (s) => s.aptUpdated },
          {
            id: 'c2',
            label: 'jq 패키지 설치 완료',
            check: (s) => s.packages.some((p) => p.name === 'jq' && p.installed),
          },
        ],
        hints: [
          '패키지 관리는 시스템 전역에 영향을 주므로 반드시 sudo 를 붙여야 합니다.',
          'sudo apt update → sudo apt install jq 를 차례대로 실행해 보세요.',
        ],
        quickCommands: ['sudo apt update', 'sudo apt install jq', 'apt list --installed'],
      },
    ],
  },

  // =========================================================================
  // CHAPTER 10
  // =========================================================================
  {
    id: 'ch10',
    number: 10,
    region: '원격 교신탑',
    title: '네트워킹, 환경변수 & 셸 스크립트',
    subtitle: 'ip/ss/ping/curl 네트워크 진단, export/alias, nano로 첫 자동화 스크립트 작성',
    category: '실전',
    missions: [
      {
        id: 'm10-1',
        chapterId: 'ch10',
        title: 'IP 주소, 열린 포트, 연결 상태 진단 (ip, ss, ping)',
        difficulty: '기초',
        summary: '서버의 네트워크 인터페이스 IP, 리스닝 중인 포트, 내부 호스트 연결 여부를 확인합니다.',
        concept: {
          explanation:
            '서버 네트워크 트러블슈팅의 3대 기본 명령어입니다. ip a 로 내 IP 확인 → ss -tuln 으로 열려 있는 TCP/UDP 포트 확인 → ping 으로 대상 호스트 통신 여부를 확인합니다.',
          syntax: 'ip a\nss -tuln\nping db.internal',
          options: [
            { flag: 'ip a', desc: '네트워크 인터페이스 및 IP 주소 조회' },
            { flag: 'ss -tuln', desc: 'TCP(-t), UDP(-u), 리스닝(-l), 숫자포트(-n) 조회' },
            { flag: 'ping [호스트]', desc: 'ICMP 패킷으로 네트워크 도달 여부 테스트' },
          ],
        },
        objective: 'ip a, ss -tuln, ping db.internal 을 모두 실행해 서버 네트워크 상태를 점검하세요.',
        checks: [
          { id: 'c1', label: 'ip a (또는 ifconfig) 로 IP 확인', check: (s) => hasRan(s, /^(ip\b|ifconfig\b)/) },
          { id: 'c2', label: 'ss -tuln (또는 netstat) 으로 열린 포트 확인', check: (s) => hasRan(s, /^(ss\b|netstat\b)/) },
          { id: 'c3', label: 'ping db.internal 로 내부 DB 서버 연결 테스트', check: (s) => hasRan(s, /^ping\b.*db\.internal/) },
        ],
        hints: [
          'ip a → ss -tuln → ping db.internal 순서대로 실행해 보세요.',
        ],
        quickCommands: ['ip a', 'ss -tuln', 'ping db.internal'],
      },
      {
        id: 'm10-2',
        chapterId: 'ch10',
        title: 'curl 로 로컬 API 응답 및 HTTP 헤더 확인',
        difficulty: '기초',
        summary: '브라우저 없이 터미널에서 HTTP 요청을 보내 API 상태와 헤더를 검증합니다.',
        concept: {
          explanation:
            'curl은 서버 배포 직후 로컬 API가 200 OK를 반환하는지 검증하는 필수 도구입니다. -I 옵션을 붙이면 응답 본문 대신 HTTP 상태코드와 헤더만 깔끔하게 확인할 수 있습니다.',
          syntax: 'curl http://localhost:3000\ncurl -I http://localhost:3000',
          options: [{ flag: '-I', desc: 'HTTP 응답 헤더(상태코드, Content-Type 등)만 조회' }],
        },
        objective: 'curl 로 http://localhost:3000 의 JSON 응답을 확인하고, -I 옵션으로 HTTP 헤더만 조회하세요.',
        checks: [
          { id: 'c1', label: 'curl http://localhost:3000 본문 조회', check: (s) => hasRan(s, /^curl\s+http:\/\/(localhost|127\.0\.0\.1):3000/) },
          { id: 'c2', label: 'curl -I 로 HTTP 헤더만 조회', check: (s) => hasRan(s, /^curl\s+.*-I.*3000/) },
        ],
        hints: [
          'curl http://localhost:3000 과 curl -I http://localhost:3000 을 각각 실행해 보세요.',
        ],
        quickCommands: ['curl http://localhost:3000', 'curl -I http://localhost:3000'],
      },
      {
        id: 'm10-3',
        chapterId: 'ch10',
        title: '환경변수(export)와 명령어 별칭(alias) 설정',
        difficulty: '기초',
        summary: '애플리케이션 설정에 쓰이는 환경변수를 등록하고 자주 쓰는 명령어를 짧게 줄여봅니다.',
        concept: {
          explanation:
            'export KEY=VALUE 로 등록한 환경변수는 echo $KEY 나 셸 스크립트에서 읽을 수 있습니다. alias 는 긴 명령어를 짧은 단축어로 만들어 생산성을 높입니다. 영구 저장하려면 ~/.bashrc 에 적어둡니다.',
          syntax: 'export APP_ENV=production\necho $APP_ENV\nalias gs="ls -la ~/workspace"',
        },
        objective: 'APP_ENV 환경변수를 production 으로 설정(export)하고, alias 로 원하는 단축 명령어를 하나 등록하세요.',
        checks: [
          {
            id: 'c1',
            label: '환경변수 APP_ENV=production 설정됨',
            check: (s) => s.env.APP_ENV === 'production',
          },
          {
            id: 'c2',
            label: '새 alias 단축 명령어 등록 완료',
            check: (s) => hasRan(s, /^alias\s+[A-Za-z0-9_]+=.+/),
          },
        ],
        hints: [
          '등호(=) 앞뒤에 공백을 넣지 않도록 주의하세요: export APP_ENV=production',
          'alias logs="tail -n 5 /var/log/app.log" 처럼 나만의 단축어를 만들어 보세요.',
        ],
        quickCommands: ['export APP_ENV=production', 'echo $APP_ENV', 'alias logs="tail -n 5 /var/log/app.log"'],
      },
      {
        id: 'm10-4',
        chapterId: 'ch10',
        title: '나만의 첫 셸 스크립트 작성 및 실행 (nano + chmod)',
        difficulty: '실전',
        summary: '지금까지 배운 모든 기초를 종합해 내장 nano 편집기로 자동화 스크립트를 만들고 실행합니다!',
        concept: {
          explanation:
            '셸 스크립트 첫 줄에는 어떤 셸로 실행할지 알리는 셔뱅(#!/bin/bash)을 적습니다. 편집기(nano)로 작성한 뒤 chmod +x 로 실행 권한을 주고 ./파일명 으로 실행하면 반복 작업을 자동화할 수 있습니다.',
          syntax: 'nano greet.sh\n# 내용 예시:\n#!/bin/bash\necho "Hello $USER!"\n\nchmod +x greet.sh\n./greet.sh',
          tip: 'nano greet.sh 를 실행하면 화면에 내장 텍스트 편집기가 열립니다. 저장(Ctrl+S 또는 저장 버튼) 후 실행해 보세요!',
        },
        setup: (s) => {
          s.cwd = '/home/yundo/workspace';
          s.env.PWD = s.cwd;
        },
        objective: '~/workspace/greet.sh 스크립트를 작성(#!/bin/bash 포함)하고, 실행 권한을 준 뒤 ./greet.sh 로 실행하세요.',
        checks: [
          {
            id: 'c1',
            label: '~/workspace/greet.sh 파일 생성 (#!/bin/bash 포함)',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/greet.sh');
              return n?.type === 'file' && n.content.includes('#!/bin/bash') && n.content.trim().split('\n').length >= 2;
            },
          },
          {
            id: 'c2',
            label: 'greet.sh 실행 권한 부여 (chmod +x)',
            check: (s) => {
              const n = getNode(s.fs, '/home/yundo/workspace/greet.sh');
              return !!n && (n.permissions & 0o100) !== 0;
            },
          },
          {
            id: 'c3',
            label: './greet.sh 정상 실행 완료',
            check: (s) => hasRan(s, /\.\/greet\.sh/, true),
          },
        ],
        hints: [
          'nano greet.sh 를 입력하면 편리한 편집기가 열립니다. 첫 줄에 #!/bin/bash, 둘째 줄에 echo "Hello $USER" 를 적고 저장하세요.',
          '저장 후 chmod +x greet.sh && ./greet.sh 를 실행하면 완성입니다!',
        ],
        quickCommands: ['nano greet.sh', 'chmod +x greet.sh', './greet.sh'],
      },
    ],
  },
];

export const ALL_MISSIONS = CURRICULUM.flatMap((ch) => ch.missions);
