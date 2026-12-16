/**
 * 유튜브 썸네일 플레이스홀더 감지.
 * maxresdefault가 없는 영상은 404가 아니라 120x90 회색 플레이스홀더를
 * 200으로 반환해 onError가 걸리지 않는다. 로드된 이미지 너비가
 * 120 이하이면 플레이스홀더로 보고 hqdefault로 교체해야 한다.
 */
export function isYouTubePlaceholderThumb(img: HTMLImageElement): boolean {
  return img.naturalWidth > 0 && img.naturalWidth <= 120;
}

export function youTubeHqThumbUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

/** 일반 <img>용: 플레이스홀더면 src를 hqdefault로 바꾼다. */
export function handleYouTubeThumbLoad(
  event: { currentTarget: HTMLImageElement },
  videoId: string,
): void {
  const img = event.currentTarget;
  if (isYouTubePlaceholderThumb(img) && !img.src.includes('hqdefault')) {
    img.src = youTubeHqThumbUrl(videoId);
  }
}
