/** 프로젝트 목록, 상세와 탐색 콘텐츠 로딩. 정적 public/content와 개발용 콘텐츠 라우트를 동일하게 사용한다. */
import type { WorkCard, WorkItem, WorkSummary } from '@data/works';
import type { GalleryArchiveVariant } from '~/constants/gallery';

export function useGalleryRouteWorks(variant: GalleryArchiveVariant) {
    const { locale } = useLocale();
    const { resolveAppPath } = useAppPath();
    return useAsyncData(
        () => `works-${locale.value}-${variant}`,
        () => $fetch<WorkSummary[]>(resolveAppPath(`/content/${locale.value}/works-${variant}.json`)),
        { default: () => [], deep: false },
    );
}

export function useGalleryRouteWork(variant: GalleryArchiveVariant, id: string) {
    const { locale } = useLocale();
    const { resolveAppPath } = useAppPath();
    return useAsyncData(
        () => `work-${locale.value}-${variant}-${id}`,
        () => $fetch<WorkItem>(resolveAppPath(`/content/${locale.value}/works/${variant}/${id}.json`)),
        { deep: false },
    );
}

/** 상세 화면 공유 정보에 사용할 한국어 원본을 읽는다. */
export function useGalleryShareWork(variant: GalleryArchiveVariant, id: string) {
    const { resolveAppPath } = useAppPath();
    return useAsyncData(`work-ko-${variant}-${id}`, () => $fetch<WorkItem>(resolveAppPath(`/content/ko/works/${variant}/${id}.json`)), {
        deep: false,
    });
}

/** 상세 화면에서 다음 프로젝트를 안내할 탐색 목록을 읽는다. */
export function useGalleryNavigation(variant: GalleryArchiveVariant) {
    const { locale } = useLocale();
    const { resolveAppPath } = useAppPath();
    return useAsyncData(
        () => `navigation-${locale.value}-${variant}`,
        () => $fetch<Pick<WorkItem, 'id' | 'title'>[]>(resolveAppPath(`/content/${locale.value}/navigation-${variant}.json`)),
        { default: () => [], deep: false },
    );
}

/** 홈 대표 작업에 필요한 카드 데이터만 읽는다. */
export function useFeaturedWorks() {
    const { locale } = useLocale();
    const { resolveAppPath } = useAppPath();
    return useAsyncData(
        () => `featured-${locale.value}`,
        () => $fetch<WorkCard[]>(resolveAppPath(`/content/${locale.value}/featured.json`)),
        { default: () => [], deep: false },
    );
}
