import { featuredWorks, summarizeWorks, workNavigation } from '../data/work-summaries.mjs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Static JSON is fetched per page; complete project records stay out of the shared JS bundle.
const outputDir = 'public/content';
await rm(outputDir, { recursive: true, force: true });
await mkdir('data/messages', { recursive: true });
for (const locale of ['ko', 'en']) {
    const works = JSON.parse(await readFile(`data/works/${locale}.json`, 'utf8'));
    const directory = join(outputDir, locale);
    await mkdir(join(directory, 'works'), { recursive: true });
    const messages = JSON.parse(await readFile(`i18n/${locale}.json`, 'utf8'));
    const { journey, highlights, ...sharedContent } = messages.content;
    await writeFile(`data/messages/${locale}.json`, JSON.stringify({ ...messages, content: sharedContent }));
    await writeFile(join(directory, 'journey.json'), JSON.stringify({ journey, highlights }));
    await writeFile(join(directory, 'featured.json'), JSON.stringify(featuredWorks(works.career)));
    for (const [variant, items] of Object.entries(works)) {
        await mkdir(join(directory, 'works', variant), { recursive: true });
        const navigation = workNavigation(items);
        await writeFile(join(directory, `navigation-${variant}.json`), JSON.stringify(navigation));
        await writeFile(join(directory, `works-${variant}.json`), JSON.stringify(summarizeWorks(items)));
        for (const work of items) await writeFile(join(directory, 'works', variant, `${work.id}.json`), JSON.stringify(work));
    }
}
