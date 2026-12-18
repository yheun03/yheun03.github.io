<template>
    <div
        class="project-mockup"
        :class="{
            'project-mockup--multiple': devices.length > 1,
            'project-mockup--scrollable': scrollable,
            'project-mockup--spreadable': spreadOnHover && devices.length > 1,
            'project-mockup--pair': devices.length === 2,
            'project-mockup--with-mobile': devices.some((device) => device.type === 'mobile'),
            'project-mockup--landscape-tablet': devices.some((device) => device.type === 'tablet' && isLandscape(device.src)),
        }"
    >
        <div
            v-for="device in devices"
            :key="device.type"
            class="project-mockup__device"
            :class="[
                `project-mockup__device--${device.type}`,
                { 'project-mockup__device--landscape': device.type === 'tablet' && isLandscape(device.src) },
            ]"
        >
            <div class="project-mockup__screen">
                <svg v-if="device.type === 'mobile'" class="project-mockup__status-bar" viewBox="0 0 440 59" aria-hidden="true" focusable="false">
                    <text x="52" y="38" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" font-weight="600" fill="currentColor">
                        2:08
                    </text>
                    <g fill="currentColor">
                        <rect x="328" y="32" width="3.5" height="6" rx="1" />
                        <rect x="333" y="29" width="3.5" height="9" rx="1" />
                        <rect x="338" y="26" width="3.5" height="12" rx="1" />
                        <rect x="343" y="23" width="3.5" height="15" rx="1" />
                    </g>
                    <g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                        <path d="M353 27 Q362 19 371 27 M356 31 Q362 25.5 368 31 M359.5 35 Q362 32.5 364.5 35" />
                        <rect x="379" y="24" width="26" height="14" rx="3.5" stroke-width="1.5" opacity=".4" />
                    </g>
                    <g fill="currentColor">
                        <circle cx="362" cy="38" r="1.5" />
                        <rect x="381.5" y="26.5" width="21" height="9" rx="1.5" />
                        <path d="M407 28 Q411 31 407 34Z" opacity=".4" />
                    </g>
                </svg>
                <div
                    class="project-mockup__viewport"
                    :data-lenis-prevent="scrollable && spreadOnHover ? '' : undefined"
                    :data-drag-scroll="scrollable && !spreadOnHover ? '' : undefined"
                    :tabindex="scrollable && !spreadOnHover ? 0 : undefined"
                    :role="scrollable ? 'region' : undefined"
                    :aria-label="scrollable ? t('gallery.captureScrollRegion') : undefined"
                >
                    <AppMediaImage
                        :draggable="false"
                        :src="resolveAppPath(device.src)"
                        :alt="devices.length > 1 ? `${alt} (${deviceLabels[device.type]})` : alt"
                        :sizes="captureSizes ?? sizes"
                        :priority="priority && device.type === devices[0]?.type"
                        :eager="eager"
                        :preload="false"
                        :preview="!scrollable && device.type === 'desktop' && device.src.includes('/assets/images/projects/')"
                    />
                </div>
            </div>
            <AppMediaImage
                class="project-mockup__frame"
                :src="resolveAppPath(device.frame)"
                alt=""
                :sizes="sizes"
                :priority="priority && device.type === devices[0]?.type"
                :eager="eager"
                aria-hidden="true"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import type { CaptureDevice, WorkMockup } from '@data/works';
import { captureDeviceFromFilename } from '~/utils/workCapture';

const props = withDefaults(
    defineProps<{
        src: string;
        alt: string;
        mockup?: WorkMockup;
        device?: CaptureDevice;
        sizes?: string;
        captureSizes?: string;
        priority?: boolean;
        eager?: boolean;
        scrollable?: boolean;
        spreadOnHover?: boolean;
    }>(),
    { sizes: '(min-width: 641px) 45vw, 90vw', priority: false, eager: false, scrollable: false, spreadOnHover: false },
);
const { resolveAppPath } = useAppPath();
const { t, locale } = useLocale();
const deviceLabels = computed(() => ({
    desktop: locale.value === 'ko' ? '데스크톱 화면' : 'Desktop view',
    tablet: locale.value === 'ko' ? '태블릿 화면' : 'Tablet view',
    mobile: locale.value === 'ko' ? '모바일 화면' : 'Mobile view',
}));
const isLandscape = (src: string) => {
    const image = getMediaImage(src);
    return image && image.width > image.height;
};
const devices = computed(() => {
    // Image height cannot identify a device: desktop full-page captures can be tall.
    const fallbackType: CaptureDevice = captureDeviceFromFilename(props.src) ?? 'desktop';
    // A per-image device overrides both the composition and aspect-ratio inference.
    const captures: { type: CaptureDevice; src: string }[] = props.device
        ? [{ type: props.device, src: props.src }]
        : props.mockup
          ? (['desktop', 'tablet', 'mobile'] as const).flatMap((type) => {
                const src = props.mockup?.[type];
                return src ? [{ type, src }] : [];
            })
          : [{ type: fallbackType, src: props.src }];

    return captures.map((device) => {
        const type = captureDeviceFromFilename(device.src) ?? device.type;
        let frameFile = 'macbook.webp';
        if (type === 'mobile') frameFile = 'iphone.webp';
        if (type === 'tablet') frameFile = isLandscape(device.src) ? 'ipad-landscape.webp' : 'ipad-portrait.webp';
        return { ...device, type, frame: `/assets/images/devices/${frameFile}` };
    });
});
</script>

<style lang="scss" scoped>
@use 'sass:list';

@mixin viewport($left, $top, $width, $height, $radius: null) {
    .project-mockup__screen {
        left: $left;
        top: $top;
        width: $width;
        height: $height;
        border-radius: $radius;
    }
}

.project-mockup {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;

    &__device {
        position: absolute;
        filter: drop-shadow(0 12px 12px #17233430);
    }

    &__screen {
        position: absolute;
        overflow: hidden;
        isolation: isolate;
        background: #000;
    }

    &__status-bar {
        position: absolute;
        inset: 0 0 auto;
        display: block;
        width: 100%;
        height: auto;
        color: #111;
        background: #fff;
        pointer-events: none;
    }

    &__viewport {
        position: absolute;
        inset: 0;
        overflow: hidden;
        border-radius: inherit;

        img {
            display: block;
            width: 100%;
            height: auto;
            object-position: top;
            filter: none;
        }
    }

    &--scrollable &__viewport {
        overflow-y: auto;
        overscroll-behavior-y: contain;
        scrollbar-width: thin;
        scrollbar-color: #7a8696 transparent;

        &:focus-visible {
            outline: 2px solid var(--color-primary);
            outline-offset: -3px;
        }
    }

    &--spreadable.project-mockup--scrollable &__viewport {
        pointer-events: auto;
        overscroll-behavior-y: auto;
        scrollbar-width: none;
    }

    &__frame {
        position: absolute;
        inset: 0;
        z-index: 1;
        display: block;
        width: 100%;
        height: 100%;
        object-fit: fill;
        filter: none;
        pointer-events: none;
    }

    &__device--desktop {
        top: 10%;
        left: 7%;
        width: 86%;
        aspect-ratio: 3306 / 1897;

        // MacBook Air 원본 3306 × 1897, 화면 (373, 123), 2560 × 1600.
        @include viewport(11.2825%, 6.484%, 77.4349%, 84.3437%);
    }

    &__device--tablet {
        top: 4%;
        left: 31%;
        width: 38%;
        aspect-ratio: 2245 / 2930;

        // iPad Pro 세로 원본 2245 × 2930, 화면 (96, 102), 2048 × 2732.
        @include viewport(4.2762%, 3.4812%, 91.2249%, 93.2423%, list.slash(2.2%, 1.65%));
    }

    &__device--tablet.project-mockup__device--landscape {
        left: 17%;
        width: 66%;
        aspect-ratio: 2930 / 2245;

        // iPad Pro 가로 원본 2930 × 2245, 화면 (102, 101), 2732 × 2048.
        @include viewport(3.4812%, 4.4989%, 93.2423%, 91.2249%, list.slash(1.65%, 2.2%));
    }

    &__device--mobile {
        top: 2%;
        left: 37.5%;
        width: 25%;
        aspect-ratio: 1470 / 3000;

        // iPhone 원본 1470 × 3000, 화면 (75, 66), 1320 × 2868.
        @include viewport(5.102%, 2.2%, 89.7959%, 95.6%, list.slash(16.5%, 7.6%));

        .project-mockup__viewport {
            // Reserve 59px of the 440 × 956 screen for the status bar and Dynamic Island.
            top: 6.1715%;
            border-top-left-radius: 0;
            border-top-right-radius: 0;
            /* 스크롤바가 화면 너비를 차지해 오른쪽에 검은 여백이 생기지 않도록 한다. */
            scrollbar-width: none;

            &::-webkit-scrollbar {
                display: none;
            }
        }
    }

    &--multiple &__device--desktop {
        top: 6%;
        left: 1%;
        width: 86%;
    }

    &--multiple &__device--tablet {
        top: 22%;
        left: 68%;
        width: 30%;
    }

    &--multiple &__device--tablet.project-mockup__device--landscape {
        top: 44%;
        left: 60%;
        width: 38%;
    }

    &--multiple &__device--mobile {
        top: 35%;
        left: 56%;
        width: 17%;
    }
}
</style>
