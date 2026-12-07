<template>
    <section id="approach" class="home-approach home-section" aria-labelledby="approach-title">
        <div class="home-approach__heading" data-reveal="stagger">
            <h2 id="approach-title" class="home-title">What I do</h2>
            <p>{{ copy('화면 구현부터 공통화와 운영까지 담당합니다.', 'From screen implementation to shared components and maintenance.') }}</p>
        </div>
        <div
            ref="showcase"
            class="home-approach__showcase"
            :class="{ 'home-approach__showcase--interactive': interactive }"
            data-reveal="up"
        >
            <div
                ref="preview"
                class="home-approach__preview"
                :class="[`home-approach__preview--${approachImages[visibleImage].shape}`, { 'is-ready': loadedImages.has(visibleImage) }]"
            >
                <BaseMediaImage
                    v-for="(image, index) in approachImages"
                    :key="image.src"
                    :src="resolveAppPath(image.src)"
                    :alt="copy(image.altKo, image.altEn)"
                    :class="{ 'is-active': visibleImage === index }"
                    :aria-hidden="visibleImage !== index"
                    @load="markLoaded(index)"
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
                    :class="{ 'home-approach__item--active': activeApproach === index }"
                    @pointerenter="previewApproach($event, index)"
                >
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
let moveX: ((value: number, start?: number) => void) | undefined;
let moveY: ((value: number, start?: number) => void) | undefined;
let pointerInside = false;
let pointerX = 0;
let pointerY = 0;
let dispose: (() => void) | undefined;
let unmounted = false;
const loadedImages = reactive(new Set<number>());
const visibleImage = ref(0);

async function markLoaded(index: number) {
    const image = preview.value?.querySelectorAll('img')[index];
    if (!image?.complete || !image.naturalWidth) return;
    await image.decode().catch(() => {});
    loadedImages.add(index);
    if (index === activeApproach.value || !loadedImages.has(visibleImage.value)) visibleImage.value = index;
}
onMounted(() => {
    preview.value?.querySelectorAll('img').forEach((image, index) => {
        if (image.complete && image.naturalWidth) markLoaded(index);
    });
});
watch(activeApproach, (index) => {
    if (loadedImages.has(index)) visibleImage.value = index;
});

// Reuse the deferred GSAP setup and keep the preview inside the image column.
onMotionReady(async () => {
    if (unmounted || useReducedEffects() || !window.matchMedia('(min-width: 641px) and (hover: hover) and (pointer: fine)').matches) return;
    try {
        const { gsap } = await import('gsap');
        if (unmounted || !showcase.value || !preview.value || useReducedEffects()) return;
        const media = gsap.matchMedia();
        media.add('(min-width: 641px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
            if (useReducedEffects()) return;
            const image = preview.value!;
            gsap.set(image, { x: showcase.value!.clientWidth * 0.07, y: 0 });
            moveX = gsap.quickTo(image, 'x', { duration: 0.4, ease: 'power3.out' });
            moveY = gsap.quickTo(image, 'y', { duration: 0.4, ease: 'power3.out' });
            interactive.value = true;
            updatePreview(true);
            const resizeObserver = new ResizeObserver(() => updatePreview(true));
            resizeObserver.observe(showcase.value!);
            return () => {
                resizeObserver.disconnect();
                interactive.value = false;
                moveX = undefined;
                moveY = undefined;
            };
        });
        dispose = () => media.revert();
    } catch {
        // A failed decorative chunk must leave the static preview usable.
    }
});

onReducedEffectsChange((reduced) => {
    if (reduced) dispose?.();
});

function updatePreview(snap = false) {
    if (!interactive.value || !showcase.value || !preview.value) return;
    const bounds = showcase.value.getBoundingClientRect();
    const image = preview.value;
    // The list's text starts at 36%; reserve a gap so the image cannot cover it.
    const maxX = Math.max(0, bounds.width * 0.36 - image.offsetWidth - 16);
    const maxY = Math.max(0, bounds.height - image.offsetHeight);
    const x = pointerInside ? Math.min(1, Math.max(0, (pointerX - bounds.left) / bounds.width)) * maxX : Math.min(maxX, bounds.width * 0.07);
    const y = pointerInside ? Math.min(maxY, Math.max(0, pointerY - bounds.top - image.offsetHeight / 2)) : 0;
    moveX?.(x, snap ? x : undefined);
    moveY?.(y, snap ? y : undefined);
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
    updatePreview();
}

function leavePreview() {
    pointerInside = false;
    updatePreview();
}

onBeforeUnmount(() => {
    unmounted = true;
    dispose?.();
});

function previewApproach(event: PointerEvent, index: number) {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') activeApproach.value = index;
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
