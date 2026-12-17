import prisma from '@/lib/prisma';
import { unstable_cache } from 'next/cache';

/**
 * 앨범 큐레이션 (하이브리드).
 *
 * DB(voca_album)에는 큐레이션 정보(VocaDB 앨범 ID, 한국어 추천 코멘트,
 * 추천 노출 여부, 순서)만 저장하고, 커버·트랙·링크 같은 메타데이터는
 * VocaDB 앨범 API에서 조회한다. 랭킹과 같은 6시간 캐시를 쓴다.
 *
 * 마이그레이션이 아직 적용되지 않은 환경에서는 테이블이 없어 조회가
 * 실패할 수 있다. 그 경우 빈 목록을 반환해 위젯/페이지가 깨지지 않게 한다.
 * Prisma 클라이언트 생성 전에도 타입 검사가 깨지지 않도록 delegate를
 * 최소 인터페이스로 캐스팅해 접근한다 (rankingSnapshotService와 동일 패턴).
 */

export interface VocaAlbumRow {
  id: number;
  vocadb_id: number;
  comment: string | null;
  is_featured: boolean;
  order: number;
}

export interface AlbumDelegate {
  findMany: (args: {
    orderBy: Array<{ order: 'asc' } | { id: 'desc' }>;
  }) => Promise<VocaAlbumRow[]>;
  findFirst: (args: {
    orderBy: { order: 'desc' };
  }) => Promise<VocaAlbumRow | null>;
  create: (args: {
    data: {
      vocadb_id: number;
      comment: string | null;
      is_featured: boolean;
      order: number;
    };
  }) => Promise<VocaAlbumRow>;
  update: (args: {
    where: { id: number };
    data: {
      vocadb_id?: number;
      comment?: string | null;
      is_featured?: boolean;
      order?: number;
    };
  }) => Promise<VocaAlbumRow>;
  delete: (args: { where: { id: number } }) => Promise<VocaAlbumRow>;
}

export function getAlbumDelegate(): AlbumDelegate | null {
  const delegate = (
    prisma as unknown as { vocaAlbum?: AlbumDelegate }
  ).vocaAlbum;
  return delegate ?? null;
}

export interface AlbumTrack {
  name: string;
  artistString: string;
  lengthSeconds: number | null;
}

export interface AlbumLink {
  description: string;
  url: string;
}

export interface CuratedAlbum {
  id: number;
  vocadbId: number;
  name: string;
  artistString: string;
  coverUrl: string | null;
  releaseYear: number | null;
  discType: string;
  ratingAverage: number | null;
  comment: string | null;
  isFeatured: boolean;
  tracks: AlbumTrack[];
  links: AlbumLink[];
}

interface VocaDbAlbumResponse {
  id: number;
  name: string;
  artistString?: string;
  discType?: string;
  ratingAverage?: number;
  releaseDate?: { year?: number; isEmpty?: boolean } | null;
  mainPicture?: { urlOriginal?: string } | null;
  tracks?: Array<{
    name: string;
    song?: { artistString?: string; lengthSeconds?: number } | null;
  }>;
  webLinks?: Array<{
    category: string;
    description: string;
    url: string;
    disabled?: boolean;
  }>;
}

const VOCADB_HEADERS = {
  Accept: 'application/json',
  'User-Agent': 'hatsunemiku.me/1.0 (+https://hatsunemiku.me)',
};

/**
 * VocaDB 앨범 단건 조회.
 *
 * 랭킹과 같은 이유로 식별 가능한 UA를 보내고, Cloudflare 챌린지 등
 * 일시 오류(403/429/5xx·네트워크)면 캐시를 우회해 한 번 재시도한다.
 * 일시 오류가 재시도 후에도 남으면 throw해 캐시에 실패가 남지 않게 하고
 * (다음 요청에서 다시 시도), 404 같은 영구 오류만 null로 건너뛴다.
 */
async function fetchVocaDbAlbum(
  vocadbId: number,
): Promise<VocaDbAlbumResponse | null> {
  const url =
    `https://vocadb.net/api/albums/${vocadbId}` +
    '?fields=MainPicture,Artists,WebLinks,Tracks&lang=Default';

  let res: Response;
  try {
    res = await fetch(url, {
      headers: VOCADB_HEADERS,
      next: { revalidate: 21600 },
    });
    if (res.status === 403 || res.status === 429 || res.status >= 500) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      res = await fetch(url, { headers: VOCADB_HEADERS, cache: 'no-store' });
    }
  } catch (error) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    res = await fetch(url, { headers: VOCADB_HEADERS, cache: 'no-store' }).catch(
      () => {
        throw error;
      },
    );
  }

  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    console.error(
      `VocaDB 앨범 조회 실패 (${vocadbId}): ${res.status} ${res.statusText}`,
      body.slice(0, 500),
    );
    throw new Error(`VocaDB album fetch failed: ${res.status}`);
  }
  return (await res.json()) as VocaDbAlbumResponse;
}

// 앨범 메타데이터는 ID별로 캐시한다. 한 앨범의 일시 실패가
// 전체 목록(빈 목록 포함)으로 6시간 캐시되는 것을 막기 위해서다.
const getVocaDbAlbumData = unstable_cache(
  fetchVocaDbAlbum,
  ['voca-album-data-v1'],
  { revalidate: 21600, tags: ['voca-albums'] },
);

function mapAlbum(
  row: VocaAlbumRow,
  data: VocaDbAlbumResponse,
): CuratedAlbum {
  const seen = new Set<string>();
  const linkRank = (link: { description: string; url: string }) => {
    const text = `${link.description} ${link.url}`.toLowerCase();
    if (/youtube/.test(text)) return 0;
    if (/spotify/.test(text)) return 1;
    if (/line music|awa|apple music|amazon music/.test(text)) return 2;
    if (/itunes|mora|amazon|recochoku|ototoy/.test(text)) return 3;
    return 4;
  };
  const sortedLinks = [...(data.webLinks ?? [])].sort(
    (a, b) => linkRank(a) - linkRank(b),
  );
  const links: AlbumLink[] = [];
  for (const link of sortedLinks) {
    // 위키 등 참조 링크는 듣기 링크가 아니므로 제외한다.
    if (link.disabled || link.category === 'Reference') continue;
    if (seen.has(link.description)) continue;
    seen.add(link.description);
    links.push({ description: link.description, url: link.url });
    if (links.length >= 4) break;
  }

  return {
    id: row.id,
    vocadbId: row.vocadb_id,
    name: data.name,
    artistString: data.artistString ?? '',
    coverUrl: data.mainPicture?.urlOriginal ?? null,
    releaseYear:
      data.releaseDate && !data.releaseDate.isEmpty
        ? (data.releaseDate.year ?? null)
        : null,
    discType: data.discType ?? 'Album',
    ratingAverage: data.ratingAverage ?? null,
    comment: row.comment,
    isFeatured: row.is_featured,
    tracks: (data.tracks ?? []).map((track) => ({
      name: track.name,
      artistString: track.song?.artistString ?? '',
      lengthSeconds: track.song?.lengthSeconds ?? null,
    })),
    links,
  };
}

// 큐레이션 행 목록만 캐시한다. DB 오류는 throw해 빈 목록이
// 캐시되지 않게 하고, 호출부에서 섹션만 숨긴다.
const getVocaAlbumRows = unstable_cache(
  async (): Promise<VocaAlbumRow[]> => {
    const delegate = getAlbumDelegate();
    if (!delegate) return [];
    return delegate.findMany({
      orderBy: [{ order: 'asc' }, { id: 'desc' }],
    });
  },
  // v5: 프로덕션에서 빈 목록이 캐시된 v4를 버린다.
  ['voca-album-rows-v5'],
  { revalidate: 21600, tags: ['voca-albums'] },
);

export async function getVocaAlbums(): Promise<CuratedAlbum[]> {
  let rows: VocaAlbumRow[];
  try {
    rows = await getVocaAlbumRows();
  } catch (error) {
    // 마이그레이션 미적용 등: 앨범 섹션만 숨기고 페이지는 정상 표시한다.
    console.error('앨범 큐레이션 조회 실패 (섹션 숨김):', error);
    return [];
  }
  if (rows.length === 0) return [];

  const results = await Promise.allSettled(
    rows.map(async (row) => {
      const data = await getVocaDbAlbumData(row.vocadb_id);
      // VocaDB에 없는 앨범(404)은 건너뛴다 (페이지 전체를 깨지 않음).
      return data ? mapAlbum(row, data) : null;
    }),
  );
  const albums: CuratedAlbum[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      if (result.value) albums.push(result.value);
    } else {
      // 일시 실패한 앨범만 빠지고, 캐시에 남지 않아 다음 요청에서 복구된다.
      console.error('앨범 메타데이터 조회 실패 (해당 앨범만 제외):', result.reason);
    }
  }
  return albums;
}
