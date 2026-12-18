import type { Metadata } from 'next';
import { createPageMetadata } from '@/lib/seo';
import type { ReactNode } from 'react';

// 음악 페이지는 클라이언트 컴포넌트라 메타데이터를 세그먼트 레이아웃에서 선언한다.
export const metadata: Metadata = createPageMetadata({
  path: '/music',
  title: '보컬로이드 음악 랭킹',
  description:
    '보컬로이드 신곡·인기곡 랭킹 상위 50곡과 순위 변동을 확인하고 유튜브·니코니코에서 바로 들어보세요.',
  keywords: ['보컬로이드 랭킹', '보컬로이드 신곡', '보컬로이드 인기곡', '하츠네 미쿠 노래', '보카로 랭킹'],
});

export default function MusicLayout({ children }: { children: ReactNode }) {
  return children;
}
