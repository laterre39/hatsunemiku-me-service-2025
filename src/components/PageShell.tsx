'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * 홈은 섹션 밴드가 전체 너비를 쓰므로 그대로 렌더링한다.
 * 로그인도 자체 중앙 정렬 레이아웃을 쓰므로 컨테이너 없이 렌더링한다.
 * 그 외 페이지(어드민 포함)는 테마(라이트/다크)를 강제하지 않는
 * 중립 컨테이너로 감싼다. 배경·글자색은 body의 테마 변수를 그대로 따른다.
 */
export function PageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === '/' || pathname === '/auth/signin' || pathname.startsWith('/admin')) {
    return <>{children}</>;
  }

  return <div className="site-container py-10 sm:py-14">{children}</div>;
}
