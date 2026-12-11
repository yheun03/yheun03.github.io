/** 프로젝트 목록의 정렬과 필터 상태. GalleryArchivePage가 전달한 정적 콘텐츠를 사용한다. */
import type { Ref } from 'vue';
import type { WorkSummary } from '@data/works';
import type { WorkFilterMode, WorkSortMode } from '~/constants/gallery';

function getStartValue(period: string) {
    const [start = ''] = period.split('~');
    const match = start.match(/(\d{4})(?:\D+(\d{1,2}))?/);
    if (!match) return 0;
    return Number(match[1]) * 100 + Number(match[2] ?? '1');
}

export function useGalleryArchive(works: Ref<WorkSummary[]>, locale: Ref<string>) {
    const sortMode = ref<WorkSortMode>('start');
    const filterModes = ref<WorkFilterMode[]>([]);

    const sortedWorks = computed(() => {
        return [...works.value].sort((a, b) =>
            sortMode.value === 'start'
                ? getStartValue(b.period) - getStartValue(a.period)
                : a.title.localeCompare(b.title, locale.value === 'ko' ? 'ko-KR' : 'en-US', {
                      numeric: true,
                      sensitivity: 'base',
                  }),
        );
    });

    const filteredWorks = computed(() => sortedWorks.value.filter((work) => matchesFilters(work, filterModes.value)));

    return { sortMode, filterModes, filteredWorks };
}

function matchesFilter(work: WorkSummary, filter: WorkFilterMode) {
    if (filter === 'featured') return work.pin;
    if (filter === 'individual') return /^(개인|Personal)\s*\//i.test(work.type);
    if (filter === 'team') return /^(팀|Team)\s*\//i.test(work.type);
    if (filter === 'problem') return ['tms-maintenance', 'hanjinkal', 'oms', 'company-renewal'].includes(work.id);
    if (filter === 'frontend') return ['framework', 'orchem-mes', 'samhwa-eco-dashboard'].includes(work.id);
    if (filter === 'operation') return work.category === 'operation' || ['hanon', 'tms-maintenance'].includes(work.id);
    if (filter === 'cms') return ['hanjinkal', 'company-renewal', 'company-renewal-2022', 'kyungdongwon-cms'].includes(work.id);
    return true;
}

function matchesFilters(work: WorkSummary, filters: readonly WorkFilterMode[]) {
    return filters.length === 0 || filters.some((filter) => matchesFilter(work, filter));
}
