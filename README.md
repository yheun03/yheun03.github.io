# 은영환 포트폴리오

웹 퍼블리셔 은영환의 공식 포트폴리오 사이트입니다. 기업 웹사이트와 업무 시스템의 UI 구현 경험, 개인 프로젝트와 작업 방식을 소개합니다.

- [운영 사이트](https://yheun03.github.io/)
- [실무 프로젝트](https://yheun03.github.io/projects/)
- [개인 프로젝트](https://yheun03.github.io/personal/)
- [공개 이력서](RESUME.md)
- [최신 릴리스](https://github.com/yheun03/yheun03.github.io/releases/latest)

## 사이트 구성

- 홈: 소개, 대표 작업, 협업 기업과 담당 업무
- About: 작업 태도, 성향과 로고 이야기
- Work, Personal: 실무 및 개인 프로젝트 목록, 필터, 담당 역할과 기기별 화면 캡처
- Journey: 경력, 학업, 수상과 활동

한국어와 영어를 지원하며, 공개 본문은 정적 HTML로 생성합니다. 반응형 화면, 키보드 탐색, 모션 감소와 데이터 절약 환경을 고려합니다.

## 운영 환경

2026-12-10 기준으로 확인한 안정 버전을 사용합니다.

- 프레임워크: Nuxt 4.7.1, Vue 3.5.47
- 실행 환경: Node.js 26.15.0 LTS
- 스타일: SCSS, Sass 1.109.0
- 모션: Motion mini 15.0.2, Lenis 1.3.30
- 이미지 처리: Sharp 0.35.6
- 배포: 정적 생성, GitHub Pages

정확한 의존성은 `package.json`과 `package-lock.json`, Node.js 버전은 `.nvmrc`를 기준으로 합니다. CI도 `.nvmrc`를 사용합니다. Node.js의 새 메이저 버전은 정식 지원과 빌드 호환성을 확인한 뒤 도입합니다.

## 실행

저장소를 내려받은 뒤 프로젝트 루트에서 실행합니다.

```bash
nvm install
nvm use
npm ci
npm run dev
```

`npm ci`와 `npm run dev`는 필요한 콘텐츠와 반응형 이미지를 자동으로 준비합니다. 원본을 수정한 뒤 파생 파일만 다시 만들려면 `npm run prepare:assets`를 실행합니다.

## 포트폴리오 콘텐츠 추가

기존 목록과 상세 화면에 프로젝트를 추가할 때는 데이터와 캡처를 갱신합니다.

1. `data/works/ko.json`, `data/works/en.json`에 같은 ID의 프로젝트를 추가합니다. 담당 역할, 기여 범위와 공개 가능한 자료를 기준으로 작성합니다.
2. `assets/images/projects/`의 해당 프로젝트 경로에 `_PC.webp`, `_TB.webp`, `_MO.webp`로 끝나는 WebP 캡처를 넣고, 기존 항목을 참고해 이미지 경로, 대체 설명과 기기 정보를 연결합니다.
3. 대표 캡처가 바뀌면 [프로젝트 캡처 가이드](docs/project-captures.md)에 따라 공유 이미지도 갱신합니다.
4. 빌드와 검사를 실행하고, 목록과 상세, 한국어와 영어, 모바일과 데스크톱 화면을 확인한 뒤 배포합니다.

새 고정 페이지를 만들 때는 `scripts/generate-search-assets.mjs`의 페이지 목록도 갱신합니다. 기존 프로젝트 목록에 추가한 항목은 원본 데이터에서 검색 리소스를 생성합니다. 프로필이나 본문을 검토해 수정한 경우 `data/site-metadata.mjs`의 해당 날짜와 페이지의 구조화 데이터를 함께 확인합니다.

## 소스 구조

- `pages/`: 홈, 소개, 경력, 프로젝트 목록과 상세 라우트
- `components/common/`: 화면과 무관하게 재사용하는 Base UI
- `components/layout/`: 사이트 헤더, 푸터와 레이아웃
- `components/pages/index/`: 홈에서만 사용하는 화면 영역
- `components/project/portfolio/gallery/`: 홈, 실무와 개인 프로젝트 화면이 공유하는 갤러리 부품
- `composables/core/`: 언어 전환, 경로, SEO와 모션 등 사이트 공통 기능
- `composables/feature/`: 프로젝트 콘텐츠 로딩, 목록 필터와 경력 조회 등 화면 기능
- `constants/`: 갤러리 화면별 경로, 문구 키와 필터 타입
- `utils/`: 이미지 메타데이터 검증 등 상태나 Vue 생명주기에 의존하지 않는 공통 처리
- `assets/style/`: 공통 토큰과 SCSS, 화면별 스타일
- `assets/images/`, `assets/icons/`: 이미지와 로고 원본, 출처 및 라이선스
- `data/works/`: 한국어와 영어 프로젝트 원본
- `i18n/`: 문구, 프로필과 경력 데이터 원본
- `scripts/`: 정적 콘텐츠, 반응형 이미지, 검색 리소스 생성과 검사
- `server/routes/content/`: 개발과 서버 렌더링에서 제공하는 콘텐츠 응답
- `public/`: 검색 리소스, 이전 주소 이동 파일과 과거 버전 보관본

`data/messages/`, `public/content/`, `public/assets/media/`는 빌드 시 생성합니다. 직접 수정하지 않습니다. 화면에서는 페이지에 필요한 데이터만 읽고 Nuxt payload를 재사용합니다. 경력과 활동 데이터는 공통 문구에서 분리해 경력 페이지에서만 읽습니다.

화면 전용 조각은 `components/pages/{페이지 경로}/`에 두고, 여러 화면이 쓰는 포트폴리오 부품은 `components/project/portfolio/`에 둡니다. 파일을 옮겨도 기존 컴포넌트 이름을 유지하도록 Nuxt의 `pathPrefix: false` 설정을 사용합니다.

화면은 마크업, 사용자 동작, 문구와 SEO를 담당하고, 기능 composable은 정적 콘텐츠 로딩과 정렬 및 필터 상태를 담당합니다. 데이터 흐름은 `pages 또는 components → composables/feature → public/content`입니다. 외부 업무 API를 사용하지 않으므로 API 계층이나 통신 전용 라이브러리를 추가하지 않습니다. 기존 `useAsyncData` 키와 Nuxt payload 재사용 방식은 유지합니다.

새 화면은 유사한 Vue 파일과 공통 컴포넌트를 먼저 참고합니다. SCSS는 기존 토큰과 BEM 구조를 따르고, 관련 선택자를 `&-modes`, `&--active`처럼 읽기 쉬운 범위에서 묶습니다. 본문 폭은 개별 문단의 고정값보다 주변 레이아웃으로 정합니다. U+00B7 문자는 문구와 코드 설명에 사용하지 않습니다.

## 빌드와 검사

분석 없는 로컬 확인용 빌드입니다.

```bash
ANALYTICS_ENABLED=false npm run generate
npm run check
```

`npm run typecheck`는 Vue 템플릿과 TypeScript를 검사합니다. `npm run check`는 타입 검사와 기존 사이트 검사를 함께 실행합니다. CI도 정적 생성 전에 타입 검사를 실행합니다.

사이트 검사는 생성된 공개 페이지와 리소스를 대상으로 문서 언어, 제목, 본문 영역, 건너뛰기 링크, 이미지 경로와 대체 텍스트, canonical, 공유 정보, 구조화 데이터와 원본 콘텐츠 일치를 확인합니다. 이전 버전 보관본의 텍스트 리소스도 금지 문자 검사에 포함합니다.

자동 검사를 통과한 뒤 화면 크기별 레이아웃, 키보드 조작, 한국어와 영어 전환을 브라우저에서 확인합니다. 세부 절차는 [유지보수와 검증](docs/maintenance.md)을 참고합니다.

## 배포

`.env.example`을 `.env`로 복사하고 공개 서비스 ID와 검색 인증값을 입력합니다. `.env`는 Git에 포함하지 않습니다.

- `NUXT_PUBLIC_GOOGLE_TAG_MANAGER_ID`: GTM 컨테이너 ID
- `NUXT_PUBLIC_NAVER_ANALYTICS_ID`: 네이버 애널리틱스 ID
- `NUXT_PUBLIC_GOOGLE_SITE_VERIFICATION`: Google Search Console 인증값

```bash
npm run deploy
```

배포 명령은 분석 태그를 포함한 빌드와 검사를 마친 뒤 `.output/public/`을 `gh-pages` 브랜치에 올립니다. 운영 빌드에 필요한 GTM과 네이버 ID가 없으면 중단합니다. GA4는 GTM에서 관리하며 사이트에 중복 설치하지 않습니다. CI에서도 같은 빌드와 분석 태그 검사를 실행합니다.

GitHub Pages의 배포 소스는 `gh-pages` 브랜치의 루트입니다. 정적 파일을 그대로 제공하도록 `.nojekyll`을 포함합니다. `main`에 푸시하면 CI에서 빌드와 검사를 실행하며, 실제 사이트 배포는 `npm run deploy`로 진행합니다.

배포 후 실제 사이트와 GitHub Pages 배포 작업의 성공 여부를 확인합니다. 검색 리소스는 `sitemap-index.xml`, `sitemap.xml`, `rss.xml`을 확인하고, Search Console의 제출 접수와 실제 처리 성공을 구분합니다. 자세한 확인 절차는 [검색과 운영 확인](docs/maintenance.md#검색과-운영-확인)에 정리했습니다.

## 릴리스 기준

사이트 배포와 GitHub 릴리스는 별도로 관리합니다. **프로젝트 데이터, 이미지, 문구만 추가하거나 고칠 때는 커밋과 배포로 처리하고 매번 릴리스를 만들지 않습니다.**

다음과 같이 운영 기준이 달라지는 변경은 검증과 배포를 마친 뒤 릴리스로 남깁니다.

- 사이트 전반의 디자인이나 탐색 구조 개편
- 주요 화면 또는 공통 기능 추가
- Nuxt, Node.js 등 운영 환경의 주요 갱신
- 배포, 검색, 접근성 등 운영 방식의 중요한 변경

태그는 기존 형식인 `v.연도.회차.패치`를 이어 사용합니다. 예를 들어 `v.2026.3.0`은 2026년 세 번째 기준 릴리스이며, 해당 기준의 후속 수정은 `v.2026.3.1`로 기록할 수 있습니다. 릴리스 제목에는 공개 날짜를 표기하고, 본문에는 사용자에게 달라진 점, 운영 환경과 검증 결과를 적습니다. npm 배포용 패키지가 아니므로 `package.json`의 버전과 릴리스 태그를 매번 함께 올리지 않습니다.

## 문서와 보관본

- [유지보수와 검증](docs/maintenance.md)
- [디자인 시스템](docs/design-system.md)
- [프로젝트 캡처와 기기 목업](docs/project-captures.md)
- [로고 기준](docs/logo-guidelines.md)
- [소셜 공유 이미지](docs/og-images.md)

2025 버전은 `public/ver.2025/`, 2026 초기 버전은 `public/ver.2026/`에 보관합니다. 보관본은 일반 빌드에서 다시 렌더링하지 않으며, 출처는 `public/ver.2026/archive.json`에 기록합니다. 현재 화면 정리 과정에서 보관본의 콘텐츠나 외부 라이선스를 임의로 바꾸지 않습니다.

현재 포트폴리오는 Nuxt 4를 사용합니다. 과거 실무와 개인 프로젝트에 기재된 Nuxt 3는 당시 사용한 기술 이력입니다. 기존 루트의 `pages/`, `components/`, `assets/` 구조는 `srcDir` 설정으로 유지합니다.

공통 서체는 자체 호스팅한 Pretendard Variable입니다. 문자 범위별 WOFF2 서브셋과 `font-display: optional`을 사용하고, 제목과 기본 문자가 포함된 91번 서브셋만 먼저 요청합니다. 폰트가 늦게 도착하면 해당 페이지에서는 기기 폰트를 유지해 글꼴이 뒤늦게 바뀌는 현상을 막습니다. Save-Data, 느린 연결 또는 데이터 절약 설정을 감지한 첫 로딩에서는 기기 폰트를 사용해 웹폰트 다운로드와 사전 요청을 생략합니다. 운영체제의 글자 렌더링 차이는 남을 수 있습니다.

홈의 로고 인트로는 같은 브라우저에서 방문자 기기 날짜 기준 하루 첫 방문에만 표시합니다. 메인 주소에 `?intro`를 붙이면 방문 기록을 변경하지 않고 인트로를 테스트할 수 있습니다. 테스트에서는 폰트가 이미 준비되어도 약 1초간 재생하고, 클릭이나 스크롤 시 바로 종료합니다. 모션 감소와 데이터 절약 설정은 테스트에서도 유지합니다.

`overrides`의 `tar`와 `minimatch`는 Nuxt 빌드 도구가 사용하는 간접 의존성의 보안 패치입니다. Nuxt를 다시 갱신할 때 `npm audit`와 정적 빌드를 확인하고, 상위 패키지에서 수정 버전을 제공하면 이 재정의를 제거합니다.
