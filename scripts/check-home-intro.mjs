import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../assets/scripts/home-intro.js', import.meta.url), 'utf8');
const storageKey = 'portfolio:home-intro-date';
const today = '2026-12-09';

function events() {
    const listeners = new Map();
    return {
        addEventListener(type, callback, options = {}) {
            if (options.signal?.aborted) return;
            const entries = listeners.get(type) ?? [];
            entries.push({ callback, once: options.once });
            listeners.set(type, entries);
            options.signal?.addEventListener('abort', () => this.removeEventListener(type, callback), { once: true });
        },
        removeEventListener(type, callback) {
            listeners.set(type, (listeners.get(type) ?? []).filter((entry) => entry.callback !== callback));
        },
        emit(type) {
            for (const entry of [...(listeners.get(type) ?? [])]) {
                if (entry.once) this.removeEventListener(type, entry.callback);
                entry.callback({ type });
            }
        },
    };
}

function visit(options = {}) {
    let elapsed = 0;
    let nextTimer = 0;
    let resolveFonts;
    let rejectFonts;
    const timers = new Map();
    const stored = new Map(options.stored ? [[storageKey, options.stored]] : []);
    const root = {
        dataset: options.systemFonts ? { systemFonts: '' } : {},
        hasAttribute(name) {
            if (name === 'data-system-fonts') return Object.hasOwn(this.dataset, 'systemFonts');
            if (name === 'data-home-intro') return Object.hasOwn(this.dataset, 'homeIntro');
            return false;
        },
        removeAttribute(name) {
            if (name === 'data-home-intro') delete this.dataset.homeIntro;
        },
    };
    const document = {
        ...events(),
        documentElement: root,
        readyState: options.readyState ?? 'loading',
        fonts: options.fontsUnsupported ? undefined : {
            ready: new Promise((resolve, reject) => { resolveFonts = resolve; rejectFonts = reject; }),
        },
    };
    const window = events();
    const setTimeout = (callback, delay = 0) => {
        const id = ++nextTimer;
        timers.set(id, { at: elapsed + delay, callback });
        return id;
    };
    const clearTimeout = (id) => timers.delete(id);
    class LocalDate extends Date {
        constructor() { super('2026-12-09T23:30:00-08:00'); }
        getFullYear() { return 2026; }
        getMonth() { return 11; }
        getDate() { return 9; }
    }
    const localStorage = {
        getItem(key) {
            if (options.storageError === 'read') throw new Error('Storage unavailable');
            return stored.get(key) ?? null;
        },
        setItem(key, value) {
            if (options.storageError === 'write') throw new Error('Storage unavailable');
            stored.set(key, value);
        },
    };
    Object.assign(window, { setTimeout, clearTimeout, localStorage });
    runInNewContext(source, {
        window, document, localStorage, Date: LocalDate, AbortController, URLSearchParams,
        location: { hash: options.hash ?? '', search: options.search ?? '' },
        navigator: { connection: { saveData: options.saveData ?? false } },
        performance: { getEntriesByType: () => [{ type: options.navigation ?? 'navigate' }] },
        matchMedia: (query) => ({ matches: options.reducedMotion && query.includes('reduced-motion') || options.reducedData && query.includes('reduced-data') || false }),
        setTimeout, clearTimeout,
        requestAnimationFrame: (callback) => setTimeout(callback, 16),
        cancelAnimationFrame: clearTimeout,
    });
    return {
        root, stored, window, document,
        async advance(milliseconds) {
            const until = elapsed + milliseconds;
            for (;;) {
                const next = [...timers].filter(([, timer]) => timer.at <= until).sort((a, b) => a[1].at - b[1].at)[0];
                if (!next) break;
                elapsed = next[1].at;
                timers.delete(next[0]);
                next[1].callback();
                await Promise.resolve();
            }
            elapsed = until;
            await Promise.resolve();
        },
        domReady() {
            document.readyState = 'interactive';
            document.emit('DOMContentLoaded');
            window.emit('DOMContentLoaded');
        },
        async fontsReady() {
            resolveFonts();
            await Promise.resolve();
            await Promise.resolve();
        },
        async fontsFailed() {
            rejectFonts(new Error('Font request failed'));
            await Promise.resolve();
            await Promise.resolve();
        },
    };
}

const first = visit();
assert.equal(first.root.dataset.homeIntro, 'loading', 'First daily visit must show the intro');
assert.equal(first.stored.get(storageKey), today, 'Daily key must use the visitor local date, including near midnight');
first.domReady();
await first.advance(20);
await first.fontsReady();
assert.equal(first.root.dataset.homeIntro, 'leaving', 'Prepared fonts must begin the exit immediately');
await first.advance(200);
assert.equal(first.root.dataset.homeIntro, undefined, 'Prepared fonts must release the intro');

const sameDay = visit({ stored: today });
assert.equal(sameDay.root.dataset.homeIntro, undefined, 'Same-day reload must skip the intro');
const nextDay = visit({ stored: '2026-12-08' });
assert.equal(nextDay.root.dataset.homeIntro, 'loading', 'The next local date must show the intro again');

for (const search of ['?intro', '?intro=1', '?ref=test&intro']) {
    const preview = visit({ search, stored: today });
    assert.equal(preview.root.dataset.homeIntro, 'loading', 'Intro parameter must bypass the daily visit limit');
    preview.domReady();
    await preview.advance(20);
    await preview.fontsReady();
    assert.equal(preview.root.dataset.homeIntro, 'loading', 'Cached fonts must not immediately close the test intro');
    await preview.advance(1180);
    assert.equal(preview.root.dataset.homeIntro, undefined, 'Test intro must release after the bounded preview');
    assert.equal(preview.stored.get(storageKey), today, 'Preview must preserve the existing daily record');
}
const previewOnly = visit({ search: '?intro' });
assert.equal(previewOnly.stored.has(storageKey), false, 'Preview must not consume the first daily visit');
for (const options of [{ storageError: 'read' }, { storageError: 'write' }, { hash: '#works' }, { navigation: 'back_forward' }, { systemFonts: true }, { saveData: true }]) {
    const preview = visit({ ...options, search: '?intro' });
    assert.equal(preview.root.dataset.homeIntro, 'loading', 'Explicit preview must work independently of ordinary eligibility');
}
for (const options of [{ reducedMotion: true }, { reducedData: true }]) {
    const preview = visit({ ...options, search: '?intro' });
    assert.equal(preview.root.dataset.homeIntro, undefined, 'Preview must continue respecting reduced effects preferences');
}
const unrelatedQuery = visit({ search: '?introductory=1', stored: today });
assert.equal(unrelatedQuery.root.dataset.homeIntro, undefined, 'Only the exact intro parameter must enable preview');

const stalled = visit();
await stalled.advance(999);
assert.equal(stalled.root.dataset.homeIntro, 'loading', 'Pending fonts may use the short loading window');
await stalled.advance(201);
assert.equal(stalled.root.dataset.homeIntro, undefined, 'Intro must release even if DOM and fonts never become ready');

for (const input of ['keydown', 'pointerdown', 'wheel', 'touchstart', 'scroll', 'hashchange', 'pagehide', 'popstate']) {
    const active = visit();
    active.window.emit(input);
    active.document.emit(input);
    assert.equal(active.root.dataset.homeIntro, undefined, `${input} must release the intro immediately`);
}

const clientNavigation = visit({ readyState: 'complete' });
await clientNavigation.advance(20);
await clientNavigation.fontsReady();
await clientNavigation.advance(200);
assert.equal(clientNavigation.root.dataset.homeIntro, undefined, 'Client-side home navigation must not wait for another DOMContentLoaded event');

const dismissed = visit();
dismissed.domReady();
await dismissed.advance(20);
dismissed.window.emit('pointerdown');
await dismissed.fontsReady();
await dismissed.advance(1200);
assert.equal(dismissed.root.dataset.homeIntro, undefined, 'Late font completion must not reopen a dismissed intro');

const fontError = visit();
fontError.domReady();
await fontError.advance(20);
await fontError.fontsFailed();
await fontError.advance(200);
assert.equal(fontError.root.dataset.homeIntro, undefined, 'A failed font request must release the intro');

const unsupported = visit({ fontsUnsupported: true });
unsupported.domReady();
await unsupported.advance(220);
assert.equal(unsupported.root.dataset.homeIntro, undefined, 'Missing font loading API must not block content');

for (const options of [
    { reducedMotion: true }, { reducedData: true }, { saveData: true }, { systemFonts: true },
    { hash: '#works' }, { navigation: 'back_forward' }, { storageError: 'read' }, { storageError: 'write' },
]) {
    const skipped = visit(options);
    assert.equal(skipped.root.dataset.homeIntro, undefined, `Intro must stay out of the way for ${JSON.stringify(options)}`);
}

console.log('Verified daily home intro, query preview, font completion, timeout, input dismissal, and fallback conditions.');
