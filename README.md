# 은영환 포트폴리오

웹 퍼블리셔 은영환의 공식 포트폴리오입니다. Nuxt, Vue, TypeScript와 SCSS로 만들고 GitHub Pages에 정적 배포합니다. 한국어와 영어를 지원합니다.

[운영 사이트](https://yheun03.github.io/) | [공개 이력서](RESUME.md) | [최신 릴리스](https://github.com/yheun03/yheun03.github.io/releases/latest)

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

- [작업 지침](CLAUDE.md): 코드 작성 원칙, App 컴포넌트 명명과 소스 위치
- [유지보수](docs/maintenance.md): 콘텐츠, 이미지, 검사와 운영 절차
- [디자인 기준](docs/design-system.md): 토큰, 화면 구성과 반응형

`AGENTS.md`와 `.cursor/rules/project-guide.mdc`는 작업 지침으로 연결하는 시작점입니다. 규칙은 `CLAUDE.md` 한 곳에서 관리합니다.
