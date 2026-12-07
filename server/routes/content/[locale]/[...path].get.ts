import { featuredWorks, summarizeWorks, workNavigation } from '~/data/work-summaries.mjs';
import type { WorkItem } from '@data/works';
import ko from '~/data/works/ko.json';
import en from '~/data/works/en.json';
import koMessages from '@i18n/ko.json';
import enMessages from '@i18n/en.json';

// Nitro serves the same records during SSR that GitHub Pages serves as static JSON.
export default defineEventHandler((event) => {
    const { locale, path } = getRouterParams(event);
    if (locale !== 'ko' && locale !== 'en') throw createError({ statusCode: 404 });
    if (path === 'journey.json') {
        const { journey, highlights } = (locale === 'ko' ? koMessages : enMessages).content;
        return { journey, highlights };
    }
    const works = (locale === 'ko' ? ko : en) as Record<'career' | 'personal', WorkItem[]>;
    if (path === 'featured.json') return featuredWorks(works.career);
    const navigation = /^navigation-(career|personal)\.json$/.exec(path ?? '');
    if (navigation) return workNavigation(works[navigation[1] as 'career' | 'personal']);
    const archive = /^works-(career|personal)\.json$/.exec(path ?? '');
    if (archive) return summarizeWorks(works[archive[1] as 'career' | 'personal']);
    const detail = /^works\/(career|personal)\/([\w-]+)\.json$/.exec(path ?? '');
    const work = detail && works[detail[1] as 'career' | 'personal'].find((item) => item.id === detail[2]);
    if (!work) throw createError({ statusCode: 404 });
    return work;
});
