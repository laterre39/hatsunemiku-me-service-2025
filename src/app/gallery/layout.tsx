import type { Metadata } from 'next';
import { createPageMetadata } from '@/lib/seo';
import type { ReactNode } from 'react';

// 갤러리 페이지는 클라이언트 컴포넌트라 메타데이터를 세그먼트 레이아웃에서 선언한다.
export const metadata: Metadata = createPageMetadata({
  path: '/gallery',
  title: '보컬로이드 팬아트 갤러리',
  description:
    '하츠네 미쿠와 보컬로이드 팬아트 갤러리입니다. 멋진 아티스트들의 작품을 감상하세요.',
  keywords: ['보컬로이드 팬아트', '하츠네 미쿠 팬아트', '보컬로이드 갤러리', '미쿠 일러스트'],
});

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return children;
}
