import type { Metadata } from 'next';
import { createPageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';

export const metadata: Metadata = createPageMetadata({
  path: '/news',
  title: '보컬로이드 뉴스',
  description:
    '하츠네 미쿠와 보컬로이드 소식을 전합니다. 현재 뉴스 서비스는 점검 중입니다.',
  keywords: ['보컬로이드 뉴스', '하츠네 미쿠 소식', '보컬로이드 소식'],
});

const SHORTCUTS = [
  { href: '/', label: '홈' },
  { href: '/music', label: '음악' },
  { href: '/playlists', label: '플레이리스트' },
];

export default function NewsPage() {
  return (
    <div>
      <PageHeader
        word="NEWS"
        title="보컬로이드 뉴스"
        description="하츠네 미쿠와 보컬로이드 소식을 전합니다. 현재는 서비스 점검 중입니다."
      />

      <section className="piano-roll relative overflow-hidden rounded-2xl border-[1.5px] border-[var(--line)] bg-[var(--mint-band)] px-6 py-10 break-keep sm:px-10 sm:py-14">
        <span
          aria-hidden
          className="outline-word pointer-events-none absolute -right-2 -bottom-6 text-[9rem] font-extrabold select-none sm:-right-4 sm:text-[12rem]"
        >
          39
        </span>

        <div className="relative max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold tracking-wider text-miku-600 dark:text-miku-400">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-miku-400 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-miku-400" />
            </span>
            점검 중
          </p>

          <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
            뉴스 서비스 점검 안내
          </h2>

          <p className="mt-4 text-sm leading-[1.8] text-[var(--muted)] sm:text-base">
            뉴스 수집 파이프라인과 데이터베이스 페이지네이션을 개선하고 있어, 점검 중에는 뉴스 목록
            조회가 일시 중단됩니다. 조속히 더 쾌적한 환경으로 복구하겠습니다.
          </p>

          <nav
            aria-label="다른 페이지 바로가기"
            className="mt-8 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-6"
          >
            {SHORTCUTS.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  index === 0
                    ? 'group inline-flex h-11 items-center gap-1.5 rounded-full bg-miku-400 px-5 text-sm font-bold text-miku-ink transition-colors hover:bg-miku-300'
                    : 'group inline-flex h-11 items-center gap-1.5 rounded-full border-[1.5px] border-[var(--line)] bg-[var(--bg)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-miku-400 hover:text-miku-600 dark:hover:text-miku-400'
                }
              >
                {item.label}
                <ArrowRight
                  size={15}
                  aria-hidden
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </div>
  );
}
/* ==========================================================================
 * [기존 뉴스 목록 컴포넌트 코드 보존]
 * 추후 DB 레벨 페이지네이션(take/skip) 개발 시 복구하여 사용합니다.
 * ==========================================================================
 
import { Suspense } from 'react';
import { CalendarDays, Music2, ArrowRight } from 'lucide-react';
import Pagination from '../../components/Pagination';
import { getVocaNews } from '@/services/newsService';

const ITEMS_PER_PAGE = 10;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function NewsList({ searchParams }: Readonly<{ searchParams: any }>) {
  const resolvedSearchParams = await searchParams;
  const pageParam = resolvedSearchParams?.page;
  const currentPage = Number(Array.isArray(pageParam) ? pageParam[0] : pageParam) || 1;
  const activeTab = resolvedSearchParams?.tab === 'vocaloid' ? 'vocaloid' : 'miku';

  const items = await getVocaNews(activeTab);

  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
  const paginatedItems = items.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <main className="mx-auto max-w-4xl py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-white mb-4 tracking-wider">보컬로이드 뉴스</h1>
        <p className="text-lg text-gray-300">다양한 플랫폼에서 수집하여 뉴스를 제공하고 있습니다!</p>
      </div>

      <div className="mb-12 flex justify-center">
        <div className="relative flex w-full max-w-sm items-center rounded-full bg-neutral-900/50 p-1.5 border-[1.5px] border-white/10 backdrop-blur-sm">
          <div
            className={`absolute h-[calc(100%-0.75rem)] top-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-full transition-transform duration-300 ease-out shadow-lg ${
              activeTab === 'miku' ? 'translate-x-0 bg-teal-500' : 'translate-x-full bg-blue-500'
            }`}
          />
          <Link
            href="/news?tab=miku"
            className="relative z-10 flex-1 rounded-full py-2.5 text-center font-bold text-sm transition-colors duration-300"
          >
            <span className={activeTab === 'miku' ? 'text-white' : 'text-gray-400 hover:text-white'}>하츠네 미쿠</span>
          </Link>
          <Link
            href="/news?tab=vocaloid"
            className="relative z-10 flex-1 rounded-full py-2.5 text-center font-bold text-sm transition-colors duration-300"
          >
            <span className={activeTab === 'vocaloid' ? 'text-white' : 'text-gray-400 hover:text-white'}>보컬로이드</span>
          </Link>
        </div>
      </div>

      <div className="space-y-6">
        {paginatedItems.length > 0 ? (
          paginatedItems.map((item) => (
            <a 
              key={item.id} 
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block group bg-white/5 border-[1.5px] border-white/10 rounded-2xl overflow-hidden hover:border-white/20 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 shadow-lg backdrop-blur-sm"
            >
              <div className="flex flex-col md:flex-row">
                <div className="md:w-40 h-40 md:h-auto flex-shrink-0 bg-black/10 flex items-center justify-center relative overflow-hidden md:border-r md:border-white/10">
                  <Music2 className="w-12 h-12 text-neutral-600 group-hover:text-teal-400 transition-colors duration-300" />
                </div>
                
                <div className="p-6 flex flex-col flex-grow">
                  <div>
                    {item.date && (
                      <div className="flex items-center gap-2 mb-3 text-xs font-medium text-neutral-400 uppercase tracking-wider">
                        <CalendarDays size={14} />
                        <span>{new Date(item.date).toISOString().split('T')[0]}</span>
                      </div>
                    )}
                    <h3 className="text-base md:text-lg font-semibold text-gray-100 group-hover:text-white transition-colors md:h-14 line-clamp-3 md:line-clamp-2 leading-snug">
                      {item.title_jp}
                    </h3>
                  </div>
                  
                  <div className="flex items-center text-sm font-medium text-gray-500 group-hover:text-teal-400 transition-colors mt-auto pt-4">
                    <span>자세히 보기</span>
                    <ArrowRight size={16} className="ml-1 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </a>
          ))
        ) : (
          <div className="text-center py-20 bg-white/5 rounded-2xl border-[1.5px] border-white/10 backdrop-blur-sm">
            <Music2 className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-xl text-gray-500 font-medium">관련 뉴스를 찾을 수 없습니다.</p>
            <p className="text-sm text-gray-600 mt-2">나중에 다시 확인해 주세요.</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-16">
          <Pagination currentPage={currentPage} totalPages={totalPages} basePath={`/news?tab=${activeTab}`} />
        </div>
      )}
    </main>
  );
}
========================================================================== */
