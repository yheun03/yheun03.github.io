<template>
    <div ref="layoutRoot" class="app-layout" :class="{ 'app-layout--home': home }" @dragstart.capture="preventImageDrag">
        <AppIntro v-if="home" />
        <a class="skip-link" href="#main-content" @click="focusMainContent">{{ t('a11y.skipToContent') }}</a>
        <AppHeader />
        <main id="main-content" ref="pageRoot" class="portfolio-page" :class="{ 'portfolio-page--home': home }" tabindex="-1">
            <slot />
        </main>
        <AppFooter />
    </div>
</template>

<script setup lang="ts">
defineProps<{
    home?: boolean;
}>();

const { t } = useLocale();
const pageRoot = ref<HTMLElement | null>(null);

const layoutRoot = ref<HTMLElement | null>(null);

usePageMotion(layoutRoot);

function preventImageDrag(event: DragEvent) {
    const target = event.target;
    if (target instanceof Element && (target.matches('img') || target.closest('a')?.querySelector('img'))) event.preventDefault();
}

function focusMainContent(event: MouseEvent) {
    event.preventDefault();
    pageRoot.value?.focus({ preventScroll: false });
}
</script>

<style lang="scss">
// 공통 화면 스타일은 레이아웃과 함께 정적 HTML에 포함한다.
@use '~/assets/style/main';
</style>
