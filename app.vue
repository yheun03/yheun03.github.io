<template>
    <NuxtRouteAnnouncer :atomic="true" />
    <NuxtPage />
</template>

<script setup lang="ts">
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
