// 앱 초기화 전에도 실행해 첫 화면의 폰트 교체를 짧은 로고 화면으로 연결한다.
(() => {
    const root = document.documentElement;
    try {
        const isPreview = new URLSearchParams(location.search).has('intro');
        const connection = navigator.connection;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(prefers-reduced-data: reduce)').matches) return;
        if (
            !isPreview && (
                location.hash ||
                root.hasAttribute('data-system-fonts') ||
                connection?.saveData ||
                performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
            )
        ) return;

        // 테스트 재생은 실제 하루 첫 방문 기록을 읽거나 변경하지 않는다.
        if (!isPreview) {
            // UTC가 아닌 방문자 기기의 날짜로 하루를 구분한다.
            const now = new Date();
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            const storageKey = 'portfolio:home-intro-date';
            if (localStorage.getItem(storageKey) === today) return;
            localStorage.setItem(storageKey, today);
        }

        const controller = new AbortController();
        let closed = false;
        const finish = (immediate = false) => {
            if (closed) return;
            closed = true;
            clearTimeout(deadline);
            controller.abort();
            if (immediate || !root.hasAttribute('data-home-intro')) {
                delete root.dataset.homeIntro;
                return;
            }
            root.dataset.homeIntro = 'leaving';
            setTimeout(() => delete root.dataset.homeIntro, 160);
        };
        // 폰트나 앱 초기화가 실패해도 본문을 계속 가리지 않는다.
        const deadline = setTimeout(() => finish(), 1000);
        root.dataset.homeIntro = 'loading';

        for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll', 'hashchange', 'pagehide', 'popstate']) {
            window.addEventListener(event, () => finish(true), { passive: true, capture: true, signal: controller.signal });
        }

        // ?intro에서는 폰트 캐시와 관계없이 짧은 모션을 끝까지 확인한다.
        if (isPreview) return;

        const waitForFonts = () => requestAnimationFrame(() => {
            if (closed) return;
            if (document.fonts) document.fonts.ready.then(() => finish(), () => finish());
            else finish();
        });
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', waitForFonts, { once: true, signal: controller.signal });
        } else {
            waitForFonts();
        }
    } catch {
        // 저장소가 차단된 환경에서도 메인 콘텐츠는 바로 표시한다.
        delete root.dataset.homeIntro;
    }
})();
