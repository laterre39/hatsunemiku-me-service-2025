/** API 입력 검증 헬퍼. 기존 정상 입력은 통과시키고 형식 오류만 400으로 거른다. */

export function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidDateValue(value: unknown): boolean {
  if (typeof value !== 'string' && !(value instanceof Date)) return false;
  return !Number.isNaN(new Date(value).getTime());
}

/** YouTube 영상 ID는 영숫자·하이픈·언더스코어 11자. */
export function isYouTubeVideoId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{11}$/.test(value);
}

export function isEmail(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  );
}

/** 다중 삭제 ids 원소 타입 검증. 정수 PK와 문자열 PK(cuid) 모두 지원. */
export function isValidIds(ids: unknown, kind: 'int'): ids is number[];
export function isValidIds(ids: unknown, kind: 'string'): ids is string[];
export function isValidIds(
  ids: unknown,
  kind: 'int' | 'string',
): ids is (number | string)[] {
  if (!Array.isArray(ids) || ids.length === 0) return false;
  return ids.every((id) =>
    kind === 'int'
      ? typeof id === 'number' && Number.isInteger(id) && id > 0
      : typeof id === 'string' && id.length > 0,
  );
}

/**
 * YouTube 플레이리스트 ID 정규화.
 * 전체 URL(https://www.youtube.com/playlist?list=PL...&si=...)이나
 * "PL...&si=..."처럼 쿼리 꼬리가 붙은 값을 붙여넣어도 ID만 뽑는다.
 * 정규화할 수 없으면 null.
 */
export function normalizeYouTubePlaylistId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  let candidate = value.trim();
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    candidate = url.searchParams.get('list') ?? '';
  } catch {
    // URL이 아니면 ID 뒤에 붙은 쿼리 꼬리(&si=..., ?...)를 잘라낸다.
    candidate = candidate.split(/[&?#\s]/)[0];
  }
  return /^[A-Za-z0-9_-]{10,}$/.test(candidate) ? candidate : null;
}
