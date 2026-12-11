/** 프로젝트 카드와 상세 화면에서 원본 캡처가 없는 이미지를 판별한다. */
export function isPlaceholderCapture(src: string | undefined | null) {
    return !src || /placeholder/i.test(src);
}
