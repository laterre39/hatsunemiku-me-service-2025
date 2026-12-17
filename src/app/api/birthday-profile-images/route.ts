import { NextResponse } from 'next/server';
import { getVocaBirthdays } from '@/services/birthdayService';
import { getBirthdayProfiles } from '@/services/birthdayImageService';

// VocaDB 앞단 Cloudflare가 미국 리전 함수 IP에 403 챌린지를 거는 경우가 있어
// 랭킹 API와 마찬가지로 서울 리전에서 조회한다.
export const preferredRegion = 'icn1';

// DB가 비어 있을 때 프리뷰 샘플로 쓰는 이름만 예외로 허용한다.
const PREVIEW_SAMPLE_NAMES = new Set(['카가미네 린', '카가미네 렌']);

/**
 * 생일 모달에 표시할 캐릭터 이름만 받아 VocaDB 프로필 이미지를 반환한다.
 * 임의 이름 검색 프록시가 되지 않도록 DB에 등록된 생일 이름만 허용한다.
 * 실패해도 모달이 색상 원으로 표시될 수 있게 빈 결과를 200으로 반환한다.
 */
export async function POST(request: Request) {
  let names: unknown;
  try {
    const body = (await request.json()) as { names?: unknown };
    names = body.names;
  } catch {
    return NextResponse.json({ profiles: {} });
  }

  if (
    !Array.isArray(names) ||
    names.length === 0 ||
    names.length > 4 ||
    names.some((name) => typeof name !== 'string' || name.length > 80)
  ) {
    return NextResponse.json({ profiles: {} });
  }

  try {
    const birthdays = await getVocaBirthdays();
    const allowedNames = new Set([
      ...birthdays.map((birthday) => birthday.name),
      ...PREVIEW_SAMPLE_NAMES,
    ]);
    const requestedNames = [...new Set(names as string[])].filter((name) =>
      allowedNames.has(name),
    );
    const profiles = await getBirthdayProfiles(requestedNames);
    return NextResponse.json({ profiles });
  } catch (error) {
    console.error('생일 프로필 이미지 조회 실패:', error);
    return NextResponse.json({ profiles: {} });
  }
}
