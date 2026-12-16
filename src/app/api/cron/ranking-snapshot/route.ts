/**
 * 랭킹 스냅샷 저장 Cron API.
 * vercel.json crons에서 매일 자정(KST)에 호출되며, 신곡/전체 랭킹 순서를
 * DB에 저장해 다음 날 순위 변동(▲▼) 비교 기준으로 쓴다.
 * 인증은 기존 cron 패턴대로 Authorization: Bearer ${CRON_SECRET}.
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchVocaDbRanking } from '@/lib/vocadbRanking';
import { saveRankingSnapshot } from '@/services/rankingSnapshotService';

// 랭킹 API와 같은 이유로 VocaDB 호출을 서울 리전에서 수행한다.
export const preferredRegion = 'icn1';

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get('authorization');

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const capturedAt = new Date();
    const [recent, all] = await Promise.all([
      fetchVocaDbRanking('recent'),
      fetchVocaDbRanking('all'),
    ]);

    const [recentCount, allCount] = await Promise.all([
      saveRankingSnapshot(
        'recent',
        recent.map((song) => song.id),
        capturedAt,
      ),
      saveRankingSnapshot(
        'all',
        all.map((song) => song.id),
        capturedAt,
      ),
    ]);

    return NextResponse.json({
      success: true,
      capturedAt: capturedAt.toISOString(),
      counts: { recent: recentCount, all: allCount },
    });
  } catch (error) {
    // 마이그레이션 미적용 시 여기로 온다. 사이트 본 기능에는 영향이 없다.
    console.error('랭킹 스냅샷 저장 실패:', error);
    return NextResponse.json(
      {
        success: false,
        message: '랭킹 스냅샷 저장에 실패했습니다.',
      },
      { status: 500 },
    );
  }
}
