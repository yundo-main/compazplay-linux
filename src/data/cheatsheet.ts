import { CommandDoc } from '../engine/types';

export const COMMAND_DOCS: CommandDoc[] = [
  // 탐색 & 파일시스템
  {
    name: 'pwd',
    category: '탐색',
    summary: '현재 작업 중인 디렉토리의 절대 경로 출력',
    syntax: 'pwd',
    flags: [],
    examples: [{ cmd: 'pwd', desc: '현재 위치 확인 (예: /home/yundo/workspace)' }],
  },
  {
    name: 'ls',
    category: '탐색',
    summary: '디렉토리 내 파일 및 폴더 목록 조회',
    syntax: 'ls [옵션] [경로]',
    flags: [
      { flag: '-l', desc: '권한, 소유자, 크기, 수정일 상세 표시' },
      { flag: '-a', desc: '숨김 파일(.으로 시작) 포함 모두 표시' },
      { flag: '-h', desc: '파일 크기를 K, M, G 단위로 표시' },
      { flag: '-R', desc: '하위 디렉토리까지 재귀적으로 출력' },
    ],
    examples: [
      { cmd: 'ls -la', desc: '숨김 파일 포함 상세 목록 확인' },
      { cmd: 'ls -lh /var/log', desc: '로그 폴더 용량을 읽기 쉽게 확인' },
    ],
  },
  {
    name: 'cd',
    category: '탐색',
    summary: '작업 디렉토리 이동',
    syntax: 'cd [경로]',
    flags: [
      { flag: '~', desc: '홈 디렉토리(/home/yundo)로 이동' },
      { flag: '..', desc: '상위 디렉토리로 이동' },
      { flag: '-', desc: '직전 디렉토리로 복귀' },
    ],
    examples: [
      { cmd: 'cd /var/log', desc: '절대 경로로 로그 폴더 이동' },
      { cmd: 'cd ..', desc: '상위 폴더로 이동' },
    ],
  },
  {
    name: 'tree',
    category: '탐색',
    summary: '디렉토리 구조를 계층 트리 형태로 시각화',
    syntax: 'tree [-a] [경로]',
    flags: [{ flag: '-a', desc: '숨김 파일 포함 트리 표시' }],
    examples: [{ cmd: 'tree ~/workspace', desc: 'workspace 폴더 트리 확인' }],
  },

  // 파일 관리
  {
    name: 'mkdir',
    category: '파일관리',
    summary: '새 디렉토리 생성',
    syntax: 'mkdir [-p] 디렉토리...',
    flags: [{ flag: '-p', desc: '존재하지 않는 중간 부모 디렉토리까지 자동 생성' }],
    examples: [{ cmd: 'mkdir -p project/src/utils', desc: '중첩 디렉토리 한 번에 생성' }],
  },
  {
    name: 'touch',
    category: '파일관리',
    summary: '빈 파일 생성 또는 수정 시간 갱신',
    syntax: 'touch 파일...',
    flags: [],
    examples: [{ cmd: 'touch index.html style.css', desc: '빈 파일 2개 동시 생성' }],
  },
  {
    name: 'cp',
    category: '파일관리',
    summary: '파일 또는 디렉토리 복사',
    syntax: 'cp [-r] 원본 대상',
    flags: [{ flag: '-r', desc: '디렉토리와 하위 파일 전체 재귀 복사' }],
    examples: [
      { cmd: 'cp hello.txt hello.bak', desc: '단일 파일 백업 복사' },
      { cmd: 'cp -r projects projects_bak', desc: '디렉토리 전체 복사' },
    ],
  },
  {
    name: 'mv',
    category: '파일관리',
    summary: '파일/디렉토리 이동 또는 이름 변경',
    syntax: 'mv 원본 대상',
    flags: [],
    examples: [
      { cmd: 'mv old.txt new.txt', desc: '파일 이름 변경' },
      { cmd: 'mv notes.md archive/', desc: '폴더로 파일 이동' },
    ],
  },
  {
    name: 'rm',
    category: '파일관리',
    summary: '파일 또는 디렉토리 영구 삭제',
    syntax: 'rm [-r] [-f] 대상...',
    flags: [
      { flag: '-r', desc: '디렉토리 내부까지 재귀 삭제' },
      { flag: '-f', desc: '오류/확인 없이 강제 삭제' },
    ],
    examples: [
      { cmd: 'rm temp.log', desc: '단일 파일 삭제' },
      { cmd: 'rm -rf build_temp', desc: '폴더 전체 강제 삭제' },
    ],
  },
  {
    name: 'ln',
    category: '파일관리',
    summary: '심볼릭 링크(바로가기) 또는 하드 링크 생성',
    syntax: 'ln -s 원본경로 링크이름',
    flags: [{ flag: '-s', desc: '심볼릭(소프트) 링크 생성' }],
    examples: [{ cmd: 'ln -s /var/log/app.log current.log', desc: '로그 파일 심볼릭 링크 생성' }],
  },

  // 텍스트 처리
  {
    name: 'cat',
    category: '텍스트',
    summary: '파일 전체 내용 출력 또는 병합',
    syntax: 'cat [-n] 파일...',
    flags: [{ flag: '-n', desc: '모든 줄 앞에 줄 번호 표시' }],
    examples: [{ cmd: 'cat -n ~/workspace/users.csv', desc: '줄 번호와 함께 파일 읽기' }],
  },
  {
    name: 'head / tail',
    category: '텍스트',
    summary: '파일의 앞부분(head) 또는 뒷부분(tail) N줄 출력',
    syntax: 'head -n N 파일 / tail -n N 파일',
    flags: [{ flag: '-n N', desc: '출력할 줄 수 지정 (기본 10줄)' }],
    examples: [
      { cmd: 'head -n 5 /var/log/app.log', desc: '로그 처음 5줄 확인' },
      { cmd: 'tail -n 5 /var/log/app.log', desc: '로그 최신 5줄 확인' },
    ],
  },
  {
    name: 'wc',
    category: '텍스트',
    summary: '줄 수(-l), 단어 수(-w), 바이트 수(-c) 계산',
    syntax: 'wc [-l|-w|-c] [파일]',
    flags: [
      { flag: '-l', desc: '줄 수만 출력' },
      { flag: '-w', desc: '단어 수만 출력' },
      { flag: '-c', desc: '바이트 크기 출력' },
    ],
    examples: [{ cmd: 'wc -l /var/log/app.log', desc: '로그 총 줄 수 계산' }],
  },
  {
    name: 'sort / uniq',
    category: '텍스트',
    summary: '텍스트 줄 정렬(sort) 및 인접 중복 제거·집계(uniq)',
    syntax: 'sort [-r|-n|-u] | uniq [-c|-d]',
    flags: [
      { flag: 'sort -r', desc: '역순(내림차순) 정렬' },
      { flag: 'sort -n', desc: '숫자 크기 기준 정렬' },
      { flag: 'uniq -c', desc: '중복 횟수를 앞에 표시' },
    ],
    examples: [{ cmd: 'sort ~/workspace/fruits.txt | uniq -c', desc: '정렬 후 항목별 개수 집계' }],
  },
  {
    name: 'cut',
    category: '텍스트',
    summary: '구분자 기준으로 특정 열(필드) 추출',
    syntax: 'cut -d 구분자 -f 필드번호 [파일]',
    flags: [
      { flag: '-d', desc: '열 구분 문자 지정 (예: "," 또는 ":")' },
      { flag: '-f', desc: '추출할 열 번호 (예: 1,3)' },
    ],
    examples: [{ cmd: 'cut -d "," -f 2 ~/workspace/users.csv', desc: 'CSV 2번째 열 추출' }],
  },
  {
    name: 'diff',
    category: '텍스트',
    summary: '두 파일의 차이점을 줄 단위로 비교',
    syntax: 'diff 파일1 파일2',
    flags: [],
    examples: [{ cmd: 'diff ~/workspace/v1.conf ~/workspace/v2.conf', desc: '설정 파일 변경 내역 비교' }],
  },

  // 검색
  {
    name: 'grep',
    category: '검색',
    summary: '파일 내용에서 패턴과 일치하는 줄 검색',
    syntax: 'grep [옵션] 패턴 [파일...]',
    flags: [
      { flag: '-i', desc: '대소문자 구분 무시' },
      { flag: '-n', desc: '줄 번호 함께 출력' },
      { flag: '-v', desc: '패턴이 포함되지 않은 줄 출력' },
      { flag: '-r', desc: '디렉토리 하위 모든 파일 재귀 검색' },
      { flag: '-c', desc: '일치하는 줄 수만 출력' },
    ],
    examples: [
      { cmd: 'grep -in "error" /var/log/app.log', desc: '대소문자 무시하고 줄 번호와 함께 검색' },
      { cmd: 'grep -r "TODO" ~/workspace/projects', desc: '프로젝트 전체에서 TODO 검색' },
    ],
  },
  {
    name: 'find',
    category: '검색',
    summary: '디렉토리 트리에서 이름·타입 기준으로 파일 검색',
    syntax: 'find 경로 [-name 패턴] [-type f|d]',
    flags: [
      { flag: '-name', desc: '파일명 와일드카드 매칭' },
      { flag: '-iname', desc: '대소문자 무시 파일명 매칭' },
      { flag: '-type f|d', desc: 'f: 일반 파일, d: 디렉토리만 필터' },
    ],
    examples: [{ cmd: 'find ~/workspace -name "*.txt"', desc: '모든 .txt 파일 경로 탐색' }],
  },

  // 권한 & 사용자
  {
    name: 'chmod',
    category: '권한',
    summary: '파일 및 디렉토리의 읽기/쓰기/실행 권한 변경',
    syntax: 'chmod [모드] 파일...',
    flags: [
      { flag: '755', desc: 'rwxr-xr-x (실행 파일·디렉토리 표준)' },
      { flag: '644', desc: 'rw-r--r-- (일반 파일 표준)' },
      { flag: '600', desc: 'rw------- (개인키·비밀 파일 보안)' },
      { flag: '+x / u+x', desc: '기호 모드로 실행 권한 추가' },
    ],
    examples: [
      { cmd: 'chmod +x ~/workspace/deploy.sh', desc: '스크립트 실행 권한 부여' },
      { cmd: 'chmod 600 ~/workspace/secret.key', desc: '소유자만 읽고 쓰도록 보안 설정' },
    ],
  },
  {
    name: 'chown',
    category: '권한',
    summary: '파일 소유자 및 소유 그룹 변경',
    syntax: 'sudo chown [-R] 소유자[:그룹] 파일',
    flags: [{ flag: '-R', desc: '하위 디렉토리와 파일 모두 적용' }],
    examples: [{ cmd: 'sudo chown www-data:www-data ~/workspace/projects/webapp/index.html', desc: '웹서버 소유자로 변경' }],
  },
  {
    name: 'sudo / id',
    category: '권한',
    summary: '관리자 권한으로 실행(sudo) 및 계정 UID/그룹 조회(id)',
    syntax: 'sudo 명령어 / id',
    flags: [],
    examples: [
      { cmd: 'id', desc: '현재 계정의 UID, GID, 소속 그룹 확인' },
      { cmd: 'sudo apt update', desc: '관리자 권한으로 패키지 목록 갱신' },
    ],
  },

  // 프로세스 & 시스템
  {
    name: 'ps / top',
    category: '시스템',
    summary: '실행 중인 프로세스 목록 및 CPU/메모리 사용량 조회',
    syntax: 'ps aux / top',
    flags: [{ flag: 'aux', desc: '모든 사용자의 프로세스 상세 정보 출력' }],
    examples: [
      { cmd: 'ps aux', desc: '전체 프로세스 및 PID 확인' },
      { cmd: 'top', desc: 'CPU 사용량 순 프로세스 현황 조회' },
    ],
  },
  {
    name: 'kill',
    category: '시스템',
    summary: 'PID를 지정해 프로세스에 종료 시그널 전송',
    syntax: 'kill [-9] PID',
    flags: [{ flag: '-9', desc: 'SIGKILL 강제 즉시 종료' }],
    examples: [{ cmd: 'kill 888', desc: 'PID 888 프로세스 정상 종료 요청' }],
  },
  {
    name: 'df / du / free',
    category: '시스템',
    summary: '디스크 여유 공간(df), 폴더 용량(du), RAM 메모리(free) 확인',
    syntax: 'df -h / du -sh 경로 / free -h',
    flags: [
      { flag: '-h', desc: 'GB/MB 등 읽기 쉬운 단위로 표시' },
      { flag: '-s', desc: 'du 에서 하위 항목 제외 총합만 출력' },
    ],
    examples: [
      { cmd: 'df -h', desc: '파일시스템 디스크 사용률 점검' },
      { cmd: 'du -sh ~/workspace', desc: 'workspace 총 용량 확인' },
      { cmd: 'free -h', desc: '메모리 여유량 확인' },
    ],
  },

  // 압축 & 패키지
  {
    name: 'tar',
    category: '운영',
    summary: '파일/폴더를 .tar.gz 아카이브로 묶기·압축·해제',
    syntax: 'tar -[c|x|t]zvf 파일.tar.gz [대상]',
    flags: [
      { flag: '-czvf', desc: 'gzip 압축 아카이브 생성' },
      { flag: '-xzvf', desc: 'gzip 아카이브 압축 해제' },
      { flag: '-tzvf', desc: '압축 내부 파일 목록 확인' },
      { flag: '-C 경로', desc: '압축을 해제할 대상 디렉토리 지정' },
    ],
    examples: [
      { cmd: 'tar -czvf backup.tar.gz ~/workspace/projects', desc: '폴더 백업 압축 생성' },
      { cmd: 'tar -tzvf backup.tar.gz', desc: '압축 파일 내부 목록 조회' },
    ],
  },
  {
    name: 'apt / dpkg',
    category: '운영',
    summary: 'Ubuntu/Debian 소프트웨어 패키지 검색·설치·제거',
    syntax: 'sudo apt [update|install|remove] [패키지]',
    flags: [{ flag: 'dpkg -l', desc: '현재 설치된 패키지 목록 전체 출력' }],
    examples: [
      { cmd: 'sudo apt update', desc: '패키지 저장소 인덱스 갱신' },
      { cmd: 'sudo apt install jq', desc: 'jq 패키지 설치' },
    ],
  },

  // 네트워크 & 셸
  {
    name: 'ip / ss / ping / curl',
    category: '네트워크',
    summary: 'IP 주소, 열린 포트, 연결 테스트, HTTP API 호출 진단',
    syntax: 'ip a / ss -tuln / ping 호스트 / curl URL',
    flags: [
      { flag: 'ss -tuln', desc: '리스닝 중인 TCP/UDP 포트 목록 확인' },
      { flag: 'curl -I', desc: 'HTTP 응답 헤더와 상태 코드만 확인' },
    ],
    examples: [
      { cmd: 'ss -tuln', desc: '현재 열려 있는 서버 포트 점검' },
      { cmd: 'curl -I http://localhost:3000', desc: '로컬 API 응답 상태 확인' },
    ],
  },
  {
    name: 'export / alias / nano',
    category: '네트워크',
    summary: '환경변수 설정, 단축 별칭 등록, 터미널 텍스트 편집',
    syntax: 'export K=V / alias 이름="명령" / nano 파일',
    flags: [],
    examples: [
      { cmd: 'export APP_ENV=production', desc: '환경변수 등록' },
      { cmd: 'env', desc: '현재 셸의 모든 환경변수 확인' },
    ],
  },
];

export interface FhsItem {
  path: string;
  name: string;
  role: string;
  examples: string[];
  color: string;
}

export const FHS_GUIDE: FhsItem[] = [
  {
    path: '/',
    name: '루트 디렉토리 (Root)',
    role: '리눅스 파일시스템의 최상위 시작점. 윈도우의 C:\\, D:\\ 와 달리 모든 디스크와 폴더가 / 아래 단일 트리로 연결됩니다.',
    examples: ['/home', '/etc', '/var', '/usr'],
    color: 'emerald',
  },
  {
    path: '/home',
    name: '사용자 홈 디렉토리',
    role: '일반 사용자별 개인 작업 공간이 위치합니다. 현재 사용자(yundo)의 홈 디렉토리 /home/yundo 는 ~ 기호로 줄여 씁니다.',
    examples: ['/home/yundo/.bashrc', '/home/yundo/workspace'],
    color: 'cyan',
  },
  {
    path: '/etc',
    name: '시스템 설정 파일',
    role: '운영체제와 설치된 서버(Nginx, SSH, 네트워크, 사용자 계정)의 모든 핵심 설정 텍스트 파일이 저장됩니다.',
    examples: ['/etc/passwd', '/etc/hosts', '/etc/nginx/nginx.conf', '/etc/os-release'],
    color: 'amber',
  },
  {
    path: '/var',
    name: '가변 데이터 & 로그',
    role: '시스템 운영 중 크기가 계속 변하는 로그 파일(/var/log), 웹 콘텐츠(/var/www), 캐시, 메일 큐 등이 위치합니다.',
    examples: ['/var/log/syslog', '/var/log/app.log', '/var/log/nginx/access.log'],
    color: 'violet',
  },
  {
    path: '/usr & /bin',
    name: '실행 파일 & 프로그램',
    role: 'ls, grep, python3, bash 등 기본 명령어 바이너리와 사용자 설치 프로그램, 라이브러리, 매뉴얼이 보관됩니다.',
    examples: ['/usr/bin/bash', '/usr/bin/grep', '/bin -> /usr/bin'],
    color: 'sky',
  },
  {
    path: '/tmp',
    name: '임시 파일 공간',
    role: '모든 사용자가 임시 파일을 만들고 쓸 수 있는 공간(권한 777/1777)이며, 재부팅 시 보통 자동 삭제됩니다.',
    examples: ['/tmp/cache.tmp'],
    color: 'rose',
  },
  {
    path: '/root',
    name: '관리자(root) 전용 홈',
    role: '일반 사용자의 /home 과 분리된 최고 관리자(root)의 개인 홈 디렉토리입니다. 기본 권한 700으로 보호됩니다.',
    examples: ['/root/.bashrc'],
    color: 'orange',
  },
  {
    path: '/opt',
    name: '추가 소프트웨어 & 커스텀 스크립트',
    role: '배포판 기본 패키지 외에 서드파티 상용 앱이나 운영팀의 커스텀 자동화 스크립트를 배치하는 공간입니다.',
    examples: ['/opt/scripts/cleanup.sh'],
    color: 'teal',
  },
];
