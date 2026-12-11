import type { CaptureDevice } from '@data/works';

/** 신규 캡처는 파일명 접미사로 기기를 명시한다. */
export function captureDeviceFromFilename(src: string): CaptureDevice | undefined {
    const suffix = /_(PC|TB|MO)\.[^./]+$/i.exec(src)?.[1]?.toUpperCase();
    if (suffix === 'PC') return 'desktop';
    if (suffix === 'TB') return 'tablet';
    if (suffix === 'MO') return 'mobile';
}

/** 프로젝트 카드와 상세 화면에서 원본 캡처가 없는 이미지를 판별한다. */
export function isPlaceholderCapture(src: string | undefined | null) {
    return !src || /placeholder/i.test(src);
}
