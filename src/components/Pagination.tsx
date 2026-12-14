import Link from 'next/link';
import {ChevronLeft, ChevronRight} from 'lucide-react';

// Props can be either for URL-based or callback-based pagination
interface PaginationProps {
    currentPage: number;
    totalPages: number;
    basePath?: string; // For URL-based pagination (Server Components)
    onPageChange?: (page: number) => void; // For callback-based pagination (Client Components)
}

export default function Pagination({ currentPage, totalPages, basePath, onPageChange }: Readonly<PaginationProps>) {
    // Ensure one of the pagination methods is provided
    if (!basePath && !onPageChange) {
        console.warn("Pagination component requires either 'basePath' or 'onPageChange' prop.");
        return null;
    }

    const getPageNumbers = () => {
        const pageNumbers: (number | string)[] = [];
        const visiblePages = 5;

        if (totalPages <= visiblePages + 2) {
            for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
        } else {
            pageNumbers.push(1);
            let start = Math.max(2, currentPage - Math.floor((visiblePages - 2) / 2));
            let end = Math.min(totalPages - 1, currentPage + Math.floor(visiblePages / 2));

            if (currentPage < visiblePages - 1) end = visiblePages;
            if (currentPage > totalPages - (visiblePages - 2)) start = totalPages - visiblePages + 1;

            if (start > 2) pageNumbers.push('...');
            for (let i = start; i <= end; i++) pageNumbers.push(i);
            if (end < totalPages - 1) pageNumbers.push('...');
            pageNumbers.push(totalPages);
        }
        return pageNumbers;
    };

    const createPageUrl = (page: number) => {
        if (!basePath) return '#';
        const separator = basePath.includes('?') ? '&' : '?';
        return `${basePath}${separator}page=${page}`;
    };

    const pageNumbers = getPageNumbers();
    const hasPrev = currentPage > 1;
    const hasNext = currentPage < totalPages;

    // 음악·플레이리스트 PageNav와 같은 결: 테마 변수 기반이라
    // 라이트/다크는 물론 .dark가 강제되는 어드민에서도 읽힌다.
    const buttonBase =
        'flex h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-miku-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]';
    const inactiveClass = `${buttonBase} border border-[var(--line)] bg-transparent text-[var(--ink)] hover:border-miku-400 hover:bg-[var(--mint-band)]`;
    const activeClass = `${buttonBase} border border-miku-400 bg-miku-400 font-bold text-neutral-900`;
    const arrowClass = `${inactiveClass} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--line)] disabled:hover:bg-transparent`;

    const renderPageNumber = (page: number | string, index: number) => {
        if (typeof page !== 'number') {
            return (
                <span key={`ellipsis-${index}`} aria-hidden="true" className="flex h-11 w-6 items-center justify-center text-[var(--muted)]">
                    {page}
                </span>
            );
        }

        const isActive = currentPage === page;

        if (basePath) {
            return (
                <Link
                    key={page}
                    href={createPageUrl(page)}
                    aria-label={`${page}페이지`}
                    aria-current={isActive ? 'page' : undefined}
                    className={isActive ? activeClass : inactiveClass}>
                    {page}
                </Link>
            );
        }

        return (
            <button
                key={page}
                type="button"
                onClick={() => onPageChange?.(page)}
                aria-label={`${page}페이지`}
                aria-current={isActive ? 'page' : undefined}
                className={isActive ? activeClass : inactiveClass}>
                {page}
            </button>
        );
    };

    return (
        <nav aria-label="Page navigation" className="mt-12 flex flex-wrap items-center justify-center gap-2">
            {basePath ? (
                <Link
                    href={hasPrev ? createPageUrl(currentPage - 1) : '#'}
                    aria-label="이전 페이지"
                    aria-disabled={!hasPrev}
                    tabIndex={hasPrev ? undefined : -1}
                    className={`${arrowClass} ${!hasPrev ? 'pointer-events-none opacity-40' : ''}`}
                >
                    <ChevronLeft className="h-5 w-5" aria-hidden />
                </Link>
            ) : (
                <button
                    type="button"
                    onClick={() => hasPrev && onPageChange?.(currentPage - 1)}
                    disabled={!hasPrev}
                    aria-label="이전 페이지"
                    className={arrowClass}
                >
                    <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
            )}

            <div className="flex items-center gap-2">
                {pageNumbers.map(renderPageNumber)}
            </div>

            {basePath ? (
                <Link
                    href={hasNext ? createPageUrl(currentPage + 1) : '#'}
                    aria-label="다음 페이지"
                    aria-disabled={!hasNext}
                    tabIndex={hasNext ? undefined : -1}
                    className={`${arrowClass} ${!hasNext ? 'pointer-events-none opacity-40' : ''}`}
                >
                    <ChevronRight className="h-5 w-5" aria-hidden />
                </Link>
            ) : (
                <button
                    type="button"
                    onClick={() => hasNext && onPageChange?.(currentPage + 1)}
                    disabled={!hasNext}
                    aria-label="다음 페이지"
                    className={arrowClass}
                >
                    <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
            )}
        </nav>
    );
}
