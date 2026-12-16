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
  // VocaDB 앞단 Cloudflare가 일부 데이터센터 IP(iad1/pdx1 등)에
  // 403 챌린지를 거는 경우가 있어, 식별 가능한 UA를 보내고
  // 403/429/5xx·네트워크 오류 시 캐시를 우회해 한 번 재시도한다.
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'hatsunemiku.me/1.0 (+https://hatsunemiku.me)',
  };

  const fetchPage = async (start: number): Promise<VocaDbRankingSong[]> => {
    const apiUrl = new URL('https://vocadb.net/api/songs');
    apiUrl.searchParams.append('sort', 'RatingScore');
    if (period !== 'all') {
      apiUrl.searchParams.append('since', '2160');
    }
    apiUrl.searchParams.append('songTypes', 'Original, Remix, Remaster');
    apiUrl.searchParams.append('pvServices', 'Youtube, NicoNicoDouga');
    apiUrl.searchParams.append('fields', 'Artists, PVs, WebLinks');
    // VocaDB maxResults 상한은 100이라 페이지네이션으로 이어 받는다.
    apiUrl.searchParams.append('maxResults', '100');
    if (start > 0) apiUrl.searchParams.append('start', String(start));

    let response: Response;
    try {
      response = await fetch(apiUrl.toString(), {
        headers,
        next: { revalidate: 21600 },
      });
      if (response.status === 403 || response.status === 429 || response.status >= 500) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        response = await fetch(apiUrl.toString(), {
          headers,
          cache: 'no-store',
        });
      }
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      response = await fetch(apiUrl.toString(), {
        headers,
        cache: 'no-store',
      }).catch(() => {
        throw error;
      });
    }

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(
        `VocaDB API Error: ${response.status} ${response.statusText}`,
        errorBody.slice(0, 500),
      );
      throw new Error(`Failed to fetch from VocaDB: ${response.statusText}`);
    }

    const data: { items: VocaDbRankingSong[] } = await response.json();
    return data.items;
  };

  // 신곡 랭킹은 발표일 기준 최근 90일만 남긴다.
  // since=2160은 VocaDB 등록 시점 기준이라 오래된 곡이 섞일 수 있어
  // publishDate로 다시 거르고, 50곡이 찰 때까지 다음 페이지를 받는다.
  const cutoff =
    period === 'all' ? null : Date.now() - 90 * 24 * 60 * 60 * 1000;
  const isRecent = (song: VocaDbRankingSong) => {
    if (cutoff === null) return true;
    const published = Date.parse(song.publishDate);
    return Number.isFinite(published) && published >= cutoff;
  };

  const uniqueSongs: VocaDbRankingSong[] = [];
  const seenNames = new Set<string>();
  const maxPages = period === 'all' ? 1 : 5;
  for (let page = 0; page < maxPages; page += 1) {
    const items = await fetchPage(page * 100);
    for (const song of items) {
      if (!isRecent(song)) continue;
      const normalizedName = song.defaultName.trim().toLowerCase();
      if (!seenNames.has(normalizedName)) {
        uniqueSongs.push(song);
        seenNames.add(normalizedName);
      }
    }
    const usable = uniqueSongs.filter(
      (song) => song.pvs.some((pv) => !pv.disabled),
    ).length;
    if (usable >= 50 || items.length < 100) break;
  }

  return uniqueSongs
    .map((song) => ({
      ...song,
      pvs: song.pvs.filter((pv) => !pv.disabled),
    }))
    .filter((song) => song.pvs.length > 0)
    .slice(0, 50);
}
