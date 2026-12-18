'use client';

import { useEffect, useRef, useState } from 'react';
import PlaylistCard from '@/components/PlaylistCard';
import FeaturedPlaylists from '@/components/FeaturedPlaylists';
import Pagination from '@/components/Pagination';
import { PageHeader } from '@/components/PageHeader';
import { ListTransition } from '@/components/motion';
import { VocaPlaylist } from '@/services/playlistService';

const ITEMS_PER_PAGE = 5;
const HIGHLIGHT_CLASSES = [
  'ring-2',
  'ring-miku-400',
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

  // 메인 위젯 등에서 #playlist-{platform}-{id} 해시로 들어오면 해당 카드 페이지로 이동
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash.startsWith('playlist-')) return;
    const index = playlists.findIndex(
      (p) => `playlist-${p.platform}-${p.id}` === hash,
    );
    if (index === -1) return;
    setCurrentPage(Math.floor(index / ITEMS_PER_PAGE) + 1);
    setTargetPlaylistId(hash);
    // 최초 진입 시 한 번만 처리한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          <PageHeader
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
        <PageHeader
          word="PLAYLIST"
          title="보카로 플리"
          description="취향 저격 보카로 플리, 지금 바로 들어보세요."
          headingLevel={sliderPlaylists.length > 0 ? 2 : 1}
        />

        {playlists.length === 0 ? (
          <p className="rounded-2xl border-[1.5px] border-dashed border-[var(--line)] px-4 py-16 text-center text-sm text-[var(--muted)]">
            표시할 플레이리스트가 없습니다.
          </p>
        ) : (
          <>
            <ListTransition
              transitionKey={currentPage}
              className="flex flex-col gap-6 sm:gap-8"
            >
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
            </ListTransition>
            <Pagination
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
