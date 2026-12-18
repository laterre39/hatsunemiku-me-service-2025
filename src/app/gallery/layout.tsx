import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// 갤러리 페이지는 클라이언트 컴포넌트라 메타데이터를 세그먼트 레이아웃에서 선언한다.
export const metadata: Metadata = {
  alternates: { canonical: '/gallery' },
  title: 'Gallery',
  description: '하츠네 미쿠와 보컬로이드 팬아트 갤러리입니다.',
  openGraph: {
    title: 'Gallery | Vocaloid.me',
    description: '하츠네 미쿠와 보컬로이드 팬아트 갤러리입니다.',
    url: 'https://vocaloid.me/gallery',
  },
};

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return children;
}
