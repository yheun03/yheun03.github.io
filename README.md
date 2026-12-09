# 은영환 포트폴리오

HTML, SCSS와 Vue로 구현한 웹 퍼블리셔 은영환의 개인 포트폴리오입니다.

- [사이트](https://yheun03.github.io/)
- [공개 이력서](RESUME.md)
- [디자인 시스템](docs/design-system.md)

홈에서 소개와 대표 작업을 확인하고, 실무 프로젝트와 개인 프로젝트의 상세 화면에서 담당 역할, 사용 기술과 캡처를 볼 수 있습니다. 경력, 학업과 수상 및 활동은 Journey 페이지에 정리했습니다.

## 실행

Node.js 26 LTS를 사용합니다. 정확한 실행 버전은 `.nvmrc`에 기록하며 CI도 같은 파일을 참조합니다. 사이트는 Nuxt 4.7.1, Vue 3와 Sass로 구성하고, 선택적 모션에는 Motion mini와 Lenis를 사용하며 정적 빌드를 GitHub Pages에 배포합니다.

```bash
nvm install
nvm use
npm ci
npm run dev
```

`npm ci`와 `npm run dev`는 필요한 콘텐츠와 반응형 이미지를 자동으로 준비합니다. 원본을 수정한 뒤 파생 파일만 다시 만들려면 `npm run prepare:assets`를 실행합니다.

## 소스 구조

- `pages/`: 홈, 소개, 경력, 프로젝트 목록과 상세 라우트
- `components/`: 화면 영역, 레이아웃과 공통 UI
- `composables/`: 언어 전환, SEO, 이미지와 모션 처리
- `assets/style/`: 공통 토큰과 SCSS, 화면별 스타일
- `assets/images/`, `assets/icons/`: 이미지와 로고 원본, 출처 및 라이선스
- `data/works/`: 한국어와 영어 프로젝트 원본
- `i18n/`: 문구, 프로필과 경력 데이터 원본
- `scripts/`: 정적 콘텐츠, 반응형 이미지, 검색 리소스 생성과 검사
- `server/routes/content/`: 개발과 서버 렌더링에서 제공하는 콘텐츠 응답
- `public/`: 검색 리소스, 이전 주소 이동 파일과 과거 버전 보관본

`data/messages/`, `public/content/`, `public/assets/media/`는 빌드 시 생성합니다. 직접 수정하지 않습니다. 화면에서는 페이지에 필요한 데이터만 읽고 Nuxt payload를 재사용합니다. 경력과 활동 데이터는 공통 문구에서 분리해 경력 페이지에서만 읽습니다.

새 화면은 유사한 Vue 파일과 공통 컴포넌트를 먼저 참고합니다. SCSS는 기존 토큰과 BEM 구조를 따르고, 관련 선택자를 `&-modes`, `&--active`처럼 읽기 쉬운 범위에서 묶습니다. 본문 폭은 개별 문단의 고정값보다 주변 레이아웃으로 정합니다. U+00B7 문자는 문구와 코드 설명에 사용하지 않습니다.

## 빌드와 검사

분석 없는 로컬 확인용 빌드입니다.

```bash
ANALYTICS_ENABLED=false npm run generate
npm run check:site
```

검사는 생성된 공개 페이지와 리소스를 대상으로 문서 언어, 제목, 본문 영역, 건너뛰기 링크, 이미지 경로와 대체 텍스트, canonical, 공유 정보, 구조화 데이터와 원본 콘텐츠 일치를 확인합니다. 이전 버전 보관본의 텍스트 리소스도 금지 문자 검사에 포함합니다.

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

GitHub Pages의 배포 소스는 `gh-pages` 브랜치의 루트입니다. 정적 파일을 그대로 제공하도록 `.nojekyll`을 포함합니다. 배포 후 `sitemap.xml`과 `rss.xml`의 접근 및 검색 도구의 수집 상태를 확인합니다.

## 문서와 보관본

- [유지보수와 검증](docs/maintenance.md)
- [프로젝트 캡처와 기기 목업](docs/project-captures.md)
- [로고 기준](docs/logo-guidelines.md)
- [소셜 공유 이미지](docs/og-images.md)

2025 버전은 `public/ver.2025/`, 2026 초기 버전은 `public/ver.2026/`에 보관합니다. 보관본은 일반 빌드에서 다시 렌더링하지 않으며, 출처는 `public/ver.2026/archive.json`에 기록합니다. 현재 화면 정리 과정에서 보관본의 콘텐츠나 외부 라이선스를 임의로 바꾸지 않습니다.

현재 포트폴리오는 Nuxt 4를 사용합니다. 과거 실무와 개인 프로젝트에 기재된 Nuxt 3는 당시 사용한 기술 이력입니다. 기존 루트의 `pages/`, `components/`, `assets/` 구조는 `srcDir` 설정으로 유지합니다.

공통 서체는 자체 호스팅한 Pretendard Variable입니다. 문자 범위별 WOFF2 서브셋과 `font-display: optional`을 사용하고, 제목과 기본 문자가 포함된 91번 서브셋만 먼저 요청합니다. 폰트가 늦게 도착하면 해당 페이지에서는 기기 폰트를 유지해 글꼴이 뒤늦게 바뀌는 현상을 막습니다. Save-Data, 느린 연결 또는 데이터 절약 설정을 감지한 첫 로딩에서는 기기 폰트를 사용해 웹폰트 다운로드와 사전 요청을 생략합니다. 운영체제의 글자 렌더링 차이는 남을 수 있습니다.

홈의 로고 인트로는 같은 브라우저에서 방문자 기기 날짜 기준 하루 첫 방문에만 표시합니다. 메인 주소에 `?intro`를 붙이면 방문 기록을 변경하지 않고 인트로를 테스트할 수 있습니다. 테스트에서는 폰트가 이미 준비되어도 약 1초간 재생하고, 클릭이나 스크롤 시 바로 종료합니다. 모션 감소와 데이터 절약 설정은 테스트에서도 유지합니다.

`overrides`의 `tar`와 `minimatch`는 Nuxt 빌드 도구가 사용하는 간접 의존성의 보안 패치입니다. Nuxt를 다시 갱신할 때 `npm audit`와 정적 빌드를 확인하고, 상위 패키지에서 수정 버전을 제공하면 이 재정의를 제거합니다.
