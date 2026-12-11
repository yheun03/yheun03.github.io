<template>
    <div class="app-intro" aria-hidden="true">
        <span class="app-intro__logo">
            <img draggable="false" :src="resolveAppPath('/assets/icons/logo-eun.svg')" width="240" height="98" alt="" />
            <span class="app-intro__dot"></span>
        </span>
    </div>
</template>

<script setup lang="ts">
import homeIntroScript from '~/assets/scripts/home-intro.js?raw';

const { resolveAppPath } = useAppPath();

// 정적 HTML의 head와 클라이언트 홈 진입에서 같은 초기화 코드를 사용한다.
useHead({ script: [{ key: 'home-intro', innerHTML: homeIntroScript, tagPriority: 'critical' }] });

onBeforeUnmount(() => {
    document.documentElement.removeAttribute('data-home-intro');
});
</script>

<style lang="scss" scoped>
.app-intro {
    position: fixed;
    inset: 0;
    z-index: 900;
    display: none;
    place-items: center;
    background: var(--color-bg, #f5f5f5);
    opacity: 1;
    transition: opacity 0.16s ease;

    &__logo {
        position: relative;
        display: block;
        width: clamp(144px, 24vw, 240px);
        aspect-ratio: 240 / 98;
        animation: intro-logo-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;

        img {
            display: block;
            width: 100%;
            height: auto;
            // 원본 SVG의 점은 가리고 같은 위치에 브랜드 색상의 점을 움직인다.
            clip-path: inset(0 12% 0 0);
        }
    }

    &__dot {
        position: absolute;
        top: 67.347%;
        left: 90%;
        width: 6.667%;
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--color-accent, #ff4500);
        animation: intro-dot-bounce 0.65s ease-in-out both;
    }
}

:global(html[data-home-intro] .app-intro) {
    display: grid;
    // 자바스크립트에 오류가 나더라도 최대 1.2초 후 본문을 사용할 수 있다.
    animation: intro-release 1.2s step-end forwards;
}

:global(html[data-home-intro='leaving'] .app-intro) {
    opacity: 0;
    pointer-events: none;
}

@keyframes intro-logo-in {
    from {
        opacity: 0;
        transform: translateY(10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes intro-dot-bounce {
    0%,
    100% {
        transform: translateY(0);
    }
    40% {
        transform: translateY(-90%);
    }
    70% {
        transform: translateY(8%);
    }
}

@keyframes intro-release {
    to {
        visibility: hidden;
        pointer-events: none;
    }
}

@media (prefers-reduced-motion: reduce), (prefers-reduced-data: reduce) {
    .app-intro {
        display: none !important;
    }
}
</style>
