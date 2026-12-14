import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag, revalidatePath } from 'next/cache';
import { timingSafeEqual } from 'crypto';

/**
 * 캐시 무효화 엔드포인트.
 * 시크릿은 쿼리스트링이 아닌 Authorization: Bearer 헤더로만 받는다.
 * (쿼리스트링은 서버 로그·브라우저 히스토리·리퍼러에 남는다.)
 * 예) curl -H "Authorization: Bearer <REVALIDATE_SECRET>" \
 *       "https://hatsunemiku.me/api/revalidate?tag=voca-events"
 */
export async function GET(request: NextRequest) {
  const tag = request.nextUrl.searchParams.get('tag');
  const path = request.nextUrl.searchParams.get('path');

  const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET;

  if (!REVALIDATE_SECRET) {
    return NextResponse.json({ message: 'REVALIDATE_SECRET is not set' }, { status: 500 });
  }

  const authorization = request.headers.get('authorization');
  const provided = authorization?.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : null;

  if (!provided || !secretsMatch(provided, REVALIDATE_SECRET)) {
    return NextResponse.json({ message: 'Invalid secret' }, { status: 401 });
  }

  if (!tag && !path) {
    return NextResponse.json({ message: 'Missing tag or path param' }, { status: 400 });
  }

  try {
    if (tag) {
      revalidateTag(tag);
    }

    if (path) {
      revalidatePath(path);
    }

    return NextResponse.json(
      { revalidated: true, tag, path, now: Date.now() },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (err) {
    console.error('[API REVALIDATE] Error revalidating:', err);
    return NextResponse.json({ message: 'Error revalidating' }, { status: 500 });
  }
}

/** 길이 차이를 먼저 걸러내고 상수 시간으로 비교한다. */
function secretsMatch(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }
  return timingSafeEqual(providedBuffer, expectedBuffer);
}
