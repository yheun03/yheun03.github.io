# 포트폴리오 유지보수

설치와 배포 명령은 [README](../README.md), 공통 작성 규칙은 [작업 지침](../CLAUDE.md), 화면 구성은 [디자인 기준](design-system.md)을 참고합니다.

## 콘텐츠와 생성 파일

프로젝트는 `data/works/ko.json`, `en.json`, 문구와 경력은 `i18n/`에서 수정합니다. 한영 프로젝트 ID, 캡처 경로와 기기 설정을 맞춥니다. 요약과 대표 작업, 이전 및 다음 프로젝트는 `data/work-summaries.mjs`에서 관리합니다.

`npm run prepare:assets`는 공통 문구 `data/messages/`, 정적 콘텐츠 `public/content/`, 반응형 이미지 `public/assets/media/`, 이미지 크기 목록과 검색 리소스를 생성합니다. 이 파일들은 직접 수정하지 않습니다. 새 고정 페이지는 `scripts/generate-search-assets.mjs`에도 등록합니다.

외부 서비스 저장소명을 변경할 때는 한영 데이터의 `links`를 함께 갱신합니다. 포트폴리오 상세의 `id`와 정규 URL은 기존 주소를 유지하며, 표시 이름을 변경하면 OG 이미지와 검색 리소스도 다시 생성합니다.

## 캡처와 기기 목업

- 원본은 `assets/images/projects/{프로젝트}/captures/`에 WebP로 저장하고 한영 데이터의 `captures`, `captureLabels`, `captureDevices`, `mockup`을 함께 갱신합니다.
- 실제 작업 범위를 보여주는 공개 가능한 화면을 고릅니다. 인증 뒤 화면이나 미공개 자료를 추정하지 않고 비식별 처리와 공개 제한 안내를 유지합니다. 예시 데이터와 전체 페이지 캡처는 캡션에서 구분합니다.
- 기본 CSS 뷰포트는 PC 1280 × 800, 태블릿 세로 1024 × 1366, 태블릿 가로 1366 × 1024, 모바일 440 × 956입니다. PC 배치가 더 넓은 구간에서 나오는 SK하이닉스는 1440 × 900을 사용합니다.
- 이미지와 폰트, 지도와 등장 효과의 표시가 끝난 뒤 최상단 한 화면을 저장합니다. 전체 페이지는 필요한 경우에만 별도로 추가합니다. 캡처를 기기 비율에 맞춰 자르거나 늘리지 않습니다.
- 파일명 접미사 `_PC`, `_TB`, `_MO`로 기기를 구분합니다. 세로로 긴 PC 캡처를 모바일로 추정하지 않습니다. 태블릿의 가로형과 세로형 프레임만 이미지 비율로 선택합니다.
- 카드와 상세 상단은 `mockup`의 다중 기기를 함께 표시합니다. 개별 갤러리는 파일명 접미사를 우선하고 기존 파일은 `captureDevices`, `mockup` 연결 순으로 확인합니다.
- 미공개 화면의 `placeholder.svg`와 합성된 `archive-thumbnails/`는 개별 기기 캡처가 아닙니다. 기기 정보가 없는 일반 파일명은 데스크톱으로 표시합니다.
- 목업은 [AppProjectDeviceMockup](../components/project/portfolio/gallery/AppProjectDeviceMockup.vue)에서 관리합니다. 고정 PC 목업은 생성된 상단 미리보기, 상세 스크롤과 원본 보기는 전체 캡처를 사용합니다.
- 프레임과 화면 좌표의 원본은 해당 컴포넌트와 `assets/images/devices/`입니다. 프레임 픽셀 크기를 CSS 뷰포트로 사용하지 않습니다. 출처와 MIT 라이선스는 `assets/images/devices/LICENSE.txt`에 보관합니다.

파일명만 바꾸면 OG 이미지를 재생성하지 않습니다. 대표 화면 내용이 바뀌면 아래 생성 명령도 실행합니다. `check:site`는 캡처와 기기의 일치, 파일 존재를 검사합니다. 브라우저에서는 목록과 상세의 기기, 캡션, 원본 열기와 내부 스크롤을 확인합니다.

## OG 이미지와 로고

OG 이미지는 `assets/images/common/og/`의 1200 × 630 JPG이며 결과도 Git에 포함합니다. 대표 캡처, 공유 제목이나 기술이 바뀌면 다시 생성합니다.

- 메인: `node scripts/generate-home-og-image.mjs`
- 고정 페이지와 프로젝트 상세: `node scripts/generate-og-images.mjs`
- 프로젝트 상세만: 위 명령에 `--details-only` 사용

고정 페이지는 `{페이지}.jpg`, 상세는 `career-{id}.jpg`, `personal-{id}.jpg`입니다. 메인과 고정 페이지는 Apple SD Gothic Neo가 설치된 macOS에서 생성합니다. 일러스트 원본 `sources/`는 편집용이며 운영 배포에서 제외합니다. 전체 결과는 [OG 미리보기](https://yheun03.github.io/og-preview/)에서 확인합니다.

공유 정보는 `usePortfolioSeo`에서 설정합니다. 상세 본문은 선택 언어를 따르고 공유 제목, 설명과 이미지 대체 텍스트는 한국어를 유지합니다. 캡처가 없는 프로젝트는 정보만 표시하며 공개 범위를 바꾸지 않습니다.

로고 원본은 [logo-eun.svg](../assets/icons/logo-eun.svg), 파비콘은 [favicon-eun.svg](../assets/icons/favicon-eun.svg)입니다. 좌표와 색상은 SVG를 기준으로 하고 비율을 유지합니다. 워드마크 변경 시 `pages/about.vue`의 인라인 SVG를 맞추고, 파비콘 변경 시 ICO와 Apple Touch 아이콘도 확인합니다. 표시 크기는 `assets/style/layout/`에서 관리합니다.

## 검증과 성능

정적 빌드 후 `npm run check`를 실행합니다. 운영 분석을 포함하면 `npm run check:site -- --analytics`도 확인합니다. 검사는 공개 페이지의 검색 메타, 접근성 기본 구조, 한영 콘텐츠와 이미지 연결을 확인합니다.

브라우저에서는 한영 전환, 화면 크기별 가로 넘침, 목록 필터와 정렬, 상세 이미지와 뒤로 가기, 키보드 포커스, 콘솔 오류와 깨진 이미지를 확인합니다.

성능은 같은 빌드와 화면, 압축 방식과 네트워크 조건으로 비교합니다. 초기 요청과 전체 산출물 크기는 구분합니다. 폰트는 자체 호스팅한 Pretendard 서브셋과 `font-display: optional`을 사용하고, 공통 레이아웃 CSS는 HTML에 포함합니다. 분석 스크립트는 로드 후 유휴 시간 또는 사용자 입력 시 한 번 시작합니다.

홈 인트로는 방문자 날짜 기준 하루 첫 방문에 표시하며 `/?intro`로 미리 봅니다. 조건과 타임아웃은 `assets/scripts/home-intro.js`, 검증은 `scripts/check-home-intro.mjs`를 기준으로 합니다. 선택적 모션, 이미지 전환과 스크롤의 조건은 해당 composable과 컴포넌트를 확인합니다.

## 검색과 운영

- 배포 후 실제 도메인에서 새 HTML과 리소스 응답을 확인합니다. 로컬 검사 통과를 검색 색인이나 분석 이벤트 수신 성공으로 보고하지 않습니다.
- Search Console은 `https://yheun03.github.io/` URL 접두사 속성에 `sitemap-index.xml`을 제출합니다. 색인은 `sitemap.xml`을 참조합니다. 파일명 뒤에 `/`를 붙이지 않습니다.
- 수집 실패 시 HTTP 200, XML 형식과 도메인, 중복 URL과 리다이렉트, 실제 URL 테스트를 순서대로 확인합니다. 제출 접수와 최종 처리 성공을 구분합니다.
- 2026-12-10에는 사이트맵 HTTP와 실제 URL 테스트가 정상이었지만 보고서는 읽기 실패를 표시했습니다. 색인 파일 추가만으로 처리 성공을 단정하지 않습니다.
- GA4는 GTM에서 관리합니다. `mailto:` 클릭은 문의 시작이며 이메일 발송 완료가 아닙니다. GitHub Pages 응답 헤더는 `_headers` 파일로 설정할 수 없습니다.

## 릴리스와 보존 자료

일반 콘텐츠 수정은 커밋과 배포로 처리합니다. 디자인과 탐색 구조, 공통 기능이나 운영 방식이 크게 바뀌면 검증과 배포 후 기존 `v.연도.회차.패치` 형식으로 릴리스를 남깁니다. 본문에는 변경 내용과 검증 결과를 적고 `package.json` 버전은 매번 함께 올리지 않습니다.

`public/ver.2025/`, `public/ver.2026/` 보관본과 이미지 출처, 외부 라이선스는 임의로 바꾸지 않습니다. 보관본 출처는 `public/ver.2026/archive.json`에 있습니다. 기존 `/projects/infra/`와 `/portfolio/projects/infra/`는 프레임워크 상세로 연결합니다.

확인이 필요한 정보: `RESUME.md`의 고등학교 졸업월은 2021.02, Journey 원본은 2021.01입니다. 본인 확인 후 함께 수정합니다. 의존성 갱신 시 `.nvmrc`와 CI 환경, 보안 패치용 `overrides`의 필요성을 확인합니다.
