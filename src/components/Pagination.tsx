import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  /** URL 방식 (서버 컴포넌트): `${basePath}?page=N` 또는 `&page=N`으로 이동 */
  basePath?: string;
  /** 콜백 방식 (클라이언트 컴포넌트) */
  onPageChange?: (page: number) => void;
  ariaLabel?: string;
}

/**
 * 사이트 공통 페이지네이션.
 * 테마 변수 기반이라 라이트/다크는 물론 .dark가 강제되는 어드민에서도 읽힌다.
 * 페이지가 1개 이하면 렌더하지 않는다.
 */
export default function Pagination({
  currentPage,
  totalPages,
  basePath,
  onPageChange,
  ariaLabel = '페이지 이동',
}: Readonly<PaginationProps>) {
  if (totalPages <= 1) return null;
  if (!basePath && !onPageChange) return null;

  const page = Math.min(Math.max(currentPage, 1), totalPages);
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  const pageNumbers: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) pageNumbers.push(i);
  } else {
    const windowPages = [page - 1, page, page + 1].filter(
      (n) => n > 1 && n < totalPages,
    );
    pageNumbers.push(1);
    if (windowPages[0] > 2) pageNumbers.push('ellipsis');
    pageNumbers.push(...windowPages);
    if (windowPages[windowPages.length - 1] < totalPages - 1) {
      pageNumbers.push('ellipsis');
    }
    pageNumbers.push(totalPages);
  }

  const createPageUrl = (n: number) => {
    if (!basePath) return '#';
    const separator = basePath.includes('?') ? '&' : '?';
    return `${basePath}${separator}page=${n}`;
  };

  const buttonBase =
    'flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-miku-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';
  const inactiveClass = `${buttonBase} border-[1.5px] border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-miku-400 hover:bg-[var(--mint-band)]`;
  const activeClass = `${buttonBase} border-[1.5px] border-miku-400 bg-miku-400 font-bold text-neutral-900`;
  const arrowClass = `${inactiveClass} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--line)] disabled:hover:bg-transparent`;

  const renderArrow = (direction: 'prev' | 'next') => {
    const target = direction === 'prev' ? page - 1 : page + 1;
    const enabled = direction === 'prev' ? hasPrev : hasNext;
    const label = direction === 'prev' ? '이전 페이지' : '다음 페이지';
    const icon =
      direction === 'prev' ? (
        <ChevronLeft className="h-5 w-5" aria-hidden />
      ) : (
        <ChevronRight className="h-5 w-5" aria-hidden />
      );

    if (basePath) {
      return (
        <Link
          href={enabled ? createPageUrl(target) : '#'}
          aria-label={label}
          aria-disabled={!enabled}
          tabIndex={enabled ? undefined : -1}
          className={`${arrowClass} ${!enabled ? 'pointer-events-none opacity-40' : ''}`}
        >
          {icon}
        </Link>
      );
    }
    return (
      <button
        type="button"
        onClick={() => enabled && onPageChange?.(target)}
        disabled={!enabled}
        aria-label={label}
        className={arrowClass}
      >
        {icon}
      </button>
    );
  };

  const renderPageNumber = (n: number | 'ellipsis', index: number) => {
    if (n === 'ellipsis') {
      return (
        <span
          key={`ellipsis-${index}`}
          aria-hidden
          className="flex h-11 w-6 items-center justify-center text-[var(--muted)]"
        >
          …
        </span>
      );
    }
    const isActive = n === page;
    const className = isActive ? activeClass : inactiveClass;
    if (basePath) {
      return (
        <Link
          key={n}
          href={createPageUrl(n)}
          aria-label={`${n}페이지`}
          aria-current={isActive ? 'page' : undefined}
          className={className}
        >
          {n}
        </Link>
      );
    }
    return (
      <button
        key={n}
        type="button"
        onClick={() => onPageChange?.(n)}
        aria-label={`${n}페이지`}
        aria-current={isActive ? 'page' : undefined}
        className={className}
      >
        {n}
      </button>
    );
  };

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      {renderArrow('prev')}
      {pageNumbers.map(renderPageNumber)}
      {renderArrow('next')}
    </nav>
  );
}
