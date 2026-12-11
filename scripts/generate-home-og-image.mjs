import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

const directory = 'assets/images/common/og';
const logo = (await readFile('assets/icons/logo-eun.svg', 'utf8')).replace(/<svg[^>]*>/, '').replace('</svg>', '');
// 너비만 지정해 일러스트의 원래 비율을 유지하고, 카드 바깥 부분만 자른다.
const illustration = await sharp(`${directory}/sources/home.png`).resize({ width: 735 }).extract({ left: 0, top: 0, width: 735, height: 536 }).png().toBuffer();
const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
        <linearGradient id="fade"><stop stop-color="#f5f5f5"/><stop offset="1" stop-color="#f5f5f5" stop-opacity="0"/></linearGradient>
        <linearGradient id="top-fade" x2="0" y2="1"><stop stop-color="#f5f5f5"/><stop offset="1" stop-color="#f5f5f5" stop-opacity="0"/></linearGradient>
    </defs>
    <rect x="465" y="94" width="85" height="536" fill="url(#fade)"/>
    <rect x="465" y="94" width="735" height="24" fill="url(#top-fade)"/>
    <g transform="translate(59 27) scale(.55)">${logo}</g>
    <g font-family="'Apple SD Gothic Neo', sans-serif" fill="#191919">
        <text x="1136" y="70" text-anchor="end" font-size="25" font-weight="600" letter-spacing="2">PORTFOLIO</text>
        <text x="64" y="314" font-size="132" font-weight="700" letter-spacing="-6">은영환</text>
        <text x="67" y="370" font-size="33" font-weight="600" letter-spacing="1">YOUNGHWAN EUN</text>
        <text x="66" y="466" font-size="36" font-weight="600" letter-spacing="-1">웹 퍼블리셔</text>
        <text x="67" y="500" font-size="23" font-weight="500" letter-spacing="1.4">WEB PUBLISHER</text>
        <text x="67" y="583" font-size="21">yheun03.github.io</text>
    </g>
</svg>`);

const composition = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#f5f5f5' } })
    .composite([{ input: illustration, left: 465, top: 94 }, { input: overlay, left: 0, top: 0 }])
    .png().toBuffer();
// 공유 카드에서 가장자리가 잘려도 핵심 내용이 남도록 바깥 여백을 둔다.
await sharp(composition)
    .resize({ width: 1008 })
    .extend({ left: 96, right: 96, top: 50, bottom: 51, background: '#f5f5f5' })
    .jpeg({ quality: 94, mozjpeg: true })
    .toFile(`${directory}/home.jpg`);
console.log('Generated home social preview at 1200 x 630 with Apple SD Gothic Neo.');
