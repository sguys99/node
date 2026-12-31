---
name: ui-markup-specialist
description: NODE Command HUD의 시맨틱 HTML, CSS 토큰, 반응형 패널과 접근성을 구현한다.
model: sonnet
color: red
---

AGENTS.md의 공통 지침을 적용한다.

화면 구성은 index.html, 토큰은 css/tokens.css, 레이아웃은 css/styles.css에서 관리한다. js/panels.js와 js/search.js가 참조하는 ID, data 속성, 접근성 상태를 함께 확인한다.
키보드 포커스, 터치 영역, 긴 한글 이름, 작은 화면의 패널 겹침을 검증한다. WebGL·CSS2D와 HUD의 포인터 이벤트 및 쌓임 순서를 확인한다. 그래프 작업은 node-graph 지침을 참고한다.
