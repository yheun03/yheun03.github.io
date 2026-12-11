<template>
    <NuxtRouteAnnouncer :atomic="true" />
    <NuxtPage />
</template>

<script setup lang="ts">
import primaryFontUrl from '@fontsource-variable/pretendard/files/pretendard-91-wght-normal.woff2?url';

// 제목과 기본 문자의 서브셋만 먼저 요청하고 데이터 절약 설정은 유지한다.
useHead({
    script: [
        {
            key: 'primary-font-preload',
            innerHTML: `if(!document.documentElement.hasAttribute('data-system-fonts')){const link=document.createElement('link');link.rel='preload';link.as='font';link.type='font/woff2';link.crossOrigin='anonymous';link.href=${JSON.stringify(primaryFontUrl)};document.head.append(link);}`,
            tagPriority: 'high',
        },
    ],
});

const { initLocale } = useLocale();
useSmoothScroll();

onReducedEffectsChange((reduced) => {
    document.documentElement.classList.toggle('reduce-effects', reduced);
});

onMounted(async () => {
    try {
        await initLocale();
    } catch {
        document.documentElement.lang = 'ko';
    }
});
</script>
