import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { responsiveWidths } from '../data/responsive-widths.mjs';
import sharp from 'sharp';

const sourceDir = 'assets/images';
const outputDir = 'public/assets/media';
// 변환 옵션이나 반응형 크기가 바뀌면 이전 생성물도 다시 만든다.
const transformModified = Math.max(
    (await stat(new URL(import.meta.url))).mtimeMs,
    (await stat(new URL('../data/responsive-widths.mjs', import.meta.url))).mtimeMs,
);
const manifest = {};
const expected = new Set();
async function collect(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    const nested = await Promise.all(entries.map((entry) => (entry.isDirectory() ? collect(join(directory, entry.name)) : [join(directory, entry.name)])));
    return nested.flat();
}
// 래스터 로고도 반응형 복사본을 만들고 SVG와 소셜 미리보기는 원본을 유지한다.
const files = (await collect(sourceDir)).filter((file) => /\.(?:webp|jpe?g|png)$/i.test(file) && !/\/common\//.test(file));
for (const file of files) {
    const { width, height } = await sharp(file).metadata();
    if (!width || !height) continue;
    const widths = responsiveWidths(width);
    const name = relative(sourceDir, file).replace(/\.[^.]+$/, '');
    const modified = Math.max((await stat(file)).mtimeMs, transformModified);
    for (const size of widths) {
        const output = join(outputDir, `${name}-${size}.webp`);
        expected.add(output);
        // Static desktop mockups only expose the top 16:10 screen, not the full page.
        if (name.startsWith('projects/')) {
            const preview = join(outputDir, `${name}-preview-${size}.webp`);
            expected.add(preview);
            const cachedPreview = await stat(preview).catch(() => null);
            if (!cachedPreview || cachedPreview.mtimeMs < modified) {
                await mkdir(dirname(preview), { recursive: true });
                await sharp(file).rotate().resize({
                    width: size,
                    height: Math.max(1, Math.min(Math.round(size * height / width), Math.round(size / 1.6))),
                    fit: 'cover',
                    position: 'top',
                    withoutEnlargement: true,
                }).webp({ quality: 80, effort: 5 }).toFile(preview);
            }
        }
        const cached = await stat(output).catch(() => null);
        if (cached && cached.mtimeMs >= modified) continue;
        await mkdir(dirname(output), { recursive: true });
        await sharp(file).rotate().resize({ width: size, withoutEnlargement: true }).webp({ quality: name.startsWith('companies/') ? 72 : 80, effort: 5 }).toFile(output);
    }
    // The capture rail only displays the top of each screenshot at 112 x 63 CSS pixels.
    if (name.startsWith('projects/')) {
        const thumbnail = join(outputDir, `${name}-thumb.webp`);
        expected.add(thumbnail);
        const cached = await stat(thumbnail).catch(() => null);
        if (!cached || cached.mtimeMs < modified) {
            await mkdir(dirname(thumbnail), { recursive: true });
            await sharp(file).rotate().resize(224, 126, { fit: 'cover', position: 'top' }).webp({ quality: 80, effort: 5 }).toFile(thumbnail);
        }
    }
    manifest[relative(sourceDir, file)] = [width, height];
}
for (const file of await collect(outputDir).catch(() => [])) {
    if (!expected.has(file)) await rm(file);
}
const rows = Object.entries(manifest).map(([path, size]) => `  ${JSON.stringify(path)}: ${JSON.stringify(size)}`);
const content = `{\n${rows.join(',\n')}\n}\n`;
const manifestPath = 'data/media.json';
if ((await readFile(manifestPath, 'utf8').catch(() => '')) !== content) await writeFile(manifestPath, content);
console.log(`Prepared responsive images for ${files.length} sources.`);
