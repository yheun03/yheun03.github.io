<template>
    <img
        draggable="false"
        :src="imageSrc"
        :srcset="srcset"
        :sizes="srcset ? imageSizes : undefined"
        :alt="alt"
        :width="width ?? (thumbnailSrc ? 224 : image?.width)"
        :height="height ?? (thumbnailSrc ? 126 : image?.height)"
        :loading="priority || eager ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : 'auto'"
        decoding="async"
    />
</template>

<script setup lang="ts">
import { responsiveWidths } from '@data/responsive-widths.mjs';

const props = withDefaults(
    defineProps<{
        src: string;
        alt: string;
        width?: number;
        height?: number;
        sizes?: string;
        priority?: boolean;
        preload?: boolean;
        eager?: boolean;
        responsive?: boolean;
        thumbnail?: boolean;
        preview?: boolean;
    }>(),
    { sizes: '(min-width: 1024px) 45vw, 90vw', priority: false, preload: true, eager: false, responsive: true, thumbnail: false, preview: false },
);

const image = computed(() => {
    const info = getMediaImage(props.src);
    if (!info || !props.preview || !props.responsive || props.thumbnail) return info;
    return { ...info, base: `${info.base}-preview`, height: Math.min(info.height, Math.round(info.width / 1.6)) };
});
const thumbnailSrc = computed(() =>
    props.thumbnail && image.value ? `${image.value.base}-thumb.webp` : undefined,
);
const sources = computed(() => {
    const info = image.value;
    if (!props.responsive || thumbnailSrc.value || !info) return [];
    return responsiveWidths(info.width).map((width: number) => ({ width, src: `${info.base}-${width}.webp` }));
});
const imageSizes = computed(() => (props.priority || props.eager ? props.sizes : `auto, ${props.sizes}`));
const imageSrc = computed(() => thumbnailSrc.value ?? sources.value.at(-1)?.src ?? props.src);
const srcset = computed(() => sources.value.map(({ src, width }) => `${src} ${width}w`).join(', ') || undefined);
// The preload uses the same candidates as the image so the browser issues one request.
if (import.meta.server && props.priority && props.preload && srcset.value) {
    useHead({
        link: [
            {
                rel: 'preload',
                as: 'image',
                imagesrcset: srcset.value,
                imagesizes: imageSizes.value,
                fetchpriority: 'high',
            },
        ],
    });
}
</script>
