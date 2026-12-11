/** 이미지 메타데이터의 크기를 검증하고 반응형 파일 경로를 제공한다. 원본은 prepare:assets로 생성한 data/media.json이다. */
import dimensions from '@data/media.json';

type MediaImage = { width: number; height: number; base: string };

const images: Record<string, readonly number[] | undefined> = dimensions;

export function getMediaImage(src: string): MediaImage | undefined {
    const marker = '/assets/images/';
    const index = src.indexOf(marker);
    if (index < 0) return;
    const path = src.slice(index + marker.length);
    const size = images[path];
    if (!Array.isArray(size)) return;
    const [width, height] = size;
    if (typeof width !== 'number' || typeof height !== 'number' || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0)
        return;
    const base = src.slice(0, index) + '/assets/media/' + path.replace(/\.[^.]+$/, '');
    return { width, height, base };
}
