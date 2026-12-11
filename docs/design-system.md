# 포트폴리오 디자인 기준

수치와 예제의 원본은 [화면형 디자인 시스템](../pages/personal/portfolio-2027-design-system.vue)과 SCSS입니다. 이 문서에는 화면을 수정할 때 필요한 선택 기준만 정리합니다. 공통 작성 규칙은 [작업 지침](../CLAUDE.md)을 따릅니다.

## 기준 소스

- [타이포와 간격](../assets/style/abstracts/_tokens.scss), [색상](../assets/style/abstracts/_theme.scss), [변수와 mixin](../assets/style/abstracts/_mixins.scss)
- [레이아웃](../assets/style/layout/_shell.scss), [페이지 제목](../assets/style/base/_sections.scss), [버튼과 링크](../assets/style/base/_buttons.scss)
- [홈 스타일](../assets/style/home.scss), [홈 반응형](../assets/style/home/_responsive.scss)

루트 토큰보다 페이지나 컴포넌트의 재정의가 우선할 수 있으므로 실제 적용값을 확인합니다. 토큰이나 공통 UI를 바꾸면 화면형 디자인 시스템도 함께 확인합니다.

## 시각 기준

- 큰 타이포와 여백으로 읽는 순서를 만듭니다. 제목의 굵기보다 크기와 배치를 먼저 조절합니다.
- 밝은 회색 바탕과 짙은 본문, 행동과 선택의 파랑, 로고와 마침표의 빨강을 유지합니다. 색상만으로 상태를 전달하지 않습니다.
- 기본 서체는 Pretendard Variable, 코드는 `--font-mono`입니다. 글자 크기, 굵기와 간격은 해당 토큰을 사용합니다.
- 장식 번호, 반복 제목과 포괄적인 소개보다 실제 프로젝트 이름, 담당 역할과 조작 안내를 표시합니다.
- 주요 행동은 `AppButton`의 `primary`, 보조 행동은 `ghost`를 사용합니다. 일반 페이지 이동은 `AppLink`와 `.base-text-link`를 우선합니다.
- 테두리는 조작 영역과 콘텐츠 구획을 구분할 때 사용합니다. 칩은 정보 분류용이며 버튼 역할을 부여하지 않습니다.

## 화면 구성

- 홈: Hero, About, Clients & Collaborators, Selected work, What I do, How I work 순서입니다. 경력 수치는 Hero에서 한 번 표시합니다.
- 대표 작업의 순서는 [featuredIds](../data/work-summaries.mjs)에서 관리합니다. 넓은 화면은 7:5와 5:7 배치를 번갈아 쓰고, 태블릿은 균등 2열, 모바일은 앞의 4개를 한 열로 표시합니다.
- What I do는 데스크톱에서 설명과 이미지 미리보기를 연결하고, 터치 화면에서는 항목별 이미지를 함께 표시합니다. 새 이미지의 디코딩이 끝날 때까지 기존 이미지를 유지합니다.
- GNB는 Work, Personal, About, Journey 순서입니다. 현재 경로는 `aria-current`와 시각적 상태로 전달하고 연락처와 언어 선택은 별도 영역에 둡니다.
- 목록과 상세는 공통 갤러리를 사용합니다. 기기별 캡처와 목업 연결은 [유지보수](maintenance.md#캡처와-기기-목업)를 참고합니다.

## 반응형과 효과

- 공통 토큰 구간은 모바일 767px 이하, 태블릿 768~1023px, 데스크톱 1024px 이상입니다.
- 홈 구성은 640px과 1000px, 헤더는 900px에서 전환합니다. 기존 전환점을 임의로 하나로 합치지 않습니다.
- 좁은 화면과 확대 상태에서는 줄바꿈, 한 열 배치와 가로 넘침을 확인합니다. 모바일과 터치 환경에서 호버를 필수 탐색 수단으로 사용하지 않습니다.
- 첫 화면은 등장 모션을 기다리지 않습니다. 모션과 Lenis의 조건은 [useReducedEffects](../composables/core/useReducedEffects.ts), [usePageMotion](../composables/core/usePageMotion.ts), [useSmoothScroll](../composables/core/useSmoothScroll.ts)를 기준으로 합니다.
