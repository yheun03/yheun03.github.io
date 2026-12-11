<template>
    <section id="hello" class="home-hero" aria-labelledby="hero-title">
        <header class="home-hero__heading">
            <h1 id="hero-title">
                <span class="home-hero__line">WEB</span>
                <span class="home-hero__line home-hero__line--blue">PUBLISHER<span class="home-hero__period">.</span></span>
                <span class="visually-hidden">{{ copy('은영환 웹 퍼블리셔 포트폴리오', 'Younghwan Eun, web publisher portfolio') }}</span>
            </h1>
            <div class="home-hero__intro">
                <p>
                    {{
                        copy(
                            '디자인을 웹 화면으로 구현하는 웹 퍼블리셔 은영환입니다.',
                            'I’m Younghwan Eun, a web publisher who turns designs into working interfaces.',
                        )
                    }}
                </p>
            </div>
        </header>
        <div class="home-hero__body">
            <div class="home-hero__summary" data-reveal>
                <dl class="home-hero__stats">
                    <div v-for="stat in stats" :key="stat.label">
                        <dt>{{ stat.label }}</dt>
                        <dd>
                            {{ stat.value }}<span>{{ stat.suffix }}</span>
                        </dd>
                    </div>
                </dl>
                <a class="home-hero__work-link base-text-link" href="#works"
                    >{{ copy('작업 보기', 'Explore work') }} <span aria-hidden="true">↗</span></a
                >
            </div>
            <figure class="home-hero__art" aria-hidden="true" data-reveal>
                <AppMediaImage
                    :src="resolveAppPath('/assets/images/editorial/blue-composition.webp')"
                    alt=""
                    sizes="(min-width: 1001px) 25vw, 43vw"
                    priority
                />
            </figure>
            <figure class="home-hero__feature" data-reveal>
                <NuxtLink
                    to="/projects/framework"
                    class="home-hero__visual"
                    :aria-label="copy('조앤소프트 프레임워크 프로젝트 보기', 'Explore the Jonsoft framework project')"
                >
                    <AppProjectDeviceMockup
                        src="/assets/images/projects/framework/captures/framework-dashboard_PC.webp"
                        :alt="copy('조앤소프트 프레임워크 실제 화면', 'Jonsoft framework interface')"
                        sizes="(min-width: 1001px) 38vw, (min-width: 641px) 74vw, 76vw"
                        capture-sizes="(min-width: 1001px) 29vw, (min-width: 641px) 57vw, 59vw"
                        eager
                    />
                    <span class="home-hero__visual-arrow" aria-hidden="true">↗</span>
                </NuxtLink>
                <figcaption>{{ copy('조앤소프트 프레임워크', 'Jonsoft Framework') }}</figcaption>
            </figure>
        </div>
    </section>
</template>

<script setup lang="ts">
const { locale, content } = useLocale();
const { resolveAppPath } = useAppPath();
const copy = (ko: string, en: string) => (locale.value === 'ko' ? ko : en);
const stats = computed(() => [...content.value.profile.stats].reverse());
</script>
