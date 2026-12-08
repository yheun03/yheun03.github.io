import type { Ref } from 'vue';

/** Keep server-rendered content readable and enhance each section only once. */
export function usePageMotion(root: Ref<HTMLElement | null>) {
    let dispose: (() => void) | undefined;
    let unmounted = false;

    onReducedEffectsChange((reduced) => {
        if (reduced) dispose?.();
    });

    onMotionReady(() => {
        if (unmounted || !root.value || useReducedEffects() || !('IntersectionObserver' in window) || !root.value.animate) return;

        const scope = root.value;
        const reveals = new Map<HTMLElement, Animation>();
        const observer = new IntersectionObserver(
            (entries) => {
                if (unmounted) return;
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    const element = entry.target as HTMLElement;
                    observer.unobserve(element);
                    // Fast scrolling and keyboard navigation must never delay reading.
                    if (useReducedEffects() || element.contains(document.activeElement) || entry.boundingClientRect.top < window.innerHeight * 0.5)
                        continue;
                    const distance = window.matchMedia('(max-width: 640px)').matches ? 8 : 12;
                    const animation = element.animate(
                        [{ transform: `translateY(${distance}px)` }, { transform: 'translateY(0)' }],
                        { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
                    );
                    reveals.set(element, animation);
                    animation.onfinish = () => reveals.delete(element);
                }
            },
            { rootMargin: '0px 0px -24px 0px' },
        );

        scope.querySelectorAll<HTMLElement>('[data-reveal], .about-page__mark').forEach((element) => {
            // Avoid moving nested text twice and preserve the first painted viewport.
            if (element.parentElement?.closest('[data-reveal]')) return;
            if (element.getBoundingClientRect().top < window.innerHeight) return;
            observer.observe(element);
        });

        const revealFocused = (event: FocusEvent) => {
            if (!(event.target instanceof HTMLElement)) return;
            for (const [element, animation] of reveals) {
                if (element.contains(event.target)) animation.finish();
            }
        };
        scope.addEventListener('focusin', revealFocused);
        dispose = () => {
            observer.disconnect();
            scope.removeEventListener('focusin', revealFocused);
            reveals.forEach((animation) => animation.cancel());
            reveals.clear();
        };
    });

    onBeforeUnmount(() => {
        unmounted = true;
        dispose?.();
    });
}
