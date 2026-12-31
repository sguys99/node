# NODE 공통 작업 지침

Codex와 Claude Code가 함께 쓰는 지침이다. 응답·문서·주석은 한국어로 작성한다.
정식 명칭은 `NODE - Network Of Domain Experts`다.

## 먼저 확인할 것

- GitHub Pages가 main 루트를 그대로 배포한다. HTML·CSS·바닐라 ES 모듈·HTTPS CDN을 유지한다. 앱에 빌드 단계, package.json, 프레임워크, 서버, DB, 비밀 키를 추가하지 않는다. 개발 도구는 저장소 밖에 설치한다.
- 파일 위치와 실행법은 [README](README.md), 동작과 검증은 [구현 가이드](docs/architecture.md), 요구사항은 [PRD](docs/PRD.md)를 필요한 부분만 읽는다. [개발 계획](docs/plan.md)은 구현 이력이다. 관련 항목을 검증한 뒤 체크한다.
- 데이터는 공개 시트 → `data/snapshot.csv` → 오류·재시도 순이다. PapaParse와 11개 열을 유지한다. 번호 1은 고정 허브, 협업 시점은 처음 알게 된 연도다. 화면에는 나이 대신 경력을 표시한다. 스냅샷은 수동으로 갱신한다.

## 화면과 그래프

- 변경 전에 [DESIGN.md](DESIGN.md)의 관련 절과 `css/tokens.css`를 확인한다. 외부 스킬의 예제보다 프로젝트 제약을 우선한다. JS도 CSS 변수를 읽는다. 새 인라인 hex, 라이트 모드, 드롭 섀도, 본문 액센트 그린을 쓰지 않는다.
- 어두운 Command HUD와 레이더 원반을 유지한다. 일반 노드는 무발광 Blip, 블룸은 허브 후광에만 쓴다. 고정 크기 CSS2D 라벨과 충돌 처리, 선택 강조, 모션 줄이기를 보존한다. 자동 회전·노드 드래그는 끈다. 우측 설정은 영어로 표기한다.
- 모델은 `js/graph.js`, 배치는 `js/layout.js`, 렌더링은 `js/render.js`에서 출발한다. 기준 연도는 `js/normalize.js`의 BASE_YEAR를 재사용한다.

## 검증과 Git

- Node 22 이상에서 루트의 `node --test`를 실행한다. 화면 변경은 `python3 -m http.server 8000 --bind 127.0.0.1`로 열어 데스크톱·모바일에서 렌더, 검색, 상세 이동, 토글, Reset view, 콘솔을 확인한다. 목표는 초기 렌더 3초 이내와 인터랙션 60fps다.
- 커밋과 푸시는 각각 사용자가 명시한 범위에서만 한다. 단계별 요청이면 작은 작업마다 검증하고 관련 파일만 스테이징해 커밋·푸시한다. 메시지는 이모지 코드와 한글 요약을 쓴다. 강제 푸시, hard reset, 일괄 삭제를 피하고 기존 사용자 변경을 보존한다.

## 스킬과 작업 절차

그래프 작업은 `node-graph`를 우선 참고한다. 설치·복원과 브라우저 진단은 [작업 환경 안내](docs/agent-tools.md)에 있다. 환경 변경 후 `python3 tools/check-agents.py`로 연결을 확인한다.

- 공통 스킬 원본은 `.agents/skills/<이름>/SKILL.md`에 두고 `.claude/skills/<이름>`은 상대 링크로 유지한다. 요청과 관련된 스킬만 읽는다.
- Codex에서 Claude의 전용 명령이 필요하면 `.claude/commands/git/` 또는 `.claude/commands/docs/`에서 해당 Markdown 절차를 읽어 적용한다. 역할 설명은 `.claude/agents/`를 참고한다. 도구 이름·권한·모델 설정은 각 환경에서 지원하는 방식으로 처리한다.
