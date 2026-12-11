/** 경력 화면의 정적 콘텐츠 로딩과 최신순 정렬. 원본은 i18n/{locale}.json의 content이며 문구는 화면에서 표시한다. */
import type messages from '@i18n/ko.json';

type JourneyContent = Pick<typeof messages.content, 'journey' | 'highlights'>;

export function useJourneyView() {
    const { locale } = useLocale();
    const { resolveAppPath } = useAppPath();
    const content = useAsyncData(
        () => `journey-${locale.value}`,
        () => $fetch<JourneyContent>(resolveAppPath(`/content/${locale.value}/journey.json`)),
        { deep: false, default: () => ({ journey: [], highlights: { awards: [], certifications: [], roles: [], activities: [] } }) },
    );

    function periodValue(period: string) {
        const match = period.match(/(\d{4})(?:\.(\d{1,2}))?/);
        return match ? Number(match[1]) * 100 + Number(match[2] ?? 1) : 0;
    }

    function endValue(period: string) {
        const end = period.split('~')[1]?.trim();
        if (end && /현재|present/i.test(end)) return Infinity;
        return periodValue(end || period);
    }

    const affiliationBlocks = computed(() =>
        content.data.value.journey
            .map((block) => ({
                ...block,
                timeline: [...block.timeline].sort((a, b) => periodValue(b.period) - periodValue(a.period)),
            }))
            .sort((a, b) => endValue(b.summary.period) - endValue(a.summary.period)),
    );

    const highlights = computed(() => content.data.value.highlights);

    return { content, affiliationBlocks, highlights };
}
