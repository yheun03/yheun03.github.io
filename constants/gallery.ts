/** 실무와 개인 프로젝트 화면 설정. 목록, 상세와 필터에서 사용하며 문구는 i18n의 gallery 키를 참조한다. */
export type GalleryArchiveVariant = 'career' | 'personal';
export type WorkSortMode = 'start' | 'title';
export type WorkFilterMode = 'featured' | 'problem' | 'frontend' | 'operation' | 'cms' | 'individual' | 'team';

export const galleryVariantConfig = {
    career: {
        titleKey: 'gallery.careerTitle',
        metaTitleKey: 'gallery.careerMetaTitle',
        metaDescriptionKey: 'gallery.careerMetaDescription',
        basePath: '/projects',
        listLabelKey: 'gallery.backToCareerList',
    },
    personal: {
        titleKey: 'gallery.personalTitle',
        metaTitleKey: 'gallery.personalMetaTitle',
        metaDescriptionKey: 'gallery.personalMetaDescription',
        basePath: '/personal',
        listLabelKey: 'gallery.backToPersonalList',
    },
} as const;
