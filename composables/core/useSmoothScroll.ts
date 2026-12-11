import type Lenis from 'lenis';

/** 데스크톱 휠만 부드럽게 보강하고 터치, 키보드, 해시는 기본 동작을 유지한다. */
export function useSmoothScroll() {
    const nuxtApp = useNuxtApp();
    let scroll: Lenis | undefined;
    let pointerMedia: MediaQueryList | undefined;
    let loading = false;
    let unmounted = false;
    let interactionReady = false;

    const resetScroll = () => scroll?.reset();
    const canSmooth = () => interactionReady && !unmounted && Boolean(pointerMedia?.matches) && !useReducedEffects();

    async function updateScroll() {
        if (!canSmooth()) {
            scroll?.destroy();
            scroll = undefined;
            return;
        }
        if (scroll || loading) return;
        loading = true;
        try {
            const { default: Lenis } = await import('lenis');
            if (!canSmooth() || scroll) return;
            scroll = new Lenis({
                autoRaf: true,
                lerp: 0.12,
                anchors: false,
                syncTouch: false,
                stopInertiaOnNavigate: true,
                prevent: (node) =>
                    node.matches('[data-drag-scroll], .gallery-detail__thumbnails, [data-lenis-prevent], input, textarea, select, [contenteditable]'),
            });
        } catch {
            // 장식 리소스를 불러오지 못해도 기본 스크롤은 계속 사용할 수 있다.
        } finally {
            loading = false;
        }
    }

    function resetForAnchor(event: MouseEvent) {
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
        if (link?.hash && link.origin === location.origin && link.pathname === location.pathname && link.search === location.search) resetScroll();
    }

    function resetForKey(event: KeyboardEvent) {
        if (['Tab', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) resetScroll();
    }

    const stopPageStart = nuxtApp.hook('page:start', resetScroll);
    const stopPageFinish = nuxtApp.hook('page:finish', () => scroll?.resize());
    onReducedEffectsChange(updateScroll);
    onMotionReady(() => {
        interactionReady = true;
        void updateScroll();
    });
    onMounted(() => {
        pointerMedia = window.matchMedia('(min-width: 641px) and (hover: hover) and (pointer: fine)');
        pointerMedia.addEventListener('change', updateScroll);
        document.addEventListener('click', resetForAnchor, true);
        document.addEventListener('keydown', resetForKey, true);
        document.addEventListener('focusin', resetScroll);
        window.addEventListener('popstate', resetScroll);
        window.addEventListener('hashchange', resetScroll);
        void updateScroll();
    });
    onBeforeUnmount(() => {
        unmounted = true;
        scroll?.destroy();
        pointerMedia?.removeEventListener('change', updateScroll);
        document.removeEventListener('click', resetForAnchor, true);
        document.removeEventListener('keydown', resetForKey, true);
        document.removeEventListener('focusin', resetScroll);
        window.removeEventListener('popstate', resetScroll);
        window.removeEventListener('hashchange', resetScroll);
        stopPageStart();
        stopPageFinish();
    });
}
