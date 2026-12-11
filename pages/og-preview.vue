<template>
    <AppLayout>
        <article class="og-preview" aria-labelledby="og-preview-title">
            <header class="page-heading">
                <div>
                    <h1 id="og-preview-title">OG 이미지 모아보기</h1>
                </div>
                <p>전체 {{ total }}개 이미지입니다. 이미지를 선택하면 원본 크기로 볼 수 있습니다.</p>
            </header>

            <nav class="og-preview__nav" aria-label="OG 이미지 분류">
                <BaseLink v-for="section in sections" :key="section.id" class="base-text-link" :href="`#${section.id}`">
                    {{ section.title }} ({{ section.items.length }})
                </BaseLink>
            </nav>

            <section v-for="section in sections" :id="section.id" :key="section.id" class="og-preview__section" :aria-labelledby="`${section.id}-title`">
                <h2 :id="`${section.id}-title`">{{ section.title }} <span>{{ section.items.length }}</span></h2>
                <ul class="og-preview__grid" role="list">
                    <li v-for="item in section.items" :key="item.name" class="og-preview__card">
                        <BaseLink class="og-preview__image-link" :href="`/assets/images/common/og/${item.name}.jpg`" target="_blank">
                            <BaseMediaImage
                                :src="resolveAppPath(`/assets/images/common/og/${item.name}.jpg`)"
                                :alt="`${item.title} OG 이미지, 원본 새 창으로 보기`"
                                :width="1200"
                                :height="630"
                                :responsive="false"
                                :eager="section.id === 'og-main'"
                            />
                        </BaseLink>
                        <div class="og-preview__caption">
                            <h3>{{ item.title }}</h3>
                            <p>{{ item.name }}.jpg</p>
                            <div class="og-preview__links">
                                <BaseLink class="base-text-link" :href="item.path">페이지 보기 ↗</BaseLink>
                                <BaseLink class="base-text-link" :href="`/assets/images/common/og/${item.name}.jpg`" target="_blank">원본 보기 ↗</BaseLink>
                            </div>
                        </div>
                    </li>
                </ul>
            </section>
        </article>
    </AppLayout>
</template>

<script setup lang="ts">
import type { WorkItem } from '@data/works';

const { resolveAppPath } = useAppPath();
const { data: works, error } = await useAsyncData('og-preview-navigation', async () => {
    const [career, personal] = await Promise.all([
        $fetch<Pick<WorkItem, 'id' | 'title'>[]>(resolveAppPath('/content/ko/navigation-career.json')),
        $fetch<Pick<WorkItem, 'id' | 'title'>[]>(resolveAppPath('/content/ko/navigation-personal.json')),
    ]);
    return { career, personal };
}, { default: () => ({ career: [], personal: [] }), deep: false });
if (error.value) throw createError({ statusCode: 500, statusMessage: 'OG preview content unavailable' });

const sections = computed(() => [
    { id: 'og-main', title: '메인', items: [{ name: 'home', title: '은영환 포트폴리오', path: '/' }] },
    { id: 'og-pages', title: '소개와 목록', items: [
        { name: 'about', title: '나의 이야기', path: '/about/' },
        { name: 'journey', title: '경력과 성장', path: '/journey/' },
        { name: 'projects', title: '실무 프로젝트 목록', path: '/projects/' },
        { name: 'personal', title: '개인 프로젝트 목록', path: '/personal/' },
    ] },
    { id: 'og-career', title: '실무 프로젝트', items: works.value.career.map((work) => ({ name: `career-${work.id}`, title: work.title, path: `/projects/${work.id}/` })) },
    { id: 'og-personal', title: '개인 프로젝트', items: works.value.personal.map((work) => ({ name: `personal-${work.id}`, title: work.title, path: `/personal/${work.id}/` })) },
]);
const total = computed(() => sections.value.reduce((count, section) => count + section.items.length, 0));

usePortfolioSeo({
    title: 'OG 이미지 모아보기 | 은영환 포트폴리오',
    description: '페이지별 OG 이미지의 구성과 원본을 한눈에 확인합니다.',
    path: '/og-preview/',
    locale: 'ko',
    noindex: true,
});
</script>

<style lang="scss" src="~/assets/style/pages/_og-preview.scss"></style>
