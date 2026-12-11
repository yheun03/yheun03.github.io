type NavigatorWithPerformanceHints = Navigator & {
    connection?: EventTarget & {
        effectiveType?: string;
        saveData?: boolean;
        downlink?: number;
        rtt?: number;
    };
    deviceMemory?: number;
};

/** 사용자 설정과 기기, 네트워크 힌트로 장식 효과를 줄인다. */
export function useReducedEffects() {
    if (!import.meta.client) return false;

    const client = navigator as NavigatorWithPerformanceHints;
    const connection = client.connection;
    const slowNetwork =
        ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '') ||
        (typeof connection?.downlink === 'number' && connection.downlink < 1.5) ||
        (typeof connection?.rtt === 'number' && connection.rtt >= 500);
    const lowMemory = typeof client.deviceMemory === 'number' && client.deviceMemory <= 4;
    const lowCpu = typeof client.hardwareConcurrency === 'number' && client.hardwareConcurrency <= 4;

    return (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        window.matchMedia('(prefers-reduced-data: reduce)').matches ||
        connection?.saveData === true ||
        slowNetwork ||
        lowMemory ||
        lowCpu
    );
}

const effectsListeners = new Set<(reduced: boolean) => void>();
let stopWatchingEffects: (() => void) | undefined;

/** Share browser listeners across components and release them after the last subscriber. */
export function onReducedEffectsChange(callback: (reduced: boolean) => void) {
    onMounted(() => {
        if (!effectsListeners.size) {
            const queries = [window.matchMedia('(prefers-reduced-motion: reduce)'), window.matchMedia('(prefers-reduced-data: reduce)')];
            const connection = (navigator as NavigatorWithPerformanceHints).connection;
            const update = () => {
                const reduced = useReducedEffects();
                effectsListeners.forEach((listener) => listener(reduced));
            };
            queries.forEach((query) => query.addEventListener('change', update));
            connection?.addEventListener('change', update);
            stopWatchingEffects = () => {
                queries.forEach((query) => query.removeEventListener('change', update));
                connection?.removeEventListener('change', update);
            };
        }
        effectsListeners.add(callback);
        callback(useReducedEffects());
    });
    onBeforeUnmount(() => {
        effectsListeners.delete(callback);
        if (!effectsListeners.size) {
            stopWatchingEffects?.();
            stopWatchingEffects = undefined;
        }
    });
}
