'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** 어드민(과 임시 미리보기)에서는 사이트 헤더/푸터를 감춘다. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return null;
  return <>{children}</>;
}
