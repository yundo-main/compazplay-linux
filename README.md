# compazplay — 쉘리아 대륙 (Shellia Continent) Linux Lab

리눅스 기초 전 과정을 브라우저 내 가상 터미널로 직접 실습할 수 있는 인터랙티브 학습 웹사이트입니다.  
`compazplay` 디자인 시스템(**탐험가의 지도실 — 고지도 양피지 & 앤티크 황동 나침반**)을 기반으로 구성되었습니다.

## 주요 기능

- **브라우저 내장 가상 리눅스 셸 & VFS**: 서버 없이 동작하는 가상 파일시스템(디렉토리·파일·심볼릭 링크·권한·소유자), 파이프(`|`), 리다이렉션(`>`, `>>`, `<`, `2>`, `2>&1`), 체이닝(`&&`, `||`, `;`), 백그라운드 작업(`&`), `Tab` 자동완성, 명령어 기록(`↑`/`↓`), 내장 `nano`/`vi` 편집기, 50여 개 리눅스 기초 명령어
- **쉘리아 대륙 10개 거점 · 38개 자동 검증 실습 단계**:
  1. **항구 관측소** — 리눅스 입문 & 터미널 기초 (`whoami`, `hostname`, `uname`, `echo`, `man`, `history`)
  2. **루트 분기점** — 파일시스템 구조 & 디렉토리 탐색 (`pwd`, `cd`, `ls -la`, `tree`)
  3. **기록 공방** — 파일 & 디렉토리 조작 (`mkdir -p`, `touch`, `cp -r`, `mv`, `rm -r`, `ln -s`)
  4. **문서 서고** — 파일 조회 & 텍스트 처리 (`head`, `tail`, `wc`, `cat -n`, `sort`, `uniq -c`, `cut`, `diff`)
  5. **탐색 등대** — 검색의 기술 (`grep -in/-r/-v`, `find -name/-type`, `which`, `file`)
  6. **수로 운하** — 입출력 리다이렉션 & 파이프라인 (`>`, `>>`, `2>`, `|`, `tee`)
  7. **인장 성채** — 사용자, 그룹 & 파일 권한 (`id`, `/etc/passwd`, `chmod`, `sudo chown`)
  8. **시계탑 기관실** — 프로세스 & 시스템 모니터링 (`ps aux`, `kill`, `&`, `jobs`, `df`, `du`, `free`)
  9. **보급 창고** — 압축/아카이브 & 패키지 관리 (`tar`, `gzip`, `apt`, `dpkg`)
  10. **원격 교신탑** — 네트워킹, 환경변수 & 셸 스크립트 (`ip`, `ss`, `ping`, `curl`, `export`, `alias`, `nano`)
- **4가지 학습 모드**: 학습 항로 실습실 · 자유 실습 콘솔 · 명령어 도감 · 시각화 도면(쉘리아 대륙 항로 지도, 대화형 `chmod` 계산기, FHS 지도, 파이프라인 도면)
- **고지도 양피지(라이트) / 캔들릿 지도실(다크) 테마 전환** 및 `localStorage` 진도 자동 저장

## 시작하기

```bash
cp .env.example .env.local
npm install
npm run dev
```

프로덕션 빌드:

```bash
npm run build
```

## `linux.compazplay.com` 통합 Google SSO 설정 (Vercel)

이 사이트는 별도의 로그인 화면 없이 메인 포털(`https://compazplay.com`)의 Google 인증 세션(`.compazplay.com` 공용 쿠키)을 `@supabase/ssr` `createBrowserClient`로 자동 연동합니다.

- **Vercel 환경변수 (`Production`)**:
  - `VITE_SUPABASE_URL`: `https://sqyamqlvrhignebhtazb.supabase.co`
  - `VITE_SUPABASE_ANON_KEY`: `compazplay-portal`과 동일한 Supabase Anon/Publishable 키
  - `VITE_PORTAL_URL`: `https://compazplay.com`
  - `VITE_PORTAL_NEXT_PATH`: `/go/linux` *(포털 관리자 콘솔에서 `slug = linux` 등록 시 로그인 후 자동 복귀)*
- **로컬 개발(`localhost`) 및 `*.vercel.app` 프리뷰**: 브라우저 PSL 제약으로 `.compazplay.com` 쿠키 공유가 불가하므로 자동으로 로컬 체험 모드로 동작합니다.
