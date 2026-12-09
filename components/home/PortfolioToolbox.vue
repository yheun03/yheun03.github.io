<template>
    <section id="approach" class="home-approach home-section" aria-labelledby="approach-title">
        <div class="home-approach__heading" data-reveal>
            <h2 id="approach-title" class="home-title">What I do</h2>
        </div>
        <div
            ref="showcase"
            class="home-approach__showcase"
            :class="{ 'home-approach__showcase--interactive': interactive }"
            data-reveal
        >
            <div
                ref="preview"
                class="home-approach__preview"
                :class="[`home-approach__preview--${activeImage.shape}`, { 'is-ready': previewReady }]"
            >
                <BaseMediaImage
                    v-for="index in previewApproaches"
                    :key="approachImages[index].src"
                    :src="resolveAppPath(approachImages[index].src)"
                    :alt="copy(approachImages[index].altKo, approachImages[index].altEn)"
                    :class="{ 'is-active': displayedApproach === index }"
                    :data-preview-index="index"
                    :aria-hidden="displayedApproach !== index"
                    :eager="interactive && index !== 0"
                    @load="showPreview(index, $event.target as HTMLImageElement)"
                    sizes="(min-width: 641px) 25vw, 90vw"
                />
            </div>
            <ul
                class="home-approach__list"
                role="list"
                @pointerenter="enterPreview"
                @pointermove="movePreview"
                @pointerleave="leavePreview"
                @pointercancel="leavePreview"
            >
                <li
                    v-for="(item, index) in approaches"
                    :key="item.title"
                    class="home-approach__item"
                    :class="{ 'home-approach__item--active': interactive && activeApproach === index }"
                    @pointerenter="previewApproach($event, index)"
                >
                    <BaseMediaImage
                        class="home-approach__image"
                        :src="resolveAppPath(approachImages[index].src)"
                        :alt="copy(approachImages[index].altKo, approachImages[index].altEn)"
                        sizes="(min-width: 641px) 45vw, 90vw"
                    />
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.description }}</p>
                </li>
            </ul>
        </div>
    </section>
</template>

<script setup lang="ts">
const { locale } = useLocale();
const { resolveAppPath } = useAppPath();
const copy = (ko: string, en: string) => (locale.value === 'ko' ? ko : en);
const activeApproach = ref(0);
const displayedApproach = ref(0);
const previewApproaches = ref([0]);
const approachImages = [
    {
        src: '/assets/images/capabilities/publishing.webp',
        altKo: '코드 에디터에서 웹 코드를 작성하는 화면',
        altEn: 'Web code in an editor',
        shape: 'wide',
    },
    {
        src: '/assets/images/capabilities/ui-development.webp',
        altKo: '모바일 UI 흐름을 종이에 설계하는 모습',
        altEn: 'Sketching mobile UI flows',
        shape: 'square',
    },
    {
        src: '/assets/images/capabilities/design-system.webp',
        altKo: '색상 견본과 눈금자를 활용한 디자인 기준 정리',
        altEn: 'Color swatches and tools for design standards',
        shape: 'wide',
    },
    {
        src: '/assets/images/capabilities/collaboration.webp',
        altKo: '팀이 함께 작업 내용을 정리하는 모습',
        altEn: 'A team planning work together',
        shape: 'square',
    },
];
const showcase = ref<HTMLElement | null>(null);
const preview = ref<HTMLElement | null>(null);
const interactive = ref(false);
let hoverMedia: MediaQueryList | undefined;
let resizeObserver: ResizeObserver | undefined;
let pointerInside = false;
let pointerX = 0;
let pointerY = 0;
let pointerFrame = 0;
let unmounted = false;
const activeImage = computed(() => approachImages[displayedApproach.value]);
const previewReady = ref(false);
onMounted(() => {
    const image = preview.value?.querySelector('img');
    if (image?.complete && image.naturalWidth) void showPreview(0, image);
});

async function showPreview(index: number, image: HTMLImageElement) {
    try {
        await image.decode();
    } catch {
        return;
    }
    if (unmounted || !image.isConnected) return;
    if (activeApproach.value === index) displayedApproach.value = index;
    if (displayedApproach.value === index) previewReady.value = true;
}

// 미리보기 이동은 transform만 갱신하고 보간은 CSS에 맡긴다.
onMotionReady(() => {
    if (unmounted || !('ResizeObserver' in window)) return;
    hoverMedia = window.matchMedia('(min-width: 641px) and (hover: hover) and (pointer: fine)');
    hoverMedia.addEventListener('change', updateInteractive);
    updateInteractive();
});
onReducedEffectsChange(updateInteractive);

function updateInteractive() {
    const enabled = !unmounted && Boolean(hoverMedia?.matches) && !useReducedEffects();
    if (enabled === interactive.value || !showcase.value || !preview.value) return;
    cancelPreviewFrame();
    interactive.value = enabled;
    if (enabled) {
        updatePreview(true);
        resizeObserver = new ResizeObserver(() => updatePreview(true));
        resizeObserver.observe(showcase.value);
    } else {
        resizeObserver?.disconnect();
        pointerInside = false;
        preview.value.style.removeProperty('transform');
    }
}

function updatePreview(snap = false) {
    if (unmounted || !interactive.value || !showcase.value || !preview.value) return;
    const bounds = showcase.value.getBoundingClientRect();
    const image = preview.value;
    // The list's text starts at 36%; reserve a gap so the image cannot cover it.
    const maxX = Math.max(0, bounds.width * 0.36 - image.offsetWidth - 16);
    const maxY = Math.max(0, bounds.height - image.offsetHeight);
    const x = pointerInside ? Math.min(1, Math.max(0, (pointerX - bounds.left) / bounds.width)) * maxX : Math.min(maxX, bounds.width * 0.07);
    const y = pointerInside ? Math.min(maxY, Math.max(0, pointerY - bounds.top - image.offsetHeight / 2)) : 0;
    if (snap) image.style.transition = 'none';
    image.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (snap) {
        // 초기화와 크기 변경은 애니메이션 없이 새 위치에 바로 맞춘다.
        void image.offsetWidth;
        image.style.removeProperty('transition');
    }
}

function cancelPreviewFrame() {
    cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
}

function enterPreview(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    pointerInside = true;
    movePreview(event);
}

function movePreview(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (unmounted || !interactive.value || pointerFrame) return;
    // 같은 프레임의 이동 이벤트는 마지막 좌표로 한 번만 처리한다.
    pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        updatePreview();
    });
}

function leavePreview() {
    cancelPreviewFrame();
    pointerInside = false;
    updatePreview();
}

onBeforeUnmount(() => {
    unmounted = true;
    cancelPreviewFrame();
    hoverMedia?.removeEventListener('change', updateInteractive);
    resizeObserver?.disconnect();
});

function previewApproach(event: PointerEvent, index: number) {
    if (!interactive.value || useReducedEffects() || !['mouse', 'pen'].includes(event.pointerType)) return;
    if (!previewApproaches.value.includes(index)) previewApproaches.value.push(index);
    activeApproach.value = index;
    const image = preview.value?.querySelector<HTMLImageElement>(`img[data-preview-index="${index}"]`);
    if (image?.complete && image.naturalWidth) void showPreview(index, image);
}
const approaches = computed(() => [
    {
        title: 'Web Publishing',
        description: copy(
            'HTML과 SCSS로 디자인 시안을 구현합니다. PC와 모바일의 화면 크기에 맞춰 레이아웃을 조정합니다.',
            'Precise HTML and SCSS implementation, with responsive layouts that preserve the intent of the design.',
        ),
    },
    {
        title: 'UI Development',
        description: copy(
            'Vue로 입력 폼, 데이터 그리드, 모달을 구현하고 조회와 편집 등 화면 동작을 연결합니다.',
            'Vue components connect state and interaction, turning complex workflows into clear interfaces.',
        ),
    },
    {
        title: 'Design Systems',
        description: copy(
            '디자인 토큰과 공통 컴포넌트로 반복 작업을 줄이고, 여러 화면에 일관된 기준을 적용합니다.',
            'Design tokens and shared components reduce repetitive work and bring consistency across screens.',
        ),
    },
    {
        title: 'Documentation & Collaboration',
        description: copy(
            '컴포넌트 사용 방법, 작업 규칙, 예제 코드를 문서로 정리하고 팀원에게 공유합니다.',
            'Practical documentation and clear conventions help the next person build with confidence.',
        ),
    },
]);
</script>
