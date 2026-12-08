<template>
    <AppLayout>
        <article class="design-system" aria-labelledby="design-system-title">
            <BaseLink class="base-text-link" href="/personal/">← {{ t('gallery.backToPersonalList') }}</BaseLink>
            <header class="page-heading">
                <div>
                    <p class="design-system__eyebrow">2027 PORTFOLIO / DESIGN SYSTEM</p>
                    <h1 id="design-system-title">{{ work!.title }}</h1>
                </div>
                <p>{{ work!.introduction }}</p>
            </header>
            <nav class="design-system__nav" :aria-label="copy.contents">
                <a v-for="(label, index) in copy.sections" :key="label" class="base-text-link" :href="`#${sectionIds[index]}`">0{{ index + 1 }} / {{ label }}</a>
            </nav>

            <section id="typography" class="design-system__section" aria-labelledby="typography-title">
                <header>
                    <p class="design-system__eyebrow">01 / TYPOGRAPHY</p>
                    <h2 id="typography-title">{{ copy.sections[0] }}</h2>
                    <p>{{ copy.typeIntro }}</p>
                </header>
                <div>
                    <dl class="design-system__type-list">
                        <div v-for="item in typeScale" :key="item.token" class="design-system__type-row">
                            <dt><span>{{ item.label }}</span><code>{{ item.token }}</code></dt>
                            <dd :class="`design-system__sample--${item.key}`">{{ item.sample }}</dd>
                        </div>
                    </dl>
                    <p class="design-system__note">{{ copy.typeNote }}</p>
                </div>
            </section>

            <section id="colors" class="design-system__section" aria-labelledby="colors-title">
                <header>
                    <p class="design-system__eyebrow">02 / COLOR</p>
                    <h2 id="colors-title">{{ copy.sections[1] }}</h2>
                    <p>{{ copy.colorIntro }}</p>
                </header>
                <ul class="design-system__colors" role="list">
                    <li v-for="color in colors" :key="color.token">
                        <span class="design-system__swatch" :style="{ background: `var(${color.token})` }" aria-hidden="true"></span>
                        <h3>{{ color.label }}</h3>
                        <code>{{ color.token }}</code>
                        <p>{{ color.value }}</p>
                    </li>
                </ul>
            </section>

            <section id="layout" class="design-system__section" aria-labelledby="layout-title">
                <header>
                    <p class="design-system__eyebrow">03 / SPACE &amp; LAYOUT</p>
                    <h2 id="layout-title">{{ copy.sections[2] }}</h2>
                    <p>{{ copy.layoutIntro }}</p>
                </header>
                <dl class="design-system__rules">
                    <div v-for="rule in copy.layoutRules" :key="rule[0]">
                        <dt>{{ rule[0] }}</dt>
                        <dd>{{ rule[1] }}</dd>
                    </div>
                    <div v-for="token in spacing" :key="token">
                        <dt><code>{{ token }}</code></dt>
                        <dd><span class="design-system__space" :style="{ width: `var(${token})` }" aria-hidden="true"></span></dd>
                    </div>
                </dl>
            </section>

            <section id="interface" class="design-system__section" aria-labelledby="interface-title">
                <header>
                    <p class="design-system__eyebrow">04 / INTERFACE</p>
                    <h2 id="interface-title">{{ copy.sections[3] }}</h2>
                    <p>{{ copy.uiIntro }}</p>
                </header>
                <div>
                    <dl class="design-system__rules">
                        <div v-for="rule in copy.actionRules" :key="rule[0]">
                            <dt>{{ rule[0] }}</dt>
                            <dd>{{ rule[1] }}</dd>
                        </div>
                    </dl>
                    <div class="design-system__examples">
                        <div>
                            <h3>{{ copy.ctaExample }}</h3>
                            <div class="design-system__actions">
                                <BaseButton href="/projects/" :label="copy.primary" />
                                <BaseButton href="/about/" :label="copy.secondary" variant="ghost" />
                            </div>
                        </div>
                        <div>
                            <h3>{{ copy.linkExample }}</h3>
                            <BaseLink class="base-text-link" href="/journey/">{{ copy.textLink }} <span aria-hidden="true">↗</span></BaseLink>
                        </div>
                        <div>
                            <h3>{{ copy.controlExample }}</h3>
                            <div class="design-system__actions" role="group" :aria-label="copy.controlExample">
                                <BaseButton
                                    v-for="(label, index) in copy.controlOptions"
                                    :key="index"
                                    :label="label"
                                    variant="ghost"
                                    :aria-pressed="selectedControl === index"
                                    @click="selectedControl = index"
                                />
                            </div>
                            <p class="design-system__control-status" role="status">{{ copy.selectedLabel }}: {{ copy.controlOptions[selectedControl] }}</p>
                        </div>
                        <div>
                            <h3>{{ copy.chipExample }}</h3>
                            <BaseChipList :items="['Vue 3', 'SCSS', 'HTML']" />
                        </div>
                    </div>
                    <p class="design-system__note">{{ copy.uiNote }}</p>
                    <div class="design-system__inverse">
                        <h3>{{ copy.inverseTitle }}</h3>
                        <p>{{ copy.inverseBody }}</p>
                    </div>
                </div>
            </section>

            <section id="performance" class="design-system__section" aria-labelledby="performance-title">
                <header>
                    <p class="design-system__eyebrow">05 / PERFORMANCE</p>
                    <h2 id="performance-title">{{ copy.sections[4] }}</h2>
                    <p>{{ copy.performanceIntro }}</p>
                </header>
                <ol class="design-system__principles">
                    <li v-for="rule in copy.performanceRules" :key="rule[0]">
                        <h3>{{ rule[0] }}</h3>
                        <p>{{ rule[1] }}</p>
                    </li>
                </ol>
            </section>
            <footer class="design-system__footer">
                <p>{{ copy.applied }}</p>
                <div class="design-system__actions">
                    <BaseLink v-for="link in copy.pages" :key="link[0]" class="base-text-link" :href="link[1]">{{ link[0] }} ↗</BaseLink>
                </div>
            </footer>
        </article>
    </AppLayout>
</template>

<script setup lang="ts">
const { t, locale } = useLocale();
const { data: work, error } = await useGalleryRouteWork('personal', 'portfolio-2027-design-system');
if (error.value || !work.value) throw createError({ statusCode: 404, statusMessage: 'Project not found' });
const sectionIds = ['typography', 'colors', 'layout', 'interface', 'performance'];
const spacing = ['--space-3', '--space-6', '--space-fluid-md', '--block-gap', '--section-gap'];
const selectedControl = ref(0);
const copy = computed(() => locale.value === 'ko' ? {
    contents: '디자인 시스템 목차',
    sections: ['읽는 순서가 보이는 글자', '역할이 분명한 색상', '여백으로 나누는 구조', '일관된 공통 UI', '저데이터 환경을 위한 기준'],
    typeIntro: '큰 제목에서 본문과 보조 정보까지, 크기와 행간으로 읽는 순서를 만듭니다. 아래 견본은 실제 페이지와 같은 CSS 변수를 사용합니다.',
    typeNote: '페이지 제목은 42~80px, 본문은 기본 16~18px, 보조 정보는 모바일 14px부터 시작합니다. 넓은 화면에서는 가독성을 위해 커집니다. 본문 행간은 1.8, 모바일은 1.72입니다. 제목은 기본 굵기 400, 메인 히어로는 500으로 여백과 크기를 강조합니다. 메인의 주요 섹션 제목은 페이지 제목 크기를 공유합니다. 한글과 영문은 자체 호스팅한 Pretendard Variable로 통일합니다. 문자 범위별 서브셋과 font-display: swap을 사용하며, 저데이터 연결에서는 기기 폰트로 표시합니다.',
    colorIntro: '밝은 바탕과 짙은 글자로 내용을 우선하고 파란색으로 이동과 강조를 표현합니다. 빨간색은 로고의 작은 포인트에 사용합니다.',
    layoutIntro: '같은 간격 토큰으로 섹션, 내용 묶음, 요소 사이의 리듬을 맞춥니다. 구분선은 내용을 나누고 장식은 줄입니다.',
    layoutRules: [['페이지 여백', '콘텐츠 폭의 5%를 좌우 여백으로 사용합니다.'], ['섹션 간격', '화면에 따라 약 60~120px로 조절합니다.'], ['반응형', '공통 기준 768px, 1024px와 페이지 구성 전환 640px를 사용합니다. 좁은 화면에서는 주요 2열 구성을 1열로 바꿉니다.'], ['모서리', '편집형 섹션은 직각으로, 기존 버튼과 칩은 공통 컴포넌트의 모서리 규칙을 사용합니다.']],
    uiIntro: '테두리는 위치나 취향이 아니라 요소의 역할로 결정합니다. 같은 역할에는 같은 스타일을 사용하고, 기존 공통 컴포넌트로 구현합니다.',
    actionRules: [
        ['01 / 주요 행동', '사용자가 먼저 선택하기를 바라는 행동은 채운 버튼으로 표시합니다. 하나의 행동 그룹에서는 하나만 사용합니다.'],
        ['02 / 보조 행동', '같은 행동 그룹 안에서 주요 행동 대신 선택할 수 있는 대안만 외곽선 버튼으로 표시합니다. 단독 페이지 이동에는 사용하지 않습니다.'],
        ['03 / 텍스트 링크', '목차, 목록 복귀, 다른 페이지, 연락처는 테두리 없이 표시합니다. 마우스를 올리거나 키보드 포커스가 있을 때만 밑줄로 강조합니다. 헤더 메뉴와 언어 전환도 무테두리로 통일합니다. 현재 메뉴는 밑줄, 현재 언어는 굵기로 표시합니다.'],
        ['04 / 상태 컨트롤', '필터, 정렬, 보기 전환은 조작 영역을 알 수 있도록 외곽선을 사용합니다. 선택 상태는 채움과 선택 표시로, 키보드 포커스는 별도의 윤곽선으로 구분합니다.'],
    ],
    primary: '회사 프로젝트 보기', secondary: '어바웃 보기',
    ctaExample: '주요 행동과 대안', linkExample: '페이지 이동', textLink: '내 이력 보기',
    controlExample: '선택 상태 예시', controlOptions: ['목록 보기', '격자 보기'], selectedLabel: '선택됨', chipExample: '정보 태그',
    uiNote: '섹션과 목록 사이의 구분선은 내용을 나누는 선이며 클릭 요소의 테두리와는 별개입니다. 정보 태그는 클릭하거나 선택하는 컨트롤이 아닙니다. 키보드 포커스는 파란색 윤곽선으로 표시하고 터치 영역은 최소 44px를 기준으로 합니다.',
    inverseTitle: '어두운 면에서도 같은 계층', inverseBody: '어바웃의 가치관과 이력의 주요 활동 영역은 밝은 제목, 보조 본문, 구분선의 반전 토큰을 함께 사용합니다.',
    performanceIntro: '다운로드를 기다리느라 글을 읽지 못하는 상황을 줄이는 것이 기준입니다. 실제 속도는 기기와 네트워크에 따라 달라집니다.',
    performanceRules: [['HTML부터 읽기', '정적 생성한 HTML에 제목과 본문을 포함해 JavaScript 실행 전에도 내용을 표시합니다.'], ['본문을 먼저 표시하는 폰트', '기기 폰트로 먼저 표시한 뒤 필요한 문자 범위의 Pretendard 서브셋만 받습니다. 저데이터 연결에서는 웹폰트 요청을 생략합니다. 견본은 이미지 대신 HTML과 CSS로 구성합니다.'], ['필요한 리소스만 요청', '링크의 자동 미리 가져오기를 끄고, 이미지는 반응형 크기와 지연 로딩을 사용합니다. 첫 화면의 우선 이미지만 먼저 요청합니다.'], ['저데이터 환경에서는 효과 축소', 'Save-Data, 느린 연결, 동작 줄이기 설정을 감지하면 장식 모션을 생략합니다. Network Information API가 없는 브라우저에서도 정적 HTML과 기기 폰트의 폴백은 그대로 적용됩니다.']],
    applied: '같은 시스템이 적용된 페이지', pages: [['메인', '/'], ['어바웃', '/about/'], ['회사 프로젝트', '/projects/'], ['개인 프로젝트', '/personal/'], ['내 이력', '/journey/']],
} : {
    contents: 'Design system contents', sections: ['Typography with hierarchy', 'Color with purpose', 'Space and structure', 'Shared interface', 'Designed for limited data'],
    typeIntro: 'Size and line height establish a reading order. These live specimens use the same CSS variables as the portfolio pages.',
    typeNote: 'Page titles range from 42 to 80px. Body text starts at 16 to 18px and mobile metadata at 14px, scaling up for wide screens. Body line height is 1.8, or 1.72 on mobile. Editorial headings use weight 400, and the home hero uses 500. Prominent home section headings share the page-title scale. Korean and Latin text share self-hosted Pretendard Variable, using unicode-range subsets and font-display: swap. Data-saving connections use device fonts.',
    colorIntro: 'Light surfaces and dark text prioritize content. Blue signals actions and emphasis; red is reserved for the small logo accent.',
    layoutIntro: 'Shared spacing tokens establish a rhythm between sections and content groups. Thin rules separate content with minimal decoration.',
    layoutRules: [['Page padding', '5% of the content width on either side.'], ['Section spacing', 'Approximately 60 to 120px, adapting to the viewport.'], ['Responsive layout', 'Shared breakpoints at 768px and 1024px, with page composition changes at 640px. Main two-column sections stack on small screens.'], ['Corners', 'Editorial sections use square corners; shared buttons and chips retain their component rules.']],
    uiIntro: 'Borders follow an element’s role, rather than its position or decoration. The same role uses the same style through existing shared components.',
    actionRules: [
        ['01 / Primary action', 'Use a filled button for the action users should notice first. Each action group has at most one primary action.'],
        ['02 / Secondary action', 'Use an outlined button only for an alternative next to a primary action in the same group. Do not use it for standalone navigation.'],
        ['03 / Text link', 'Contents, back-to-list navigation, other pages and contact details have no border. Underlines appear only on hover or keyboard focus. Header navigation and language switching also remain borderless. The current page uses an underline, and the current language uses bold text.'],
        ['04 / State control', 'Filters, sorting and view switches use outlines to identify the interactive area. Filled styling and selection indicators show the selected state; a separate outline marks keyboard focus.'],
    ],
    primary: 'View company projects', secondary: 'About me',
    ctaExample: 'Primary action and alternative', linkExample: 'Page navigation', textLink: 'View my journey',
    controlExample: 'Selection state example', controlOptions: ['List view', 'Grid view'], selectedLabel: 'Selected', chipExample: 'Information tags',
    uiNote: 'Section and list dividers separate content and are independent of interactive borders. Information tags are not clickable or selectable controls. Blue outlines mark keyboard focus, with a 44px minimum touch target.',
    inverseTitle: 'The same hierarchy on dark surfaces', inverseBody: 'About and journey sections share inverse tokens for headings, supporting text and dividers.',
    performanceIntro: 'Content should remain readable while resources are loading. Actual speed depends on the device and connection.',
    performanceRules: [['Read HTML first', 'Prerendered HTML includes headings and body text before JavaScript executes.'], ['Show text before fonts arrive', 'Device fonts display first, followed by the required Pretendard subsets. Data-saving connections skip webfont requests. Live specimens use HTML and CSS instead of images.'], ['Request resources when needed', 'Automatic link prefetching is disabled. Responsive images load lazily, with priority reserved for initial viewport images.'], ['Reduce optional effects', 'Save-Data, slow connections and reduced-motion preferences disable decorative motion. Static HTML and device fonts also work without the Network Information API.']],
    applied: 'Pages using this system', pages: [['Home', '/'], ['About', '/about/'], ['Company projects', '/projects/'], ['Personal projects', '/personal/'], ['Journey', '/journey/']],
});
const typeScale = computed(() => [
    { key: 'hero', label: 'Hero / H1', token: '--font-size-hero', sample: 'Aa' },
    { key: 'page', label: 'Page / Feature title', token: '--page-title-size', sample: 'Design system' },
    { key: 'section', label: 'Section / H2', token: '--font-size-display-5', sample: locale.value === 'ko' ? '읽기 쉬운 화면의 기준' : 'A clear visual language' },
    { key: 'title', label: 'Content / H3', token: '--font-size-title-1', sample: locale.value === 'ko' ? '내용을 나누는 작은 제목' : 'A title for each content group' },
    { key: 'body', label: 'Body', token: '--font-size-body-1', sample: locale.value === 'ko' ? '정보의 순서와 여백을 맞춰 자연스럽게 읽히는 화면을 만듭니다.' : 'A clear reading order and considered spacing make content easy to follow.' },
    { key: 'caption', label: 'Caption / Metadata', token: '--font-size-xs', sample: '2027 Portfolio / Vue 3 / SCSS' },
]);
const colors = [
    { label: 'Background', token: '--color-bg', value: '#F5F5F5' },
    { label: 'Surface', token: '--color-surface', value: '#FFFFFF' },
    { label: 'Surface strong', token: '--color-surface-strong', value: '#E5E8EB' },
    { label: 'Heading', token: '--color-text-heading', value: '#191919' },
    { label: 'Body', token: '--color-text', value: '#191919' },
    { label: 'Muted', token: '--color-text-muted', value: '#626262' },
    { label: 'Primary', token: '--color-primary', value: '#2354D8' },
    { label: 'Accent', token: '--color-accent', value: '#FF4500' },
    { label: 'Control border', token: '--color-control-border', value: '#858585' },
    { label: 'Divider', token: '--color-divider', value: '#BFC7D1' },
];
usePortfolioSeo(() => ({
    title: work.value!.title,
    description: work.value!.introduction,
    path: '/personal/portfolio-2027-design-system/',
    locale: locale.value,
    type: 'article',
    keywords: [work.value!.title, ...work.value!.tech],
    image: '/assets/images/common/og/personal.jpg',
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: work.value!.title,
    mainEntity: {
        '@type': 'CreativeWork',
        '@id': `${getPortfolioAbsoluteUrl('/personal/portfolio-2027-design-system/')}#project`,
        url: getPortfolioAbsoluteUrl('/personal/portfolio-2027-design-system/'),
        name: work.value!.title,
        description: work.value!.introduction,
        author: { '@id': 'https://yheun03.github.io/#person' },
        mainEntityOfPage: { '@id': `${getPortfolioAbsoluteUrl('/personal/portfolio-2027-design-system/')}#webpage` },
        inLanguage: locale.value,
        isAccessibleForFree: true,
        genre: work.value!.type,
        keywords: work.value!.tech.join(', '),
    },
    breadcrumbs: [
        { name: t('footer.homeLink'), path: '/' },
        { name: t('gallery.personalTitle'), path: '/personal/' },
        { name: work.value!.title, path: '/personal/portfolio-2027-design-system/' },
    ],
}));
</script>

<style lang="scss" src="~/assets/style/pages/_design-system.scss"></style>
