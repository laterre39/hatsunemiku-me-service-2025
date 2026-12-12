'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PageNavProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
}

/**
 * 라이트/다크 공용 페이지네이션.
 * 기존 Pagination 컴포넌트(다크 전용 스타일)를 쓰는 페이지와 달리
 * 테마 변수 기반이라 양쪽 모드에서 모두 읽힌다.
 */
export function PageNav({
  currentPage,
  totalPages,
  onPageChange,
  ariaLabel = '페이지 이동',
}: PageNavProps) {
  if (totalPages <= 1) return null;

  const pageNumbers: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) pageNumbers.push(i);
  } else {
    const windowPages = [currentPage - 1, currentPage, currentPage + 1].filter(
      (page) => page > 1 && page < totalPages,
    );
    pageNumbers.push(1);
    if (windowPages[0] > 2) pageNumbers.push('ellipsis');
    pageNumbers.push(...windowPages);
    if (windowPages[windowPages.length - 1] < totalPages - 1) {
      pageNumbers.push('ellipsis');
    }
    pageNumbers.push(totalPages);
  }

  const buttonBase =
    'flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-semibold transition-colors';

  return (
    <nav aria-label={ariaLabel} className="mt-12 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="이전 페이지"
        className={`${buttonBase} border border-[var(--line)] text-[var(--ink)] hover:border-miku-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--line)]`}
      >
        <ChevronLeft className="h-5 w-5" aria-hidden />
      </button>

      {pageNumbers.map((page, index) =>
        page === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden
            className="flex h-11 w-6 items-center justify-center text-[var(--muted)]"
          >
            …
          </span>
        ) : (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-label={`${page}페이지`}
            aria-current={page === currentPage ? 'page' : undefined}
            className={
              page === currentPage
                ? `${buttonBase} bg-miku-400 font-bold text-neutral-900`
                : `${buttonBase} border border-[var(--line)] text-[var(--ink)] hover:border-miku-400`
            }
          >
            {page}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="다음 페이지"
        className={`${buttonBase} border border-[var(--line)] text-[var(--ink)] hover:border-miku-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--line)]`}
      >
        <ChevronRight className="h-5 w-5" aria-hidden />
      </button>
    </nav>
  );
}
