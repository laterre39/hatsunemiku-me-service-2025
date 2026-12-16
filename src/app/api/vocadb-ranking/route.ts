import { NextResponse } from 'next/server';
import { fetchVocaDbRanking } from '@/lib/vocadbRanking';
import { getPreviousRanks } from '@/services/rankingSnapshotService';

// Revalidate at most every 6 hours
export const revalidate = 21600;

// VocaDB 앞단 Cloudflare가 미국 리전(iad1/pdx1) 함수 IP에 403 챌린지를
// 걸어 프로덕션 랭킹이 실패했다. 챌린지가 없는 서울 리전으로 고정한다.
export const preferredRegion = 'icn1';

/**
 * period 파라미터:
 * - (기본값) / "recent": 최근 90일(2160시간) 신곡 랭킹 — 기존 호출 호환
 * - "all": 기간 제한 없는 전체 보카로곡 랭킹
 *
 * 각 곡에 rankChange(이전 스냅샷 대비 순위 변동, 양수=상승)와
 * isNewEntry(이전 스냅샷에 없던 곡)를 붙인다. 스냅샷이 없거나
 * 조회에 실패하면 두 필드 모두 null/false로 두고 랭킹은 정상 반환한다.
 */
export async function GET(request: Request) {
  const period =
    new URL(request.url).searchParams.get('period') === 'all'
      ? 'all'
      : 'recent';

  try {
    const [songs, previousRanks] = await Promise.all([
      fetchVocaDbRanking(period),
      getPreviousRanks(period),
    ]);

    const items = songs.map((song, index) => {
      const rank = index + 1;
      const previousRank = previousRanks?.get(song.id);
      return {
        ...song,
        rankChange:
          previousRank === undefined ? null : previousRank - rank,
        isNewEntry: previousRanks !== null && previousRank === undefined,
      };
    });

    return NextResponse.json({
      lastUpdated: new Date().toISOString(),
      items,
    });
  } catch (error) {
    console.error('VocaDB API processing error:', error);
    return NextResponse.json(
      {
        message: 'VocaDB 랭킹을 불러오는 중 오류가 발생했습니다.',
      },
      { status: 500 },
    );
  }
}
