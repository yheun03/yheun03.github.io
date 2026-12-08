<template>
    <NuxtLink
        ref="cardRoot"
        :to="to"
        class="gallery-card"
        data-reveal
        @pointerenter="initMotion"
    >
        <div class="gallery-card__stage" :class="{ 'gallery-card__stage--empty': isPlaceholderCover }">
            <GalleryEmptyCapture v-if="isPlaceholderCover" :description="work.captureNotice" />
            <div v-else class="gallery-card__motion">
                <ProjectDeviceMockup
                    :priority="priority"
                    :src="coverCapture"
                    :mockup="work.mockup"
                    :device="work.captureDevices?.[coverCapture]"
                    :alt="`${work.title} ${t('gallery.captures')}`"
                    :sizes="sizes"
                    :capture-sizes="captureSizes"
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
import { isPlaceholderCapture } from '~/composables/gallery/useGallery';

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
let dispose: (() => void) | undefined;
let unmounted = false;

let loading = false;

// Create tilt only for a card the user actually points at; scrolling uses page motion.
async function initMotion(event: PointerEvent) {
    if (event.pointerType === 'touch' || unmounted || loading || dispose || useReducedEffects()) return;
    if (!window.matchMedia('(min-width: 641px) and (hover: hover) and (pointer: fine)').matches) return;
    // 다중 기기는 CSS로 펼치므로 전체 목업의 기울임과 GSAP 로딩을 생략한다.
    if (cardRoot.value?.$el.querySelector('.project-mockup--spreadable')) return;
    loading = true;
    try {
        const { gsap } = await import('gsap');
        const card = cardRoot.value?.$el;
        if (unmounted || !card || useReducedEffects()) return;
        const media = gsap.matchMedia();
        media.add('(min-width: 641px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
            if (useReducedEffects()) return;
            const image = card.querySelector('.gallery-card__motion');
            if (!image) return;
            gsap.set(image, { transformPerspective: 900 });
            const rotateX = gsap.quickTo(image, 'rotationX', { duration: 0.4, ease: 'power3.out' });
            const rotateY = gsap.quickTo(image, 'rotationY', { duration: 0.4, ease: 'power3.out' });
            let frame = 0;
            let pointerX = event.clientX;
            let pointerY = event.clientY;
            const update = () => {
                frame = 0;
                const rect = card.getBoundingClientRect();
                const x = gsap.utils.clamp(-0.5, 0.5, (pointerX - rect.left) / rect.width - 0.5);
                const y = gsap.utils.clamp(-0.5, 0.5, (pointerY - rect.top) / rect.height - 0.5);
                rotateX(-y * 5);
                rotateY(x * 5);
            };
            const move = (event: PointerEvent) => {
                if (event.pointerType === 'touch') return;
                pointerX = event.clientX;
                pointerY = event.clientY;
                if (!frame) frame = requestAnimationFrame(update);
            };
            const reset = () => {
                cancelAnimationFrame(frame);
                frame = 0;
                rotateX(0);
                rotateY(0);
            };
            card.addEventListener('pointermove', move);
            card.addEventListener('pointerleave', reset);
            card.addEventListener('pointercancel', reset);
            if (card.matches(':hover')) update();
            return () => {
                cancelAnimationFrame(frame);
                card.removeEventListener('pointermove', move);
                card.removeEventListener('pointerleave', reset);
                card.removeEventListener('pointercancel', reset);
            };
        });
        dispose = () => media.revert();
    } catch {
        // Keep the link usable when the optional motion chunk cannot load.
    } finally {
        loading = false;
    }
}

onReducedEffectsChange((reduced) => {
    if (reduced) {
        dispose?.();
        dispose = undefined;
    }
});

onBeforeUnmount(() => {
    unmounted = true;
    dispose?.();
});
</script>
