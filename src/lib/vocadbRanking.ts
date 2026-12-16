/**
 * VocaDB 랭킹 조회 공용 로직.
 * 랭킹 API 라우트와 스냅샷 cron이 같은 정렬·필터 결과를 쓰도록 분리했다.
 */

export type RankingPeriodKey = 'recent' | 'all';

export interface VocaDbRankingSong {
  id: number;
  name: string;
  defaultName: string;
  artistString: string;
  thumbUrl: string;
  publishDate: string;
  songType: string;
  lengthSeconds: number;
  pvs: Array<{
    service: string;
    pvType: string;
    url: string;
    thumbUrl: string;
    disabled: boolean;
  }>;
  webLinks: Array<{
    category: string;
    description: string;
    disabled: boolean;
    url: string;
  }>;
  [key: string]: unknown;
}

/**
 * period:
 * - "recent": 최근 90일(2160시간) 신곡 랭킹
 * - "all": 기간 제한 없는 전체 보카로곡 랭킹
 * 중복 곡명 제거 + 유효 PV 필터 후 상위 50곡을 반환한다.
 */
export async function fetchVocaDbRanking(
  period: RankingPeriodKey,
): Promise<VocaDbRankingSong[]> {
  const apiUrl = new URL('https://vocadb.net/api/songs');

  apiUrl.searchParams.append('sort', 'RatingScore');
  if (period !== 'all') {
    apiUrl.searchParams.append('since', '2160');
  }
  apiUrl.searchParams.append('songTypes', 'Original, Remix, Remaster');
  apiUrl.searchParams.append('pvServices', 'Youtube, NicoNicoDouga');
  apiUrl.searchParams.append('fields', 'Artists, PVs, WebLinks');
  apiUrl.searchParams.append('maxResults', '150');

  const response = await fetch(apiUrl.toString(), {
    headers: { Accept: 'application/json' },
    next: { revalidate: 21600 },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(
      `VocaDB API Error: ${response.status} ${response.statusText}`,
      errorBody,
    );
    throw new Error(`Failed to fetch from VocaDB: ${response.statusText}`);
  }

  const data: { items: VocaDbRankingSong[] } = await response.json();

  const uniqueSongs: VocaDbRankingSong[] = [];
  const seenNames = new Set<string>();
  for (const song of data.items) {
    const normalizedName = song.defaultName.trim().toLowerCase();
    if (!seenNames.has(normalizedName)) {
      uniqueSongs.push(song);
      seenNames.add(normalizedName);
    }
  }

  return uniqueSongs
    .map((song) => ({
      ...song,
      pvs: song.pvs.filter((pv) => !pv.disabled),
    }))
    .filter((song) => song.pvs.length > 0)
    .slice(0, 50);
}
