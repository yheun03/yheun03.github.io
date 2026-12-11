import { mkdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

// Run after editing project titles or replacing social-preview source illustrations.
const directory = 'assets/images/common/og';
const works = JSON.parse(await readFile('data/works/ko.json', 'utf8'));
const detailsOnly = process.argv.includes('--details-only');
const logo = (await readFile('assets/icons/logo-eun.svg', 'utf8')).replace(/<svg[^>]*>/, '').replace('</svg>', '');
const escape = (value) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[character]);
const textWidth = (value) => [...value].reduce((width, character) => width + (/[^\x00-\x7F]/.test(character) ? 2 : 1), 0);
function lines(value, limit = 18) {
    const result = [''];
    for (const word of value.split(/\s+/)) {
        if (textWidth(word) > limit) {
            if (result.at(-1)) result.push('');
            for (const character of word) {
                if (textWidth(result.at(-1) + character) > limit) result.push('');
                result[result.length - 1] += character;
            }
        } else if (result.at(-1) && textWidth(`${result.at(-1)} ${word}`) > limit) {
            result.push(word);
        } else {
            result[result.length - 1] += `${result.at(-1) ? ' ' : ''}${word}`;
        }
    }
    return result;
}
const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><style>text{font-family:'Apple SD Gothic Neo',sans-serif;fill:#191919}.muted{fill:#626262}</style>${body}</svg>`);
async function card({ name, title, label, subtitle, source, illustration = false, section = false }) {
    const titleLines = lines(title.replace(/\(/g, ' ('));
    const fontSize = section ? 76 : titleLines.length > 3 ? 46 : 54;
    const layers = [];
    if (illustration && source) {
        layers.push({ input: await sharp(source).resize(735, 536, { fit: 'cover' }).png().toBuffer(), left: 465, top: 94 });
    }
    if (source) {
        if (!illustration) {
            const { width, height } = await sharp(source).metadata();
            const mobile = /_MO\./i.test(source) || (!/_PC\.|_TB\./i.test(source) && width / height < 0.9);
            const previewWidth = mobile ? 200 : 554;
            const previewHeight = Math.min(344, Math.round(height * previewWidth / width));
            // 긴 페이지는 상단을 보여 주고, 모바일 캡처는 좁은 폭을 유지한다.
            const preview = await sharp(source).resize({ width: previewWidth }).extract({ left: 0, top: 0, width: previewWidth, height: previewHeight }).png().toBuffer();
            layers.push({ input: svg('<rect x="572" y="146" width="572" height="364" rx="6" fill="#f5f5f5"/>'), left: 0, top: 0 });
            layers.push({ input: preview, left: 572 + Math.round((572 - previewWidth) / 2), top: 157 + Math.round((344 - previewHeight) / 2) });
        }
    }
    layers.push({ input: svg(`
        <defs>
            <linearGradient id="fade"><stop stop-color="#f5f5f5"/><stop offset="1" stop-color="#f5f5f5" stop-opacity="0"/></linearGradient>
            <linearGradient id="top-fade" x2="0" y2="1"><stop stop-color="#f5f5f5"/><stop offset="1" stop-color="#f5f5f5" stop-opacity="0"/></linearGradient>
        </defs>
        <rect x="465" y="94" width="85" height="536" fill="url(#fade)"/>
        <rect x="465" y="94" width="735" height="24" fill="url(#top-fade)"/>
        <g transform="translate(59 27) scale(.55)">${logo}</g>
        <text x="1136" y="70" text-anchor="end" font-size="25" font-weight="600" letter-spacing="2">PORTFOLIO</text>
        <text x="64" y="155" font-size="19" font-weight="600" letter-spacing="1.2" style="fill:#2354d8">${escape(label.toUpperCase())}</text>
        ${titleLines.map((line, index) => `<text x="64" y="${(section ? 270 : 235) + index * (fontSize + 10)}" font-size="${fontSize}" font-weight="700" letter-spacing="-1.5">${escape(line)}</text>`).join('')}
        ${lines(subtitle, 32).slice(0, 2).map((line, index) => `<text x="66" y="${(section ? 368 : 438) + index * 27}" font-size="${section ? 23 : 21}" class="muted">${escape(line)}</text>`).join('')}
        <text x="66" y="${section ? 466 : 523}" font-size="${section ? 30 : 22}" font-weight="600">은영환 / 웹 퍼블리셔</text>
        <text x="67" y="${section ? 500 : 550}" font-size="${section ? 20 : 16}" letter-spacing=".7" class="muted">YOUNGHWAN EUN / WEB PUBLISHER</text>
        <text x="67" y="583" font-size="21">yheun03.github.io</text>
    `), left: 0, top: 0 });
    const composition = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#f5f5f5' } }).composite(layers).png().toBuffer();
    // 메인과 같은 안전 여백을 적용하고, 글자와 캡처의 비율은 유지한다.
    await sharp(composition)
        .resize({ width: 1008 })
        .extend({ left: 96, right: 96, top: 50, bottom: 51, background: '#f5f5f5' })
        .jpeg({ quality: 94, mozjpeg: true })
        .toFile(`${directory}/${name}.jpg`);
}
await mkdir(directory, { recursive: true });
if (!detailsOnly) for (const [name, title, label, subtitle] of [
    ['about', '나의 이야기', 'About me', '디자인을 웹 화면으로 구현합니다.'],
    ['journey', '경력과 성장', 'Career & education', '배우고 만들며 쌓아 온 경험입니다.'],
    ['projects', '실무 프로젝트', 'Selected work', '기업 웹사이트부터 업무 시스템까지.'],
    ['personal', '개인 프로젝트', 'Personal projects', '아이디어를 직접 화면으로 만듭니다.'],
]) await card({ name, title, label, subtitle, source: `${directory}/sources/${name}.png`, illustration: true, section: true });
for (const [variant, items] of Object.entries(works)) {
    for (const work of items) {
        const capture = [work.thumbnail, ...work.captures].find((path) => path && !/placeholder|\.svg$/i.test(path));
        await card({
            name: `${variant}-${work.id}`, title: work.title,
            label: variant === 'career' ? '실무 프로젝트' : '개인 프로젝트',
            subtitle: work.languages.slice(0, 3).join(', '),
            source: capture ? capture.replace(/^\/assets\//, 'assets/') : undefined,
        });
    }
}
console.log(`Generated ${(detailsOnly ? 0 : 4) + Object.values(works).flat().length} social preview cards at 1200 x 630.`);
