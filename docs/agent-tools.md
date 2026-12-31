# NODE 작업 환경

Git에서 심볼릭 링크를 지원하는 환경(예: Linux, macOS, WSL)과 Node 22 이상을 사용한다.
Python 3.11 이상이 있으면 루트에서 `./tools/setup-agents.sh`로 스킬 복원, 연결 검사, Playwright·Chromium·axe-core 설치와 단위 테스트를 한 번에 실행한다. 설치 후 세션을 새로 연다.

외부 스킬만 복원할 때는 다음 명령을 사용한다.

```sh
npx --yes skills@1.13.1 install --frozen-lockfile -a codex claude-code
```

- `.agents/skills`가 원본이며 `.claude/skills`는 상대 링크다. 기존 13종은 Git에 포함한다. 이전 잠금 파일은 출처 기록용 `.agents/legacy-sources.json`으로 보관한다. 기존 사용자 수정과 현재 배포가 중단된 스킬을 보존하기 위해서다.
- `skills-lock.json`에는 새로 확인한 외부 스킬의 소스 커밋과 해시를 고정한다. 프런트엔드 기본 지침은 Git에도 포함한다. 큰 에셋과 외부 스크립트는 설치한 컴퓨터에서만 보관한다. 업데이트는 `npx --yes skills@1.13.1 check -p`로 확인 후 대상별로 검토한다.
- 새 세션을 프로젝트 루트에서 연다. Codex에서는 `$frontend-design`, Claude Code에서는 `/frontend-design`처럼 호출한다. 작업별로 필요한 항목만 선택한다.

## 디자인 선택

| 스킬 | 적용 범위 | 설치 수(검색 시점, 약) |
|---|---|---:|
| [frontend-design](https://skills.sh/anthropics/skills/frontend-design) | 기존 HUD의 계층, 타이포그래피, 여백 | 130만 |
| [hallmark](https://skills.sh/nutlope/hallmark/hallmark) | 새 화면의 시안, 명시적으로 요청한 리디자인 | 17.9만 |
| [impeccable](https://skills.sh/pbakaus/impeccable/impeccable) | 기존 인터페이스의 품질·접근성 검토 | 52만 |
| [pixelcore](https://skills.sh/xikhar/pixelcore/pixelcore) | 픽셀 아트 요청에만 사용 | 3,700 |
| [design-taste-frontend](https://skills.sh/leonxlnx/taste-skill/design-taste-frontend) | 레이아웃과 브랜드 방향 검토 | 94.3만 |

Taste는 검색 당시 최신판의 사이트 목록에 대한 Gen 경고와 자동 실행 훅을 고려해
[공식 아카이브의 문서 중심 버전](https://github.com/Leonxlnx/taste-skill/tree/73adb37611dbaf84d996d01131ab90f711947383/skills/taste-skill)을 고정했다.
설치 수는 스킬 전체 기준이다. Impeccable과 Pixelcore에는 Socket의 gptAnomaly 경고도 있었다.
자동 분석 결과만으로 악성 여부를 단정하지 않는다. 외부 스크립트 실행 전 동작·통신 대상을 확인하고 실제 멤버 데이터나 인증 정보는 전송하지 않는다.

## 그래프와 브라우저

[CloudAI-X Three.js](https://skills.sh/cloudai-x/threejs-skills)에서 아래 8종을 설치한다(각 약 5,600~54,100회).
예제의 Three.js 버전과 렌더러는 실제 `js/render.js`의 CDN 버전 및 WebGL 구성에 맞춘다.

| 작업 | 스킬 이름(`threejs-` 뒤에 붙임) |
|---|---|
| 장면, 카메라, 포인터, 터치 | fundamentals, interaction |
| 노드와 선의 형태·재질 | geometry, materials |
| 이름표, DOM 오버레이 | labels |
| 합성, 블룸, 색공간 | postprocessing, shaders |
| 드로 콜, 메모리, 프레임 병목 | performance |

- [data-visualization](https://skills.sh/anthropics/knowledge-work-plugins/data-visualization)(약 17,800회)은 KPI 비교, 시각적 부호화, 색각 접근성을 검토할 때 참고한다. Python 예제는 배포 앱에 넣지 않는다.
- [playwright-cli](https://skills.sh/microsoft/playwright-cli/playwright-cli)(약 25.4만 회)는 브라우저에서 검색·선택·토글을 재현할 때 쓴다. `npx --yes @playwright/cli@0.1.27 --help`로 사용법을 확인한다. 브라우저 제어 권한과 관련해 Snyk가 High로 표시했다. 개인 계정과 분리한 로컬 검증용 세션에서 사용한다.

## MCP 서버

신뢰한 프로젝트 루트에서 Codex를 열면 [.codex/config.toml](../.codex/config.toml), Claude Code는 [.mcp.json](../.mcp.json)을 사용한다. Codex에서 `codex mcp list`로 등록 상태를 확인한다. 도구 권한과 인증은 각 클라이언트가 관리한다.

- Playwright는 격리된 헤드리스 Chromium에서 WebGL을 사용한다. 새 환경에서는 `npx --yes playwright@1.67.0-alpha-2026-12-17 install chromium`으로 MCP에 대응하는 브라우저를 설치한다. 브라우저 버전도 MCP 업데이트 시 함께 확인한다.
- Context7은 라이브러리 문서 조회용이다. 외부 요청에 프로젝트 데이터나 인증 정보를 넣지 않는다.
- sequential-thinking과 shadcn은 Claude의 기존 등록을 유지한다. Codex에서는 기본 비활성 상태다. 필요한 경우 해당 서버의 `enabled` 값을 바꾼다.

## 환경 점검과 역할

복원 후 `python3 tools/check-agents.py`(Python 3.11 이상)로 스킬 링크·역할 원본·MCP 설정을 비교한다. 외부 스킬의 내용과 버전은 `npx --yes skills@1.13.1 check -p`로 확인한다.

두 도구의 공통 역할은 `code-reviewer`, `ui-markup-specialist`, `development-planner`, `prd-generator`, `prd-validator`다. 역할 본문은 `.claude/agents/dev`와 `.claude/agents/docs`에서 수정하고 `.codex/agents`의 TOML에서 해당 경로를 참조한다. Claude의 윤문 역할은 관련 작업에서만 원본을 참고한다.

| Claude 작업 | Codex에서 요청하는 예 |
|---|---|
| /docs:update-roadmap | `.claude/commands/docs/update-roadmap.md`에 따라 검증한 항목을 반영해 줘 |
| /git:branch, /git:commit, /git:merge, /git:pr | `.claude/commands/git/`의 해당 절차를 지정하고 허용한 Git 작업 범위를 함께 적는다 |
| /node-graph | `$node-graph`로 모바일에서 허브 옆 라벨 겹침을 확인해 줘 |

## 브라우저 검증

Playwright와 axe-core를 저장소 밖의 전용 경로에 설치한다. 위에서 안내한 Chromium이 필요하다.

```sh
npm install --ignore-scripts --no-save --prefix "$HOME/.cache/node-graph-tools" \
  @playwright/cli@0.1.27 playwright@1.67.0-alpha-2026-12-17 axe-core@4.14.1
python3 -m http.server 8000 --bind 127.0.0.1
```

다른 터미널에서 루트의 `node tools/check-graph.mjs 8000`을 실행한다. 앱의 CDN 모듈을 불러오므로 인터넷 연결이 필요하다.

- 1440×900과 390×844에서 실제 WebGL 2 캔버스와 CSS2D 라벨을 검사한다. 공개 시트 요청을 차단해 같은 스냅샷을 사용한다. 모바일은 모션 줄이기와 두 데이터 경로 실패 후 재시도를 함께 확인한다.
- 검색용 조직은 스냅샷의 마키나락스다. 검색 결과 선택, Connections 이동, 라벨·관계 전환, Reset view를 실행한다. 검증용 데이터가 바뀌면 연결이 있는 조직으로 갱신한다.
- 초기 화면은 `test-results/graph-1440.png`, `test-results/graph-390.png`에 덮어쓴다. 커밋 대상에서 제외한다. CSV 행 수 불일치, 접근성 검사 위반, 스크립트 예외, 조작 실패가 있으면 종료 코드가 0이 아니다.
- Live 배지와 실제 GPU 성능은 별도 확인한다. 자동 검사는 직접 수행하는 키보드·스크린 리더 검토를 모두 대체할 수 없다.

## 컨텍스트를 줄이는 순서

아래 항목은 정리 후보로 남겨 두었다. 플러그인·스킬을 삭제하거나 전역 설정을 변경하지 않았다.
디스크 용량과 대화에 들어가는 토큰 수는 다르다. 스킬 목록의 이름·설명, 활성 도구 목록, 실제로 읽는 지침과 실행 결과를 구분해 비교한다.

| 순서 | 후보 | 판단 기준 |
|---|---|---|
| 1 | Claude의 Supabase·Vercel 플러그인, shadcn MCP | 현재 배포는 GitHub Pages이고 DB와 UI 프레임워크가 없다. 이 프로젝트에서 먼저 비활성화를 검토한다. |
| 2 | Claude의 frontend-design·skill-creator·Context7 플러그인, Codex의 Impeccable 플러그인 | 프로젝트 스킬·MCP와 겹친다. 플러그인 전용 훅과 명령이 필요한지 확인한 뒤 한 경로를 고른다. |
| 3 | sequential-thinking MCP, Next.js 전용 nextjs-app-developer·starter-cleaner 역할 | 일반적인 레이더 작업에는 쓰지 않는다. 해당 스택을 쓰는 프로젝트로 한정할 수 있다. |
| 4 | humanize 계열 3개와 윤문 역할, PRD 계열, Pixelcore | 문서나 픽셀 작업이 드물다면 작업별 선택 설치를 고려한다. 한국어 윤문·기획에 쓰는 환경에는 유지한다. |
| 5 | 영상·음악·광고 분석·문서 연동 등 전역 플러그인 | 다른 프로젝트에 미치는 영향이 크다. 별도 작업 프로필에서 먼저 비교하고 사용 빈도에 따라 결정한다. |

비교할 때는 새 세션에서 동일한 그래프 검토 요청을 사용한다. Playwright와 node-graph를 유지하고 후보 한 그룹씩 바꾸며 사용 가능한 도구와 초기 컨텍스트를 확인한다.

## 참고 문서

[Codex 스킬 탐색](https://developers.openai.com/codex/skills/), [프로젝트 MCP](https://developers.openai.com/codex/mcp/), [Codex 사용자 정의 역할](https://developers.openai.com/codex/subagents/), [Claude Code 공통 지침 가져오기](https://code.claude.com/docs/en/memory)를 기준으로 경로를 구성했다. 외부 스킬은 [skills.sh 순위](https://skills.sh/)와 개별 저장소를 함께 확인했다.
