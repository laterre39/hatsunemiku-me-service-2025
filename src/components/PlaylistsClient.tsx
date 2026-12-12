'use client';

import { useEffect, useRef, useState } from 'react';
import PlaylistCard from '@/components/PlaylistCard';
import FeaturedPlaylists from '@/components/FeaturedPlaylists';
import { PageNav } from '@/components/PageNav';
import { VocaPlaylist } from '@/services/playlistService';

const ITEMS_PER_PAGE = 5;
const HIGHLIGHT_CLASSES = [
  'ring-2',
  'ring-[#39c5bb]',
  'ring-offset-2',
  'ring-offset-white',
  'dark:ring-offset-neutral-900',
];

interface PlaylistsClientProps {
  playlists: VocaPlaylist[];
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}

function PlaylistSectionHeader({
  word,
  title,
  description,
  headingLevel,
}: {
  word: string;
  title: string;
  description?: string;
  headingLevel: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <div className="relative mb-8 overflow-hidden sm:mb-10">
      <span
        aria-hidden
        className="outline-word block whitespace-nowrap text-[11vw] font-black uppercase sm:text-6xl lg:text-7xl"
      >
        {word}
      </span>
      <div className="relative -mt-[4vw] sm:-mt-6">
        <Heading className="text-2xl font-extrabold tracking-tight text-[var(--ink)] sm:text-3xl">
          <span className="mr-2 inline-block h-3 w-3 rounded-full bg-miku-400 align-baseline" aria-hidden />
          {title}
        </Heading>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default function PlaylistsClient({ playlists }: PlaylistsClientProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [targetPlaylistId, setTargetPlaylistId] = useState<string | null>(null);
  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sliderPlaylists = playlists.filter((p) => p.isSlider).slice(0, 3);

  const totalPages = Math.max(1, Math.ceil(playlists.length / ITEMS_PER_PAGE));
  const paginatedPlaylists = playlists.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages));
    document
      .getElementById('bocalo-ply-section')
      ?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  };

  // 추천 카드의 '플레이리스트 보기' → 전체 목록의 해당 카드로 이동
  const handleMoveToPlaylist = (playlistId: string, platform: string) => {
    const index = playlists.findIndex(
      (p) => p.id === playlistId && p.platform === platform,
    );
    if (index === -1) return;
    setCurrentPage(Math.floor(index / ITEMS_PER_PAGE) + 1);
    setTargetPlaylistId(`playlist-${platform}-${playlistId}`);
  };

  useEffect(() => {
    if (!targetPlaylistId) return;
    const timer = setTimeout(() => {
      const element = document.getElementById(targetPlaylistId);
      if (!element) return;
      element.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      element.classList.add(...HIGHLIGHT_CLASSES);
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
      highlightTimeoutRef.current = setTimeout(() => {
        element.classList.remove(...HIGHLIGHT_CLASSES);
      }, 2000);
      setTargetPlaylistId(null);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentPage, targetPlaylistId]);

  useEffect(
    () => () => {
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    },
    [],
  );

  return (
    <>
      {/* 추천 플리 (isSlider 최대 3개) */}
      {sliderPlaylists.length > 0 && (
        <section aria-label="추천 플리">
          <PlaylistSectionHeader
            word="FEATURED"
            title="추천 플리"
            description="큐레이터가 골라둔 플레이리스트를 대표 트랙으로 먼저 만나보세요."
            headingLevel={1}
          />
          <FeaturedPlaylists
            playlists={sliderPlaylists}
            onMoveToPlaylist={handleMoveToPlaylist}
          />
        </section>
      )}

      {/* 전체 플레이리스트: 섹션 간격 모바일 3rem / 데스크톱 4rem */}
      <section
        id="bocalo-ply-section"
        aria-label="보카로 플리"
        className={`scroll-mt-24 ${sliderPlaylists.length > 0 ? 'mt-12 sm:mt-16' : ''}`}
      >
        <PlaylistSectionHeader
          word="PLAYLIST"
          title="보카로 플리"
          description="취향 저격 보카로 플리, 지금 바로 들어보세요."
          headingLevel={sliderPlaylists.length > 0 ? 2 : 1}
        />

        {playlists.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-16 text-center text-sm text-[var(--muted)]">
            표시할 플레이리스트가 없습니다.
          </p>
        ) : (
          <>
            <div className="flex flex-col gap-6 sm:gap-8">
              {paginatedPlaylists.map((playlist, index) => (
                <PlaylistCard
                  key={`${playlist.platform}-${playlist.id}`}
                  playlistId={playlist.id}
                  platform={playlist.platform}
                  playlistTitle={playlist.title}
                  description={playlist.description}
                  creator={playlist.creator}
                  index={(currentPage - 1) * ITEMS_PER_PAGE + index}
                />
              ))}
            </div>
            <PageNav
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              ariaLabel="보카로 플리 페이지 이동"
            />
          </>
        )}
      </section>
    </>
  );
}
