import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// 음악 페이지는 클라이언트 컴포넌트라 메타데이터를 세그먼트 레이아웃에서 선언한다.
export const metadata: Metadata = {
  alternates: { canonical: '/music' },
  title: 'Music',
  description: '보컬로이드 음악 랭킹 상위 50곡을 확인하고 유튜브·니코니코에서 바로 들어보세요.',
  openGraph: {
    title: 'Music | Vocaloid.me',
    description: '보컬로이드 음악 랭킹 상위 50곡을 확인하고 유튜브·니코니코에서 바로 들어보세요.',
    url: 'https://vocaloid.me/music',
  },
};

export default function MusicLayout({ children }: { children: ReactNode }) {
  return children;
}
