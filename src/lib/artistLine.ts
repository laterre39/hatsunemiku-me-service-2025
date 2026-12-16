export interface ArtistInfo {
  categories: string;
  name: string;
}

/** 버전 표기 접미사 (예: "足立レイ AI" -> "足立レイ") */
const VERSION_SUFFIX =
  /\s+(AI|NT|Append|English|Japanese|Korean|Chinese|Light|Solid|Power|Sweet|Dark|Soft|Whisper|Vivid|Natural|V\d+(?:\.\d+)?)$/i;

export function normalizeArtistName(name: string): string {
  let result = name.trim();
  // "이름 (AI)" 같은 괄호 버전 표기도 제거한다.
  result = result.replace(/\s*\((?:AI|NT|Append)\)$/i, '');
  while (VERSION_SUFFIX.test(result)) {
    result = result.replace(VERSION_SUFFIX, '').trim();
  }
  return result;
}

function dedupeNames(names: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of names) {
    const name = normalizeArtistName(raw ?? '');
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(name);
  }
  return result;
}

function hasCategory(artist: ArtistInfo, category: string): boolean {
  return (artist.categories ?? '')
    .split(',')
    .map((c) => c.trim())
    .includes(category);
}

/** artistString 폴백도 feat. 양쪽을 각각 정규화·중복 제거한다. */
function cleanArtistString(value: string): string {
  const parts = value.split(/\s+feat\.\s+/i);
  if (parts.length >= 2) {
    const producers = dedupeNames(parts[0].split(','));
    const vocalists = dedupeNames(parts.slice(1).join(', ').split(','));
    if (producers.length && vocalists.length) {
      return `${producers.join(', ')} feat. ${vocalists.join(', ')}`;
    }
    return [...producers, ...vocalists].join(', ') || value.trim();
  }
  return dedupeNames(value.split(',')).join(', ') || value.trim();
}

/** 실제 VocaDB Artists 필드로 '프로듀서 feat. 보컬로이드' 줄을 만든다. */
export function buildArtistLine(
  artists: ArtistInfo[] | undefined,
  artistString: string | undefined,
): string {
  const list = artists ?? [];
  const producers = dedupeNames(
    list.filter((a) => hasCategory(a, 'Producer')).map((a) => a.name),
  );
  const vocalists = dedupeNames(
    list.filter((a) => hasCategory(a, 'Vocalist')).map((a) => a.name),
  );
  if (producers.length > 0 && vocalists.length > 0) {
    return `${producers.join(', ')} feat. ${vocalists.join(', ')}`;
  }
  if (producers.length > 0) return producers.join(', ');
  if (vocalists.length > 0) return vocalists.join(', ');
  return cleanArtistString(artistString ?? '');
}
