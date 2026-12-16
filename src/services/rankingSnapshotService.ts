import prisma from '@/lib/prisma';
import type { RankingPeriodKey } from '@/lib/vocadbRanking';

/**
 * 랭킹 스냅샷 저장/조회.
 *
 * 마이그레이션이 아직 적용되지 않은 환경(프리뷰 등)에서는 테이블이 없어
 * 조회/저장이 실패할 수 있다. 그 경우에도 사이트 본 기능은 정상 동작해야
 * 하므로, 조회 실패는 null(변동 표시 생략)로, 저장 실패는 호출 측에서
 * 처리할 수 있게 예외를 그대로 던진다.
 *
 * Prisma 클라이언트 생성 전에도 타입 검사가 깨지지 않도록 delegate를
 * 최소 인터페이스로 캐스팅해 접근한다.
 */

interface RankingSnapshotRow {
  song_id: number;
  rank: number;
  captured_at: Date;
}

interface RankingSnapshotDelegate {
  findFirst: (args: {
    where: { period: string; captured_at: { lte: Date } };
    orderBy: { captured_at: 'desc' };
    select: { captured_at: true };
  }) => Promise<{ captured_at: Date } | null>;
  findMany: (args: {
    where: { period: string; captured_at: Date };
    select: { song_id: true; rank: true };
  }) => Promise<Array<Pick<RankingSnapshotRow, 'song_id' | 'rank'>>>;
  createMany: (args: {
    data: Array<{
      period: string;
      song_id: number;
      rank: number;
      captured_at: Date;
    }>;
  }) => Promise<{ count: number }>;
  deleteMany: (args: {
    where: { captured_at: { lt: Date } };
  }) => Promise<{ count: number }>;
}

function getDelegate(): RankingSnapshotDelegate | null {
  const delegate = (
    prisma as unknown as {
      vocaRankingSnapshot?: RankingSnapshotDelegate;
    }
  ).vocaRankingSnapshot;
  return delegate ?? null;
}

/**
 * 비교 기준 스냅샷: 최소 12시간 전에 저장된 가장 최근 배치.
 * cron이 매일 자정(KST)에 저장하므로 보통 "어제 순위"와 비교된다.
 * 스냅샷이 없거나 조회에 실패하면 null을 반환한다.
 */
export async function getPreviousRanks(
  period: RankingPeriodKey,
): Promise<Map<number, number> | null> {
  const delegate = getDelegate();
  if (!delegate) return null;

  try {
    const threshold = new Date(Date.now() - 12 * 60 * 60 * 1000);
    const latest = await delegate.findFirst({
      where: { period, captured_at: { lte: threshold } },
      orderBy: { captured_at: 'desc' },
      select: { captured_at: true },
    });
    if (!latest) return null;

    const rows = await delegate.findMany({
      where: { period, captured_at: latest.captured_at },
      select: { song_id: true, rank: true },
    });
    if (rows.length === 0) return null;

    return new Map(rows.map((row) => [row.song_id, row.rank]));
  } catch (error) {
    // 마이그레이션 미적용 등: 변동 표시만 생략하고 랭킹은 정상 반환한다.
    console.error('랭킹 스냅샷 조회 실패 (변동 표시 생략):', error);
    return null;
  }
}

/** 현재 랭킹 순서를 한 배치(captured_at 동일)로 저장하고 오래된 배치를 정리한다. */
export async function saveRankingSnapshot(
  period: RankingPeriodKey,
  songIds: number[],
  capturedAt: Date,
): Promise<number> {
  const delegate = getDelegate();
  if (!delegate) {
    throw new Error('Prisma 클라이언트에 vocaRankingSnapshot 모델이 없습니다.');
  }

  const { count } = await delegate.createMany({
    data: songIds.map((songId, index) => ({
      period,
      song_id: songId,
      rank: index + 1,
      captured_at: capturedAt,
    })),
  });

  // 30일 지난 스냅샷은 정리한다 (실패해도 저장 자체는 성공으로 본다).
  try {
    await delegate.deleteMany({
      where: {
        captured_at: { lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
    });
  } catch (error) {
    console.error('오래된 랭킹 스냅샷 정리 실패:', error);
  }

  return count;
}
