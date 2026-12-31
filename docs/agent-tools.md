# NODE 작업 환경

Git에서 심볼릭 링크를 지원하는 환경(예: Linux, macOS, WSL)과 Node 22 이상을 사용한다.
저장소 루트에서 다음 명령으로 Claude Code와 Codex의 외부 스킬을 복원한다.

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
