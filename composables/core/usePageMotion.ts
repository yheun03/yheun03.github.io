import type { Ref } from 'vue';

type RevealAnimation = ReturnType<typeof import('motion/mini').animate>;

/** Keep server-rendered content readable and enhance each section only once. */
export function usePageMotion(root: Ref<HTMLElement | null>) {
    let dispose: (() => void) | undefined;
    let unmounted = false;

    onReducedEffectsChange((reduced) => {
        if (reduced) dispose?.();
    });

    onMotionReady(async () => {
        if (unmounted || !root.value || useReducedEffects() || !('IntersectionObserver' in window) || !root.value.animate) return;

        try {
            const { animate } = await import('motion/mini');
            if (unmounted || !root.value || useReducedEffects()) return;

            const scope = root.value;
            const reveals = new Map<HTMLElement, { animation: RevealAnimation; restore: () => void }>();
            const observer = new IntersectionObserver(
                (entries) => {
                    if (unmounted) return;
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
                        const distance = window.matchMedia('(max-width: 640px)').matches ? 8 : 12;
                        const original = element.style.getPropertyValue('transform');
                        const priority = element.style.getPropertyPriority('transform');
                        const transform = getComputedStyle(element).transform;
                        // Motion commits the final style before onComplete; restore the original inline value.
                        const restore = () => {
                            if (original) element.style.setProperty('transform', original, priority);
                            else element.style.removeProperty('transform');
                            reveals.delete(element);
                        };
                        const animation = animate(
                            element,
                            { transform: [`translateY(${distance}px)${transform === 'none' ? '' : ` ${transform}`}`, transform] },
                            { duration: 0.45, ease: [0.22, 1, 0.36, 1], onComplete: restore },
                        );
                        reveals.set(element, { animation, restore });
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
                for (const [element, { animation }] of reveals) {
                    if (element.contains(event.target)) animation.complete();
                }
            };
            scope.addEventListener('focusin', revealFocused);
            dispose = () => {
                observer.disconnect();
                scope.removeEventListener('focusin', revealFocused);
                for (const { animation, restore } of reveals.values()) {
                    animation.cancel();
                    restore();
                }
            };
        } catch {
            // Optional motion must not prevent reading when its chunk cannot load.
        }
    });

    onBeforeUnmount(() => {
        unmounted = true;
        dispose?.();
    });
}
