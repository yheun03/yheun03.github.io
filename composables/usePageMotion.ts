import type { Ref } from 'vue';

/** Keep server-rendered content readable and enhance each section only once. */
export function usePageMotion(root: Ref<HTMLElement | null>) {
    let dispose: (() => void) | undefined;
    let unmounted = false;

    onReducedEffectsChange((reduced) => {
        if (reduced) dispose?.();
    });

    onMotionReady(async () => {
        if (unmounted || !root.value || useReducedEffects() || !('IntersectionObserver' in window)) return;

        try {
            const { gsap } = await import('gsap');
            if (unmounted || !root.value || useReducedEffects()) return;

            const scope = root.value;
            const context = gsap.context(() => {}, scope);
            const reveals = new Map<HTMLElement, gsap.core.Tween>();
            const observer = new IntersectionObserver(
                (entries) => {
                    context.add(() => {
                        for (const entry of entries) {
                            if (!entry.isIntersecting) continue;
                            const element = entry.target as HTMLElement;
                            observer.unobserve(element);
                            // Fast scrolling and keyboard navigation must never delay reading.
                            if (
                                useReducedEffects() ||
                                element.contains(document.activeElement) ||
                                entry.boundingClientRect.top < window.innerHeight * 0.5
                            )
                                continue;
                            const tween = gsap.fromTo(
                                element,
                                {
                                    y: window.matchMedia('(max-width: 640px)').matches ? 8 : 12,
                                },
                                {
                                    y: 0,
                                    duration: 0.45,
                                    ease: 'power2.out',
                                    clearProps: 'transform',
                                    onComplete: () => reveals.delete(element),
                                },
                            );
                            reveals.set(element, tween);
                        }
                    });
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
                for (const [element, tween] of reveals) {
                    if (element.contains(event.target)) tween.progress(1);
                }
            };
            scope.addEventListener('focusin', revealFocused);
            dispose = () => {
                observer.disconnect();
                scope.removeEventListener('focusin', revealFocused);
                context.revert();
                reveals.clear();
            };
        } catch {
            // Motion is optional; content remains visible if the chunk cannot load.
        }
    });

    onBeforeUnmount(() => {
        unmounted = true;
        dispose?.();
    });
}
