<template>
    <NuxtLink
        ref="cardRoot"
        :to="to"
        class="gallery-card"
        data-reveal
        @pointerenter="startTilt"
        @pointermove="moveTilt"
        @pointerleave="resetTilt"
        @pointercancel="resetTilt"
    >
        <div class="gallery-card__stage" :class="{ 'gallery-card__stage--empty': isPlaceholderCover }">
            <AppGalleryEmptyCapture v-if="isPlaceholderCover" :description="work.captureNotice" />
            <div v-else class="gallery-card__motion">
                <AppProjectDeviceMockup
                    :priority="priority"
                    :src="coverCapture"
                    :mockup="work.mockup"
                    :device="work.mockup ? undefined : work.captureDevices?.[coverCapture]"
                    :alt="`${work.title} ${t('gallery.captures')}`"
                    :sizes="sizes"
                    :capture-sizes="captureSizes"
                    :scrollable="work.scrollableCover"
                    spread-on-hover
                />
            </div>
        </div>
        <div class="gallery-card__heading">
            <component :is="headingTag" class="gallery-card__title">{{ work.title }}</component>
            <span aria-hidden="true">↗</span>
        </div>
        <p class="gallery-card__role">{{ work.role }}</p>
    </NuxtLink>
</template>

<script setup lang="ts">
import type { WorkCard } from '@data/works';
import { isPlaceholderCapture } from '~/utils/workCapture';

const props = withDefaults(
    defineProps<{
        work: WorkCard;
        priority?: boolean;
        to: string;
        headingTag?: 'h2' | 'h3';
        sizes?: string;
        captureSizes?: string;
    }>(),
    {
        headingTag: 'h2',
        sizes: '(min-width: 641px) 36vw, 70vw',
        captureSizes: '(min-width: 641px) 28vw, 55vw',
    },
);

const coverCapture = computed(() => props.work.captures[0] || '');
const { t } = useLocale();
const isPlaceholderCover = computed(() => isPlaceholderCapture(coverCapture.value));
const cardRoot = ref<{ $el: HTMLElement } | null>(null);
let pointerQuery: MediaQueryList | undefined;
let image: HTMLElement | null = null;
let pointerX = 0;
let pointerY = 0;
let frame = 0;

function startTilt(event: PointerEvent) {
    if (event.pointerType === 'touch' || useReducedEffects()) return;
    const card = cardRoot.value?.$el;
    // 다중 기기의 CSS 펼침은 전체 목업 기울임과 함께 적용하지 않는다.
    if (!card || card.querySelector('.project-mockup--spreadable')) return;
    if (!pointerQuery) {
        pointerQuery = window.matchMedia('(min-width: 641px) and (hover: hover) and (pointer: fine)');
        pointerQuery.addEventListener('change', resetTilt);
    }
    if (!pointerQuery.matches) return;
    image = card.querySelector<HTMLElement>('.gallery-card__motion');
    moveTilt(event);
}

function moveTilt(event: PointerEvent) {
    if (!image || event.pointerType === 'touch') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
        frame = 0;
        const card = cardRoot.value?.$el;
        if (!card || !image) return;
        const rect = card.getBoundingClientRect();
        const x = Math.max(-0.5, Math.min(0.5, (pointerX - rect.left) / rect.width - 0.5));
        const y = Math.max(-0.5, Math.min(0.5, (pointerY - rect.top) / rect.height - 0.5));
        image.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
    });
}

function resetTilt() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (image) image.style.removeProperty('transform');
    image = null;
}

onReducedEffectsChange((reduced) => {
    if (reduced) resetTilt();
});
onBeforeUnmount(() => {
    resetTilt();
    pointerQuery?.removeEventListener('change', resetTilt);
});
</script>
