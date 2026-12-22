# 은영환 포트폴리오

웹 퍼블리셔 은영환의 공식 포트폴리오입니다. Nuxt, Vue, TypeScript와 SCSS로 만들고 GitHub Pages에 정적 배포합니다. 한국어와 영어를 지원합니다.

[운영 사이트](https://yheun03.github.io/) | [공개 이력서](RESUME.md) | [최신 릴리스](https://github.com/yheun03/yheun03.github.io/releases/latest)

## 이 저장소의 적용 기준

- 프로젝트 생성과 개발 지침은 [CLAUDE.md](CLAUDE.md)를 따릅니다. 이 포트폴리오는 기존 Nuxt 구조를 유지하며 아래 설정을 적용합니다.
- 모든 자체 Vue 컴포넌트는 `App` 접두사의 PascalCase로 통일합니다. `<script setup lang="ts">`와 Nuxt에 설정된 자동 import를 사용합니다.
- 라우트는 `pages/`, 공통 UI와 레이아웃은 `components/common/`, `components/layout/`에서 관리합니다. 홈 조각은 `components/pages/index/`, 갤러리는 `components/project/portfolio/gallery/`입니다.
- 공통 기능과 콘텐츠 조회는 `composables/core/`, `composables/feature/`, 스타일은 `assets/style/`의 기존 구현을 참고합니다.
- 콘텐츠는 `data/works/`, `i18n/`의 원본에서 수정합니다. 공개 본문은 정적 HTML로 제공하고 검색 정보는 `usePortfolioSeo`에서 관리합니다. 생성 절차와 이미지 설정은 [유지보수](docs/maintenance.md)를 참고합니다.
- 현재 콘텐츠 조회는 기존 `composables/feature/`와 정적 JSON을 사용합니다. 공통 지침의 API 계층은 서버 연동 기능에 적용하며, 기존 콘텐츠를 임시 데이터로 옮기거나 별도 API와 store를 만들지 않습니다.

## 설치와 실행

Node.js는 [.nvmrc](.nvmrc), 의존성과 명령은 [package.json](package.json)을 기준으로 합니다.

```bash
nvm install
nvm use
npm ci
npm run dev
```

## 검사와 배포

분석 ID 없이 검사할 때는 `ANALYTICS_ENABLED=false npm run generate` 후 `npm run check`를 실행합니다.

운영 배포는 [.env.example](.env.example)을 참고해 `.env`를 설정한 뒤 `npm run deploy`를 실행합니다. 정적 빌드와 분석 태그 검사를 거쳐 `gh-pages` 브랜치에 게시합니다. `main` 푸시는 CI 검사이며 배포와 별개입니다.

## 문서

- [작업 지침](CLAUDE.md): Nuxt 4, Node.js 24.19.0과 TypeScript 기반의 개인 프로젝트 구조, 디자인과 빨간 점 로고 명세
- [유지보수](docs/maintenance.md): 콘텐츠, 이미지, 검사와 운영 절차
- [디자인 기준](docs/design-system.md): 토큰, 화면 구성과 반응형

`AGENTS.md`와 `.cursor/rules/project-guide.mdc`는 공통 지침과 이 저장소의 적용 기준으로 연결하는 시작점입니다.
