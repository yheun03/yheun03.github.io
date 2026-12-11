import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { pageModifiedDates, searchReferenceUpdated } from '../data/site-metadata.mjs';

// Reviewed capture types: long desktop pages must not be confused with mobile UI.
const expectedCaptureDevices = {
    'smart-factory-gov': ['desktop', 'desktop', 'desktop', 'mobile', 'mobile'],
    'company-renewal-2022': ['desktop', 'mobile'],
};

const directory = '.output/public';
const forbiddenSeparator = new RegExp(`${String.fromCodePoint(0xb7)}|&middot;|&#(?:0*183|x0*b7);|\\\\u00b7`, 'i');
const textExtensions = /\.(?:html|json|xml|txt|js|css|svg|webmanifest)$/i;
const outputEntries = await readdir(directory, { recursive: true, withFileTypes: true });
for (const entry of outputEntries) {
    if (!entry.isFile() || !textExtensions.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    const text = await readFile(path, 'utf8');
    assert.ok(!forbiddenSeparator.test(text), `${path}: disallowed U+00B7 separator`);
}
const origin = 'https://yheun03.github.io';
const checkAnalytics = process.argv.includes('--analytics');
const koreanWorks = JSON.parse(await readFile('data/works/ko.json', 'utf8'));
const projectsByPath = new Map(Object.entries(koreanWorks).flatMap(([variant, items]) =>
    items.map((work) => [`/${variant === 'career' ? 'projects' : 'personal'}/${work.id}/`, work]),
));
const sitemap = await readFile(join(directory, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.ok(urls.length > 0, 'Sitemap must contain public URLs');
assert.equal(new Set(urls).size, urls.length, 'Sitemap contains duplicate URLs');
const sitemapIndex = await readFile(join(directory, 'sitemap-index.xml'), 'utf8');
assert.ok(/<sitemapindex\s+xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/.test(sitemapIndex), 'Sitemap index must use the sitemap namespace');
assert.deepEqual([...sitemapIndex.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]), [`${origin}/sitemap.xml`], 'Sitemap index must reference the canonical sitemap');
assert.equal((await readFile(join(directory, 'sitemap.txt'), 'utf8')).trim(), urls.join('\n'), 'Text sitemap must match the XML sitemap');
const assets = new Set();
for (const url of urls) {
    const parsedUrl = new URL(url);
    assert.equal(parsedUrl.origin, origin, `${url}: sitemap URL must belong to the Search Console property`);
    assert.ok(!parsedUrl.search && !parsedUrl.hash, `${url}: sitemap URL must not contain query parameters or fragments`);
    const pathname = parsedUrl.pathname;
    const html = await readFile(join(directory, pathname, 'index.html'), 'utf8');
    assert.ok(/<html\b[^>]*\blang="ko"/.test(html), `${pathname}: missing default document language`);
    assert.ok(/<title>[^<]+<\/title>/.test(html), `${pathname}: missing title`);
    assert.equal((html.match(/<main\b/g) ?? []).length, 1, `${pathname}: one main landmark is required`);
    assert.ok(/<main\b[^>]*\bid="main-content"[^>]*\btabindex="-1"/.test(html), `${pathname}: missing focusable skip-link target`);
    assert.ok(/<a\b[^>]*\bhref="#main-content"/.test(html), `${pathname}: missing skip link`);
    if (checkAnalytics) {
        const gtm = /'dataLayer','(GTM-[A-Z0-9]+)'/.exec(html)?.[1];
        assert.ok(gtm, `${pathname}: missing GTM loader`);
        assert.ok(html.includes(`https://www.googletagmanager.com/ns.html?id=${gtm}`), `${pathname}: missing GTM noscript`);
        assert.ok(html.includes('https://wcs.pstatic.net/wcslog.js'), `${pathname}: missing Naver Analytics loader`);
        assert.ok(/wcs_add\.wa = '[a-f0-9]+'/i.test(html), `${pathname}: missing Naver Analytics ID`);
        assert.ok(/<meta name="google-site-verification" content="[^"]+"/.test(html), `${pathname}: missing Google verification`);
    }
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `${pathname}: one h1 is required`);
    const priorityImages = [...html.matchAll(/<img\b[^>]*\bfetchpriority="high"[^>]*>/g)];
    const imagePreloads = [...html.matchAll(/<link\b[^>]*\brel="preload"[^>]*\bas="image"[^>]*>/g)];
    // 화면별 대표 이미지에만 우선순위를 주고 사전 로딩은 하나로 제한한다.
    assert.ok(priorityImages.length <= 2, `${pathname}: competing high-priority images`);
    assert.ok(imagePreloads.length <= 1, `${pathname}: competing image preloads`);
    assert.ok(html.includes(`rel="canonical" href="${url}"`), `${pathname}: canonical mismatch`);
    assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1, `${pathname}: canonical must be unique`);
    assert.ok(/<link\b[^>]*href="\/llms\.txt"/.test(html), `${pathname}: missing public reference document link`);
    assert.ok(!/<meta name="robots" content="noindex/.test(html), `${pathname}: public page is noindex`);
    assert.ok(/<meta name="description" content="[^"]+"/.test(html), `${pathname}: missing description`);
    assert.ok(html.includes(`property="og:url" content="${url}"`), `${pathname}: Open Graph URL mismatch`);
    for (const name of ['og:image:alt', 'twitter:image:alt']) {
        assert.ok(new RegExp(`<meta (?:name|property)="${name}" content="[^"]+"`).test(html), `${pathname}: missing ${name}`);
    }
    for (const [, imageUrl] of html.matchAll(/<meta (?:name|property)="(?:og:image|twitter:image)" content="([^"]+)"/g)) {
        const image = new URL(imageUrl);
        if (image.origin === origin) assets.add(image.pathname);
    }
    const scripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    assert.equal(scripts.length, 1, `${pathname}: one structured-data graph is required`);
    const { '@graph': graph } = JSON.parse(scripts[0][1]);
    assert.ok(
        graph.some((node) => node['@type'] === 'Person' && node['@id'] === `${origin}/#person`),
        `${pathname}: inconsistent identity`,
    );
    assert.ok(!graph.some((node) => node['@type'] === 'FAQPage'), `${pathname}: unexpected FAQ schema`);
    const webpage = graph.find((node) => node['@id'] === `${url}#webpage`);
    assert.equal(webpage?.url, url, `${pathname}: structured-data URL mismatch`);
    assert.equal(webpage?.inLanguage, 'ko', `${pathname}: structured-data language mismatch`);
    assert.equal(webpage?.author?.['@id'], `${origin}/#person`, `${pathname}: missing page author`);
    if (webpage?.['@type'] === 'ProfilePage') {
        for (const field of ['dateCreated', 'dateModified']) {
            const value = webpage[field];
            if (value === undefined) continue;
            assert.match(value, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/, `${pathname}: ${field} must include time and timezone`);
            assert.ok(Number.isFinite(Date.parse(value)), `${pathname}: ${field} must be a valid datetime`);
        }
    }
    const reviewedDate = pageModifiedDates[pathname];
    if (reviewedDate) {
        assert.equal(webpage?.dateModified?.slice(0, 10), reviewedDate, `${pathname}: reviewed date differs from structured data`);
        assert.ok(sitemap.includes(`<loc>${url}</loc><lastmod>${reviewedDate}</lastmod>`), `${pathname}: reviewed date differs from sitemap`);
    }
    const project = projectsByPath.get(pathname);
    if (project) {
        assert.equal(webpage?.mainEntity?.['@type'], 'CreativeWork', `${pathname}: project entity is missing`);
        assert.equal(webpage.mainEntity.name, project.title, `${pathname}: entity title differs from project content`);
        assert.equal(webpage.mainEntity.description, project.introduction, `${pathname}: entity description differs from project content`);
        assert.equal(webpage.mainEntity.url, url, `${pathname}: project entity URL mismatch`);
        assert.equal(webpage.mainEntity.author?.['@id'], `${origin}/#person`, `${pathname}: project entity author mismatch`);
        assert.equal(webpage.mainEntity.mainEntityOfPage?.['@id'], `${url}#webpage`, `${pathname}: project entity page reference mismatch`);
    }
    if (html.includes('property="og:type" content="article"')) {
        assert.ok(html.includes(`property="article:author" content="${origin}/about/"`), `${pathname}: article author must link to the profile`);
    } else {
        assert.ok(!/property="article:(?:published_time|modified_time)"/.test(html), `${pathname}: non-article page has article dates`);
    }

    for (const link of webpage?.significantLink ?? []) {
        assert.doesNotThrow(() => new URL(link), `${pathname}: structured-data link must be absolute`);
    }
    if (webpage?.mainEntity?.['@type'] === 'ItemList') {
        const cards = [...html.matchAll(/<a\b([^>]+)>/g)].filter(([, tag]) => /class="[^"]*\bgallery-card\b[^"]*"/.test(tag));
        const visibleUrls = cards.map(([, tag]) => new URL(`${/href="([^"]+)"/.exec(tag)[1].replace(/\/$/, '')}/`, origin).href);
        assert.equal(webpage.mainEntity.numberOfItems, visibleUrls.length, `${pathname}: list count differs from visible cards`);
        assert.deepEqual(webpage.mainEntity.itemListElement.map((item) => item.url), visibleUrls, `${pathname}: list order differs from visible cards`);
    }
    for (const [, tag] of html.matchAll(/<img\b([^>]+)>/g)) {
        const src = /\bsrc="([^"]+)"/.exec(tag)?.[1];
        assert.ok(/(?:^|\s)alt(?:=|\s|$)/.test(tag), `${pathname}: image missing alt`);
        assert.ok(/\bdraggable="false"/.test(tag), `${pathname}: native image dragging must be disabled`);
        if (/(?:^|\s)class="[^"]*\bproject-mockup__frame\b/.test(tag)) {
            assert.ok(/(?:^|\s)alt(?:="")?(?=\s|$)/.test(tag) && /\baria-hidden="true"/.test(tag), `${pathname}: decorative device frame must stay hidden`);
        } else if (src?.includes('/projects/') && !src.endsWith('-thumb.webp')) {
            assert.ok(/(?:^|\s)alt="[^"]+"/.test(tag), `${pathname}: project capture needs descriptive alt`);
        }
        assert.ok(/\bwidth="\d+"/.test(tag) && /\bheight="\d+"/.test(tag), `${pathname}: image missing dimensions`);
        if (src?.startsWith('/')) assets.add(src);
        for (const item of (/\bsrcset="([^"]+)"/.exec(tag)?.[1] ?? '').split(',')) {
            const path = item.trim().split(/\s+/)[0];
            if (path.startsWith('/')) assets.add(path);
        }
    }
}
const robots = await readFile(join(directory, 'robots.txt'), 'utf8');
assert.ok(/^User-agent:\s*\*$/m.test(robots) && /^Allow:\s*\/$/m.test(robots), 'Public pages must remain crawlable');
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`), 'robots.txt must declare the canonical sitemap');
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap-index.xml`), 'robots.txt must declare the sitemap index');
const reference = await readFile(join(directory, 'llms.txt'), 'utf8');
assert.ok(reference.includes(`이 문서 갱신일: ${searchReferenceUpdated}`), 'Reference review date differs from source');
for (const [path, project] of projectsByPath) {
    assert.ok(reference.includes(`${origin}${path}`), `${path}: reference document is missing the project URL`);
    assert.ok(reference.includes(`담당 역할: ${project.role}`), `${path}: reference role differs from visible project content`);
}
const homeHtml = await readFile(join(directory, 'index.html'), 'utf8');
const fontLoader = /<script\b[^>]*data-hid="primary-font-preload"[^>]*>([\s\S]*?)<\/script>/.exec(homeHtml)?.[1];
assert.ok(fontLoader, 'Primary font preload must be present before the app initializes');
const primaryFont = /link\.href=("[^"]+")/.exec(fontLoader)?.[1];
assert.ok(primaryFont, 'Primary font preload URL must be explicit');
const fontPath = JSON.parse(primaryFont);
assert.ok((await stat(join(directory, fontPath))).size < 64 * 1024, 'Preload must use a small subset instead of the full font');
const entryStylesheet = /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]*entry\.[^"]+\.css)"/.exec(homeHtml)?.[1];
assert.ok(entryStylesheet, 'Shared stylesheet must be present');
const entryCss = await readFile(join(directory, entryStylesheet), 'utf8');
assert.ok(entryCss.includes(fontPath.split('/').at(-1)), 'Preload and CSS must reuse the same font file');
const fontFaces = [...entryCss.matchAll(/@font-face\{[^}]+\}/g)].map((match) => match[0]).filter((face) => face.includes('Pretendard'));
assert.ok(fontFaces.length && fontFaces.every((face) => face.includes('font-display:optional')), 'Late fonts must not replace already visible text');
for (const systemFonts of [false, true]) {
    const links = [];
    runInNewContext(fontLoader, { document: {
        documentElement: { hasAttribute: () => systemFonts },
        createElement: () => ({}),
        head: { append: (link) => links.push(link) },
    } });
    assert.equal(links.length, systemFonts ? 0 : 1, 'Font preload must respect data-saving mode');
    if (links.length) assert.equal(links[0].crossOrigin, 'anonymous', 'Font preload must reuse the CSS request credentials mode');
}
assert.ok(/class="app-intro" aria-hidden="true"/.test(homeHtml), 'Home intro must remain decorative');
assert.ok(homeHtml.includes('portfolio:home-intro-date'), 'Home intro initializer must be included in the static document');
assert.ok(/html\[data-home-intro\] \.app-intro\{/.test(homeHtml), 'Intro visibility rules must target only the overlay');
const heroArt = /<figure\b[^>]*class="home-hero__art"[^>]*>([\s\S]*?)<\/figure>/.exec(homeHtml)?.[1] ?? '';
assert.ok(/<img\b[^>]*loading="eager"[^>]*fetchpriority="high"/.test(heroArt), 'Home LCP image must load eagerly with high priority');
const homeHeading = /<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(homeHtml)?.[1] ?? '';
assert.ok(homeHeading.includes('웹 퍼블리셔 포트폴리오'), 'Home heading must describe the portfolio');
const errorHtml = await readFile(join(directory, '404.html'), 'utf8');
assert.ok(/<meta name="robots" content="noindex/.test(errorHtml), 'Error page must be noindex');
assert.ok(/<title>[^<]+<\/title>/.test(errorHtml), 'Error fallback must have a page title');
assert.ok(/<noscript id="error-fallback"><main>/.test(errorHtml), 'Error fallback must provide content without JavaScript');
for (const path of assets) assert.ok((await stat(join(directory, decodeURI(path)))).isFile(), `Missing image: ${path}`);
for (const locale of ['ko', 'en']) {
    const messages = JSON.parse(await readFile(`i18n/${locale}.json`, 'utf8'));
    const journey = JSON.parse(await readFile(join(directory, 'content', locale, 'journey.json'), 'utf8'));
    assert.deepEqual(journey, { journey: messages.content.journey, highlights: messages.content.highlights }, `${locale}: journey content differs from source`);
    const shared = JSON.parse(await readFile(`data/messages/${locale}.json`, 'utf8'));
    assert.ok(!('journey' in shared.content) && !('highlights' in shared.content), `${locale}: route content must stay out of shared messages`);
    const source = JSON.parse(await readFile(`data/works/${locale}.json`, 'utf8'));
    for (const [variant, items] of Object.entries(source)) {
        const list = JSON.parse(await readFile(join(directory, 'content', locale, `works-${variant}.json`), 'utf8'));
        assert.equal(list.length, items.length, `${locale}/${variant}: summary count mismatch`);
        for (const work of items) {
            const record = JSON.parse(await readFile(join(directory, 'content', locale, 'works', variant, `${work.id}.json`), 'utf8'));
            assert.deepEqual(record, work, `${locale}/${work.id}: static record differs from source`);
            const images = new Set([...work.captures, ...Object.values(work.mockup ?? {}), work.thumbnail].filter(Boolean));
            const deviceBySuffix = { PC: 'desktop', TB: 'tablet', MO: 'mobile' };
            for (const src of work.captures) {
                if (/placeholder/i.test(src)) continue;
                const suffix = /_(PC|TB|MO)\.webp$/.exec(src)?.[1];
                assert.ok(suffix, `${locale}/${work.id}: capture filename needs a PC, TB or MO suffix: ${src}`);
                if (work.captureDevices?.[src]) {
                    assert.equal(deviceBySuffix[suffix], work.captureDevices[src], `${locale}/${work.id}: filename and capture device differ`);
                }
            }
            for (const [device, src] of Object.entries(work.mockup ?? {})) {
                assert.ok(work.captures.includes(src), `${locale}/${work.id}: mockup references a missing capture`);
                const suffix = /_(PC|TB|MO)\.webp$/.exec(src)?.[1];
                assert.equal(deviceBySuffix[suffix], device, `${locale}/${work.id}: filename and mockup device differ`);
            }
            for (const src of images) {
                if (!src.startsWith('/assets/')) continue;
                assert.ok((await stat(join(directory, src))).isFile(), `${locale}/${work.id}: missing project asset ${src}`);
            }
            for (const [src, device] of Object.entries(work.captureDevices ?? {})) {
                assert.ok(work.captures.includes(src), `${locale}/${work.id}: device mapping references a missing capture`);
                assert.ok(['desktop', 'tablet', 'mobile'].includes(device), `${locale}/${work.id}: unsupported capture device`);
            }
            const summary = list.find((item) => item.id === work.id);
            const coverDevice = work.captureDevices?.[work.captures[0]];
            assert.deepEqual(summary?.captureDevices, coverDevice ? { [work.captures[0]]: coverDevice } : undefined, `${locale}/${work.id}: summary cover device differs from source`);
            if (expectedCaptureDevices[work.id]) {
                assert.deepEqual(
                    work.captures.map((src) => work.captureDevices?.[src]),
                    expectedCaptureDevices[work.id],
                    `${locale}/${work.id}: desktop and mobile captures must retain their reviewed device types`,
                );
            }
        }
    }
}
console.log(`Verified ${urls.length} canonical pages, ${assets.size} image resources, and both locales' project records.`);
