<template>
    <AppLayout>
        <article class="gallery-page" aria-labelledby="gallery-title">
            <header class="page-heading" data-reveal>
                <h1 id="gallery-title">
                    <template v-for="(line, index) in titleLines" :key="index"><br v-if="index" />{{ line }}</template>
                </h1>
            </header>
            <div class="gallery-page__toolbar" data-reveal role="group" :aria-label="toolbarAriaLabel">
                <AppGalleryMultiFilter
                    v-if="filterOptions.length"
                    :selected="filterModes"
                    :options="filterOptions"
                    :label="filterLegend"
                    :controls="resultsId"
                    @update:selected="filterModes = $event"
                />
                <div class="gallery-page__sort">
                    <p role="status" aria-live="polite" aria-atomic="true">{{ resultLabel }}</p>
                    <div class="gallery-page__sort-control">
                        <span>{{ sortLegend }}</span>
                        <details
                            ref="sortDropdown"
                            class="gallery-page__sort-dropdown"
                            @keydown.esc.prevent.stop="closeSort(true)"
                            @focusout="handleSortFocusOut"
                        >
                            <summary :aria-label="`${sortLegend}, ${selectedSortLabel}`">
                                {{ selectedSortLabel }}<span aria-hidden="true">⌄</span>
                            </summary>
                            <ul :aria-label="sortLegend">
                                <li v-for="option in sortOptions" :key="option.value">
                                    <button
                                        type="button"
                                        :aria-pressed="sortMode === option.value"
                                        :aria-controls="resultsId"
                                        @click="selectSort(option.value)"
                                    >
                                        {{ option.label }}<span v-if="sortMode === option.value" aria-hidden="true">✓</span>
                                    </button>
                                </li>
                            </ul>
                        </details>
                    </div>
                </div>
            </div>
            <ul v-if="filteredWorks.length" :id="resultsId" class="gallery-page__grid" role="list">
                <li v-for="(work, index) in filteredWorks" :key="work.id" class="gallery-page__item">
                    <AppProjectGalleryCard :priority="index === 0" :work="work" :to="`${basePath}/${work.id}`" />
                </li>
            </ul>
            <p v-else :id="resultsId" class="gallery-page__empty">{{ t('gallery.noResults') }}</p>
        </article>
    </AppLayout>
</template>

<script setup lang="ts">
// 실무와 개인 프로젝트 목록이 같은 필터와 레이아웃을 사용하므로 프로젝트 공통 영역에 둔다.
import { galleryVariantConfig, type GalleryArchiveVariant, type WorkSortMode, type WorkFilterMode } from '~/constants/gallery';

const props = defineProps<{
    variant: GalleryArchiveVariant;
}>();

const { t, locale } = useLocale();
const config = galleryVariantConfig[props.variant];
const { titleKey, basePath } = config;
const resultsId = `gallery-${props.variant}-results`;
const { data: works } = await useGalleryRouteWorks(props.variant);

const { sortMode, filterModes, filteredWorks } = useGalleryArchive(works, locale);

const sortOptions = computed<{ value: WorkSortMode; label: string }[]>(() => [
    { value: 'start', label: t('gallery.sortStart') },
    { value: 'title', label: t('gallery.sortTitle') },
]);

const filterOptions = computed<{ value: WorkFilterMode; label: string }[]>(() =>
    props.variant === 'career'
        ? [
              { value: 'featured', label: t('gallery.filterFeatured') },
              { value: 'problem', label: t('gallery.filterProblem') },
              { value: 'frontend', label: t('gallery.filterFrontend') },
              { value: 'operation', label: t('gallery.filterOperation') },
              { value: 'cms', label: t('gallery.filterCms') },
          ]
        : [
              { value: 'featured', label: t('gallery.filterFeatured') },
              { value: 'individual', label: t('gallery.filterIndividual') },
              { value: 'team', label: t('gallery.filterTeam') },
          ],
);

const sortLegend = computed(() => t('gallery.sortLegend'));
const filterLegend = computed(() => t('gallery.filterLegend'));
const toolbarAriaLabel = computed(() => t('gallery.toolbarAriaLabel'));

const resultLabel = computed(() => t('gallery.filteredCount').replace('{count}', String(filteredWorks.value.length)));
const titleLines = computed(() => (locale.value === 'en' ? t(titleKey).split(' ') : [t(titleKey)]));
const sortDropdown = ref<HTMLDetailsElement | null>(null);
const selectedSortLabel = computed(() => sortOptions.value.find((option) => option.value === sortMode.value)?.label);

function closeSort(returnFocus = false) {
    if (!sortDropdown.value?.open) return;
    sortDropdown.value.open = false;
    if (returnFocus) sortDropdown.value.querySelector('summary')?.focus();
}

function selectSort(value: WorkSortMode) {
    sortMode.value = value;
    closeSort(true);
}

function dismissSort(event: PointerEvent) {
    if (!sortDropdown.value?.contains(event.target as Node)) closeSort();
}

function handleSortFocusOut(event: FocusEvent) {
    if (!sortDropdown.value?.contains(event.relatedTarget as Node | null)) closeSort();
}

onMounted(() => document.addEventListener('pointerdown', dismissSort));
onBeforeUnmount(() => document.removeEventListener('pointerdown', dismissSort));

usePortfolioSeo(() => ({
    title: t(config.metaTitleKey),
    description: t(config.metaDescriptionKey),
    path: config.basePath,
    image: `/assets/images/common/og/${props.variant === 'career' ? 'projects' : 'personal'}.jpg`,
    imageAlt: t(config.metaTitleKey),
    imageWidth: 1200,
    imageHeight: 630,
    locale: locale.value,
    keywords: works.value.flatMap((work) => [work.title, ...work.languages, ...work.tech]),
    schemaType: 'CollectionPage',
    breadcrumbs: [
        { name: t('footer.homeLink'), path: '/' },
        { name: t(config.titleKey), path: config.basePath },
    ],
    mainEntity: {
        '@type': 'ItemList',
        numberOfItems: filteredWorks.value.length,
        itemListElement: filteredWorks.value.map((work, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: work.title,
            url: getPortfolioAbsoluteUrl(`${config.basePath}/${work.id}/`),
        })),
    },
}));
</script>

<style lang="scss" src="~/assets/style/gallery/_archive.scss"></style>
