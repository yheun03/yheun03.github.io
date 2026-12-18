<template>
    <AppLayout>
        <article class="gallery-detail section" aria-labelledby="project-title">
            <nav class="gallery-detail__breadcrumb" data-reveal :aria-label="t('gallery.breadcrumbLabel')">
                <NuxtLink :to="config.basePath" class="gallery-detail__breadcrumb-link base-text-link">
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path d="m12 19-7-7 7-7" />
                        <path d="M19 12H5" />
                    </svg>
                    {{ t(config.listLabelKey) }}
                </NuxtLink>
            </nav>

            <header class="gallery-detail__header gallery-detail__hero">
                <div class="gallery-detail__hero-copy" data-reveal>
                    <h1 id="project-title" class="gallery-detail__title">{{ work.title }}</h1>
                    <p class="gallery-detail__intro">{{ work.introduction }}</p>
                    <!-- links는 주요 행동을 첫 항목에 두고 나머지는 보조 행동으로 표시한다. -->
                    <p v-if="work.links?.length" class="gallery-detail__links">
                        <AppButton
                            v-for="(link, linkIndex) in work.links"
                            :key="link.href"
                            :label="projectLinkLabel(link)"
                            :href="link.href"
                            :aria-label="projectLinkAriaLabel(link)"
                            :variant="linkIndex === 0 ? 'primary' : 'ghost'"
                        />
                    </p>
                </div>
                <figure ref="coverRef" class="gallery-detail__cover" data-reveal :class="{ 'gallery-detail__cover--empty': isPlaceholderCapture(coverCapture) }">
                    <AppGalleryEmptyCapture v-if="isPlaceholderCapture(coverCapture)" :description="work.captureNotice" />
                    <AppProjectDeviceMockup
                        v-else
                        :src="coverCapture"
                        :mockup="work.mockup"
                        :device="work.mockup ? undefined : work.captureDevices?.[coverCapture]"
                        :scrollable="work.scrollableCover"
                        :alt="work.scrollableCover ? work.title : captureAlt(0)"
                        sizes="(min-width: 641px) 68vw, 80vw"
                        priority
                    />
                </figure>
            </header>

            <dl class="gallery-detail__hero-meta" data-reveal>
                <div v-for="field in metaFields" :key="field">
                    <dt>{{ t(`gallery.${field}`) }}</dt>
                    <dd>{{ work[field] }}</dd>
                </div>
            </dl>

            <section class="gallery-detail__brief" :aria-labelledby="briefTitleId">
                <header class="gallery-detail__section-intro" data-reveal>
                    <h2 :id="briefTitleId">{{ t('gallery.contributions') }}</h2>
                </header>

                <div class="gallery-detail__brief-grid">
                    <section v-for="group in briefGroups" :key="group.key" class="gallery-detail__brief-card" data-reveal>
                        <h3 class="gallery-detail__brief-label">{{ t(`gallery.${group.key}`) }}</h3>
                        <ul>
                            <li v-for="item in group.items" :key="item">{{ item }}</li>
                        </ul>
                    </section>
                </div>
            </section>

            <section class="gallery-detail__technologies" :aria-labelledby="techTitleId" data-reveal>
                <header class="gallery-detail__section-intro">
                    <h2 :id="techTitleId">{{ t('gallery.technologies') }}</h2>
                </header>
                <AppChipList :items="work.tech" :aria-label="t('gallery.technologies')" />
            </section>

            <section class="gallery-detail__story" :aria-labelledby="capturesTitleId">
                <header class="gallery-detail__section-intro gallery-detail__section-intro--story" data-reveal>
                    <h2 :id="capturesTitleId">{{ t('gallery.captures') }}</h2>
                    <div v-if="galleryCaptures.length > 1" class="gallery-detail__capture-controls">
                        <span aria-hidden="true">{{ activeCaptureIndex + 1 }} / {{ galleryCaptures.length }}</span>
                        <AppButton
                            v-for="control in captureControls"
                            :key="control.step"
                            variant="ghost"
                            :aria-label="t(control.labelKey)"
                            :disabled="control.step < 0 ? activeCaptureIndex === 0 : activeCaptureIndex === galleryCaptures.length - 1"
                            @click="selectCapture(activeCaptureIndex + control.step)"
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                aria-hidden="true"
                                focusable="false"
                            >
                                <path :d="control.path" />
                            </svg>
                        </AppButton>
                    </div>
                </header>

                <div v-if="!isPlaceholderCapture(activeCapture)" class="gallery-detail__viewer-toolbar">
                    <div class="gallery-detail__viewer-modes" role="group" :aria-label="t('gallery.captureViewMode')">
                        <AppButton
                            variant="ghost"
                            :label="t('gallery.mockupView')"
                            :aria-pressed="captureView === 'mockup'"
                            :aria-controls="capturePreviewId"
                            @click="selectCaptureView('mockup')"
                        />
                        <AppButton
                            variant="ghost"
                            :label="t('gallery.largeView')"
                            :aria-pressed="captureView === 'image'"
                            :aria-controls="capturePreviewId"
                            @click="selectCaptureView('image')"
                        />
                    </div>
                    <AppLink class="base-text-link" :href="activeCapture" :aria-label="t('gallery.openOriginalLabel')" external>
                        {{ t('gallery.openOriginal') }} <span aria-hidden="true">↗</span>
                    </AppLink>
                    <p class="gallery-detail__viewer-hint">
                        {{ t(captureView === 'mockup' ? 'gallery.mockupScrollHint' : 'gallery.largeScrollHint') }}
                    </p>
                </div>

                <figure
                    ref="captureFigureRef"
                    :id="capturePreviewId"
                    class="gallery-detail__figure"
                    :class="{ 'gallery-detail__figure--empty': isPlaceholderCapture(activeCapture) }"
                    data-reveal
                >
                    <div
                        :key="`${activeCapture}-${captureView}`"
                        class="gallery-detail__preview-stage"
                        :class="{ 'gallery-detail__preview-stage--image': captureView === 'image' }"
                        :data-drag-scroll="canScrollImage ? '' : undefined"
                        :tabindex="canScrollImage ? 0 : undefined"
                        :role="canScrollImage ? 'region' : undefined"
                        :aria-label="canScrollImage ? t('gallery.captureScrollRegion') : undefined"
                    >
                        <AppGalleryEmptyCapture v-if="isPlaceholderCapture(activeCapture)" :description="work.captureNotice" />
                        <AppMediaImage
                            v-else-if="captureView === 'image'"
                            class="gallery-detail__capture-image"
                            :responsive="false"
                            :draggable="false"
                            :src="resolveAppPath(activeCapture)"
                            :alt="captureAlt(activeCaptureIndex)"
                            :eager="captureRequested"
                            sizes="90vw"
                        />
                        <AppProjectDeviceMockup
                            v-else
                            :key="activeCapture"
                            :src="activeCapture"
                            :device="deviceForCapture(activeCapture)"
                            scrollable
                            :alt="captureAlt(activeCaptureIndex)"
                            :eager="captureRequested"
                            sizes="90vw"
                        />
                    </div>
                    <figcaption v-if="!isPlaceholderCapture(activeCapture)" aria-live="polite" aria-atomic="true">
                        <span>{{ String(activeCaptureIndex + 1).padStart(2, '0') }} / {{ String(galleryCaptures.length).padStart(2, '0') }}</span
                        >{{ captureAlt(activeCaptureIndex) }}
                    </figcaption>
                </figure>

                <ol
                    v-if="galleryCaptures.length > 1"
                    ref="captureThumbnailsRef"
                    class="gallery-detail__thumbnails"
                    :aria-label="t('gallery.captures')"
                    @keydown="handleCaptureKeydown"
                >
                    <li v-for="(capture, index) in galleryCaptures" :key="`${capture}-${index}`">
                        <button
                            type="button"
                            class="gallery-detail__thumbnail"
                            :class="{ 'gallery-detail__thumbnail--active': activeCaptureIndex === index }"
                            :aria-label="t('gallery.captureDotLabel').replace('{index}', String(index + 1).padStart(2, '0'))"
                            :aria-pressed="activeCaptureIndex === index"
                            :aria-controls="capturePreviewId"
                            @click="selectCapture(index)"
                        >
                            <AppMediaImage v-if="!isPlaceholderCapture(capture)" :src="resolveAppPath(capture)" alt="" thumbnail />
                            <span class="gallery-detail__thumbnail-index" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
                        </button>
                    </li>
                </ol>
            </section>

            <footer class="gallery-detail__end" data-reveal>
                <h2 class="gallery-detail__next-title">{{ t('gallery.nextProject') }}</h2>
                <nav class="gallery-detail__next-list" :aria-label="t('gallery.nextProject')">
                    <NuxtLink v-for="item in nextWorks" :key="item.id" :to="`${config.basePath}/${item.id}`">
                        <span>{{ item.title }}</span>
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d="M7 7h10v10" />
                            <path d="M7 17 17 7" />
                        </svg>
                    </NuxtLink>
                </nav>
                <AppLink :href="config.basePath" class="gallery-detail__return-link base-text-link">
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path d="m12 19-7-7 7-7" />
                        <path d="M19 12H5" />
                    </svg>
                    {{ t(detailEndCtaKey) }}
                </AppLink>
            </footer>
        </article>
    </AppLayout>
</template>

<script setup lang="ts">
import type { CaptureDevice, WorkItem } from '@data/works';
import { galleryVariantConfig, type GalleryArchiveVariant } from '~/constants/gallery';
import { captureDeviceFromFilename, isPlaceholderCapture } from '~/utils/workCapture';

const props = defineProps<{
    variant: GalleryArchiveVariant;
    work: WorkItem;
}>();

const { t, locale } = useLocale();
const { resolveAppPath } = useAppPath();
const config = galleryVariantConfig[props.variant];
// 공유 정보는 화면의 언어 설정과 관계없이 한국어 프로젝트 데이터를 사용한다.
const { data: koreanWork } = await useGalleryShareWork(props.variant, props.work.id);
const capturesTitleId = `gallery-${props.variant}-captures`;
const briefTitleId = `gallery-${props.variant}-brief`;
const techTitleId = `gallery-${props.variant}-technologies`;
const capturePreviewId = `gallery-${props.variant}-preview`;

const metaFields = computed(() =>
    (['type', 'period', 'duration', 'role'] as const).filter((field) => field === 'type' || field === 'role' || props.work[field]),
);
const briefGroups = computed(() => [
    { key: 'solutionLabel', items: props.work.myWorks },
    ...(props.work.achievements.length ? [{ key: 'results', items: props.work.achievements }] : []),
    { key: 'points', items: props.work.points },
]);

const detailEndCtaKey = computed(() => (props.variant === 'career' ? 'gallery.detailEndBackCareer' : 'gallery.detailEndBackPersonal'));
const galleryCaptures = computed(() => (props.work.captures.length ? props.work.captures : ['']));
const activeCaptureIndex = ref(0);
const captureView = ref<'mockup' | 'image'>('mockup');
const captureRequested = ref(false);
const coverRef = ref<HTMLElement | null>(null);
if (props.work.scrollableCover) useDragScroll(coverRef);
const captureFigureRef = ref<HTMLElement | null>(null);
useDragScroll(captureFigureRef);
const captureThumbnailsRef = ref<HTMLOListElement | null>(null);
const activeCapture = computed(() => galleryCaptures.value[activeCaptureIndex.value] ?? galleryCaptures.value[0] ?? '');
const canScrollImage = computed(() => captureView.value === 'image' && !isPlaceholderCapture(activeCapture.value));

watch(
    () => props.work.id,
    () => {
        activeCaptureIndex.value = 0;
        captureView.value = 'mockup';
        captureRequested.value = false;
    },
);

async function selectCapture(index: number, focusThumbnail = false) {
    captureRequested.value = true;
    activeCaptureIndex.value = Math.max(0, Math.min(index, galleryCaptures.value.length - 1));
    await nextTick();
    const rail = captureThumbnailsRef.value;
    const button = rail?.querySelectorAll<HTMLButtonElement>('button')[activeCaptureIndex.value];
    if (!rail || !button) return;
    if (focusThumbnail) button.focus({ preventScroll: true });
    rail.scrollTo({
        left: button.offsetLeft - (rail.clientWidth - button.offsetWidth) / 2,
        behavior: useReducedEffects() ? 'instant' : 'smooth',
    });
}

function selectCaptureView(value: 'mockup' | 'image') {
    captureRequested.value = true;
    captureView.value = value;
}

function handleCaptureKeydown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const buttons = Array.from(captureThumbnailsRef.value?.querySelectorAll('button') ?? []);
    const focusedIndex = buttons.indexOf(event.target as HTMLButtonElement);
    let index = focusedIndex >= 0 ? focusedIndex : activeCaptureIndex.value;
    if (event.key === 'ArrowLeft') index -= 1;
    if (event.key === 'ArrowRight') index += 1;
    if (event.key === 'Home') index = 0;
    if (event.key === 'End') index = galleryCaptures.value.length - 1;
    selectCapture(index, true);
}

const coverCapture = computed(() => galleryCaptures.value[0] || '');
const { data: works } = await useGalleryNavigation(props.variant);
const currentWorkIndex = computed(() => works.value.findIndex((item) => item.id === props.work.id));
const nextWorks = computed(() => {
    if (works.value.length < 2 || currentWorkIndex.value < 0) return [];
    // 현재 항목을 제외하고 목록 끝에서 처음으로 이어지는 순서를 유지한다.
    const followingWorks = [...works.value.slice(currentWorkIndex.value + 1), ...works.value.slice(0, currentWorkIndex.value)];
    return followingWorks.slice(0, 4);
});
const captureControls = [
    { step: -1, labelKey: 'gallery.previousImage', path: 'm15 18-6-6 6-6' },
    { step: 1, labelKey: 'gallery.nextImage', path: 'm9 18 6-6-6-6' },
];

function deviceForCapture(src: string): CaptureDevice | undefined {
    const filenameDevice = captureDeviceFromFilename(src);
    if (filenameDevice) return filenameDevice;
    const device = props.work.captureDevices?.[src];
    if (device) return device;
    for (const type of ['desktop', 'tablet', 'mobile'] as const) {
        if (props.work.mockup?.[type] === src) return type;
    }
}

function captureAlt(index: number) {
    if (props.work.captureLabels?.[index]) return `${props.work.title}, ${props.work.captureLabels[index]}`;
    return t('gallery.captureAlt')
        .replace('{title}', props.work.title)
        .replace('{index}', String(index + 1));
}

function projectLinkAriaLabel(link: NonNullable<WorkItem['links']>[number]) {
    const title = props.work.title;
    const label = projectLinkLabel(link);

    return t('gallery.projectLinkLabel').replace('{title}', title).replace('{label}', label);
}

function isGithubLink(href: string) {
    return /github\.com/i.test(href);
}

function projectLinkLabel(link: NonNullable<WorkItem['links']>[number]) {
    if (isGithubLink(link.href)) return 'GitHub';
    return t('gallery.openPage');
}

usePortfolioSeo(() => {
    const coverImage = `/assets/images/common/og/${props.variant}-${props.work.id}.jpg`;
    const workPath = `${config.basePath}/${props.work.id}/`;
    const workUrl = getPortfolioAbsoluteUrl(workPath);

    return {
        title: `${props.work.title} | ${locale.value === 'ko' ? '웹 퍼블리셔 은영환' : 'Younghwan Eun, Web Publisher'}`,
        description: props.work.introduction,
        ogTitle: `${koreanWork.value?.title ?? props.work.title} | 웹 퍼블리셔 은영환`,
        ogDescription: koreanWork.value?.introduction ?? props.work.introduction,
        ogLocale: 'ko',
        path: workPath,
        locale: locale.value,
        type: 'article',
        image: coverImage,
        imageAlt: koreanWork.value?.title ?? props.work.title,
        imageWidth: 1200,
        imageHeight: 630,
        keywords: [props.work.title, props.work.type, props.work.role, ...props.work.languages, ...props.work.tech],
        significantLinks: props.work.links?.map((link) => link.href),
        breadcrumbs: [
            { name: t('footer.homeLink'), path: '/' },
            { name: t(config.titleKey), path: config.basePath },
            { name: props.work.title, path: workPath },
        ],
        mainEntity: {
            '@type': 'CreativeWork',
            '@id': `${workUrl}#project`,
            url: workUrl,
            name: props.work.title,
            description: props.work.introduction,
            author: { '@id': 'https://yheun03.github.io/#person' },
            mainEntityOfPage: { '@id': `${workUrl}#webpage` },
            inLanguage: locale.value,
            isAccessibleForFree: true,
            genre: props.work.type,
            keywords: [...new Set([...props.work.languages, ...props.work.tech])].join(', '),
            about: [...new Set(props.work.tech)].map((name) => ({ '@type': 'Thing', name })),
            ...(coverImage ? { image: getPortfolioAbsoluteUrl(coverImage) } : {}),
        },
    };
});
</script>

<style lang="scss" src="~/assets/style/gallery/_detail.scss"></style>
