import { unstable_cache } from 'next/cache';

/**
 * 생일 모달 프로필 이미지.
 *
 * DB에는 캐릭터 이름과 대표 색상만 있으므로, 이미지는 VocaDB 아티스트
 * 검색의 MainPicture에서 가져온다. 색상은 기존 DB 값을 그대로 쓴다.
 * 조회 결과는 이름별로 하루 동안 서버 캐시에 보관한다.
 */

export interface BirthdayProfile {
  name: string;
  imageUrl: string | null;
}

interface VocaDbArtist {
  id: number;
  name?: string;
  defaultName?: string;
  additionalNames?: string;
  artistType?: string;
  names?: Array<{ value?: string }>;
  mainPicture?: {
    urlOriginal?: string;
    urlThumb?: string;
    urlSmallThumb?: string;
  } | null;
}

const VOCADB_HEADERS = {
  Accept: 'application/json',
  'User-Agent': 'hatsunemiku.me/1.0 (+https://hatsunemiku.me)',
};

// DB가 비어 있을 때 쓰는 프리뷰 샘플 등 한국어 이름의 검색어.
const SEARCH_ALIASES: Record<string, string> = {
  '하츠네 미쿠': 'Hatsune Miku',
  '카가미네 린': 'Kagamine Rin',
  '카가미네 렌': 'Kagamine Len',
  '메구리네 루카': 'Megurine Luka',
  '카사네 테토': 'Kasane Teto',
};

// 동명이인 프로듀서보다 음성 합성 캐릭터를 우선하기 위한 타입 목록.
const VOICEBANK_TYPES = new Set([
  'ACEVirtualSinger',
  'AIVOICE',
  'AlterEgo',
  'CeVIO',
  'Chipspeech',
  'DeepVocal',
  'Emvoice',
  'MUTA',
  'NEUTRINO',
  'NNSVS',
  'OtherVoiceSynthesizer',
  'Sharpkey',
  'SynthesizerV',
  'UTAU',
  'Vocalina',
  'Vocaloid',
  'VoiSona',
  'VOICEVOX',
  'Voiceroid',
]);

function normalizeName(name: string): string {
  return name
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

function artistNames(artist: VocaDbArtist): string[] {
  return [
    artist.name,
    artist.defaultName,
    ...(artist.additionalNames?.split(',') ?? []),
    ...(artist.names?.map((name) => name.value) ?? []),
  ].filter((name): name is string => Boolean(name?.trim()));
}

function pictureUrl(artist: VocaDbArtist): string | null {
  const url =
    artist.mainPicture?.urlThumb ??
    artist.mainPicture?.urlOriginal ??
    artist.mainPicture?.urlSmallThumb;
  if (!url) return null;

  try {
    const parsed = new URL(url);
    // next/image remotePatterns와 맞추고, 예상 밖 호스트는 표시하지 않는다.
    return parsed.protocol === 'https:' &&
      parsed.hostname === 'static.vocadb.net'
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

function candidateScore(artist: VocaDbArtist, query: string): number | null {
  const normalizedQuery = normalizeName(query);
  const names = artistNames(artist).map(normalizeName);
  const exact = names.includes(normalizedQuery);
  const startsWith = names.some((name) => name.startsWith(normalizedQuery));
  const isVoicebank = VOICEBANK_TYPES.has(artist.artistType ?? '');

  if (!exact && !(startsWith && isVoicebank)) return null;

  return (
    (exact ? 0 : 100) +
    // 동명 프로듀서의 이미지를 잘못 쓰지 않도록 음성 합성 캐릭터를 우선한다.
    (isVoicebank ? 0 : 200) +
    (pictureUrl(artist) ? 0 : 1)
  );
}

async function fetchArtists(
  query: string,
  nameMatchMode: 'Exact' | 'Partial',
): Promise<VocaDbArtist[]> {
  const apiUrl = new URL('https://vocadb.net/api/artists');
  apiUrl.searchParams.set('query', query);
  apiUrl.searchParams.set('nameMatchMode', nameMatchMode);
  apiUrl.searchParams.set('preferAccurateMatches', 'true');
  apiUrl.searchParams.set('allowBaseVoicebanks', 'true');
  apiUrl.searchParams.set('fields', 'MainPicture,AdditionalNames,Names');
  apiUrl.searchParams.set('lang', 'English');
  apiUrl.searchParams.set('maxResults', nameMatchMode === 'Exact' ? '10' : '20');

  const request = (bypassCache: boolean) =>
    fetch(apiUrl.toString(), {
      headers: VOCADB_HEADERS,
      ...(bypassCache
        ? { cache: 'no-store' as const }
        : { next: { revalidate: 86400 } }),
      signal: AbortSignal.timeout(5000),
    });

  let response: Response;
  try {
    response = await request(false);
    if (
      response.status === 403 ||
      response.status === 429 ||
      response.status >= 500
    ) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      response = await request(true);
    }
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    response = await request(true).catch(() => {
      throw error;
    });
  }

  if (!response.ok) {
    throw new Error(`VocaDB artist search failed: ${response.status}`);
  }

  const data = (await response.json()) as { items?: VocaDbArtist[] };
  return data.items ?? [];
}

async function findProfileImage(query: string): Promise<string | null> {
  // 정확한 이름부터 찾고, "SEKAI (CeVIO)"처럼 접미사가 붙은 항목은
  // 부분 검색 결과에서 음성 합성 타입인 경우에만 허용한다.
  let nonVoicebankFallback: string | null = null;
  let hasNonVoicebankFallback = false;

  for (const mode of ['Exact', 'Partial'] as const) {
    const artists = await fetchArtists(query, mode);
    const candidates = artists
      .map((artist) => ({ artist, score: candidateScore(artist, query) }))
      .filter(
        (candidate): candidate is { artist: VocaDbArtist; score: number } =>
          candidate.score !== null,
      )
      .sort((a, b) => a.score - b.score || a.artist.id - b.artist.id);

    if (candidates.length === 0) continue;

    const best = candidates[0];
    // 점수 200 이상은 음성 합성 타입이 아니다. 정확 검색에서 동명
    // 프로듀서만 나왔다면 부분 검색의 캐릭터 항목을 먼저 확인한다.
    if (mode === 'Exact' && best.score >= 200) {
      nonVoicebankFallback = pictureUrl(best.artist);
      hasNonVoicebankFallback = true;
      continue;
    }
    return best.score >= 200 && hasNonVoicebankFallback
      ? nonVoicebankFallback
      : pictureUrl(best.artist);
  }
  return nonVoicebankFallback;
}

const getCachedProfileImage = unstable_cache(
  async (query: string): Promise<string | null> => findProfileImage(query),
  ['birthday-profile-image-v1'],
  { revalidate: 86400, tags: ['birthday-profile-images'] },
);

/**
 * "Kagamine Rin & Len"처럼 한 행에 묶인 캐릭터는 각각 검색한다.
 * 뒤 이름에 성이 생략됐으면 앞 이름의 첫 단어를 붙인다.
 */
export function splitBirthdayNames(name: string): string[] {
  const parts = name
    .split(/\s*(?:&|\+)\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length <= 1) return parts;

  const familyName = parts[0].split(/\s+/)[0];
  return parts.map((part, index) =>
    index > 0 && !part.includes(' ') ? `${familyName} ${part}` : part,
  );
}

export async function getBirthdayProfiles(
  names: string[],
): Promise<Record<string, BirthdayProfile[]>> {
  const entries = await Promise.all(
    names.map(async (name) => {
      const profiles = await Promise.all(
        splitBirthdayNames(name).map(async (profileName) => {
          const query = SEARCH_ALIASES[profileName] ?? profileName;
          try {
            return {
              name: profileName,
              imageUrl: await getCachedProfileImage(query),
            };
          } catch (error) {
            // 일시적인 VocaDB 실패는 캐시하지 않고 색상 원으로 대체한다.
            console.error(
              `VocaDB 생일 프로필 조회 실패 (${profileName}):`,
              error,
            );
            return { name: profileName, imageUrl: null };
          }
        }),
      );
      return [name, profiles] as const;
    }),
  );
  return Object.fromEntries(entries);
}
