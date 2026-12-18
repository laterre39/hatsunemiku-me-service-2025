'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import Pagination from '@/components/Pagination';
import { ListTransition } from '@/components/motion';
import type { CuratedAlbum } from '@/services/albumService';

const ITEMS_PER_PAGE = 10;

/**
 * 앨범 목록 (페이지당 10개).
 * 추천 쇼케이스 앵커(#album-{vocadbId})가 다른 페이지의 앨범을 가리키면
 * 해당 페이지로 전환한 뒤 그 앨범 위치로 스크롤한다.
 */
export function AlbumListClient({ albums }: { albums: CuratedAlbum[] }) {
  const [currentPage, setCurrentPage] = useState(1);
  const listTopRef = useRef<HTMLDivElement>(null);
  const pendingScrollIdRef = useRef<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(albums.length / ITEMS_PER_PAGE));
  const paginatedAlbums = albums.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const goToAlbum = useCallback(
    (vocadbId: number) => {
      const index = albums.findIndex((album) => album.vocadbId === vocadbId);
      if (index < 0) return false;
      const targetPage = Math.floor(index / ITEMS_PER_PAGE) + 1;
      const elementId = `album-${vocadbId}`;
      if (targetPage === currentPage) {
        document.getElementById(elementId)?.scrollIntoView();
      } else {
        pendingScrollIdRef.current = elementId;
        setCurrentPage(targetPage);
      }
      return true;
    },
    [albums, currentPage],
  );

  // 페이지 전환 후 대기 중인 앨범으로 스크롤
  useEffect(() => {
    const elementId = pendingScrollIdRef.current;
    if (!elementId) return;
    pendingScrollIdRef.current = null;
    document.getElementById(elementId)?.scrollIntoView();
  }, [currentPage]);

  // 해시로 직접 진입하거나 해시가 바뀐 경우.
  // goToAlbum은 페이지가 바뀔 때마다 새로 만들어지므로 ref로 참조해
  // 수동 페이지 전환 때 해시 앨범 페이지로 되돌아가지 않게 한다.
  const goToAlbumRef = useRef(goToAlbum);
  goToAlbumRef.current = goToAlbum;
  useEffect(() => {
    const syncFromHash = () => {
      const match = window.location.hash.match(/^#album-(\d+)$/);
      if (match) goToAlbumRef.current(Number(match[1]));
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // 쇼케이스 앵커 클릭: 같은 해시를 다시 눌러도 동작하게 가로챈다
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href^="#album-"]',
      );
      if (!anchor) return;
      const match = anchor.getAttribute('href')?.match(/^#album-(\d+)$/);
      if (!match) return;
      if (goToAlbum(Number(match[1]))) {
        event.preventDefault();
        window.history.pushState(null, '', `#album-${match[1]}`);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [goToAlbum]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    listTopRef.current?.scrollIntoView();
  };

  return (
    <>
          <div ref={listTopRef} className="mb-2 flex scroll-mt-24 items-center gap-2.5 border-t border-[var(--line)] pt-10">
            <h2 className="text-lg font-extrabold tracking-tight text-[var(--ink)]">
              앨범 목록
            </h2>
            <span className="inline-flex items-center rounded-full bg-[var(--mint-band)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)]">
              총 {albums.length}장
            </span>
          </div>
          <ListTransition transitionKey={currentPage}>
          <ul>
          {paginatedAlbums.map((album) => (
            <li
              key={album.id}
              id={`album-${album.vocadbId}`}
              className="grid scroll-mt-24 grid-cols-[96px_minmax(0,1fr)] gap-4 border-t border-[var(--line)] py-6 first:border-t-0 first:pt-0 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-6"
            >
              {album.coverUrl ? (
                <Image
                  src={album.coverUrl}
                  alt={`${album.name} 커버`}
                  width={280}
                  height={280}
                  className="aspect-square w-full rounded-xl object-cover ring-[1.5px] ring-black/10 dark:ring-white/10"
                />
              ) : (
                <div
                  aria-hidden
                  className="flex aspect-square w-full items-center justify-center rounded-xl bg-[var(--mint-band)] text-2xl font-black text-[var(--accent)]"
                >
                  ♪
                </div>
              )}
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold tracking-tight text-[var(--ink)] sm:text-xl">
                  {album.name}
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {album.artistString}
                  {album.releaseYear ? ` · ${album.releaseYear}` : ''}
                </p>
                {album.comment && (
                  <p className="mt-3 max-w-2xl text-sm leading-[1.75] break-keep text-[var(--ink)]">
                    {album.comment}
                  </p>
                )}
                {album.tracks.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[13px] font-bold text-[var(--ink)]">
                      추천 트랙
                    </span>
                    {album.tracks.slice(0, 3).map((track) => (
                      <span
                        key={track.name}
                        className="inline-flex items-center rounded-full bg-[var(--surface)] px-2.5 py-1 text-xs font-bold text-[var(--muted)]"
                      >
                        {track.name}
                      </span>
                    ))}
                  </div>
                )}
                {album.links.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {album.links.map((link) => (
                      <a
                        key={link.description}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-[var(--line)] px-3 text-[13px] font-bold text-[var(--ink)] transition-colors hover:border-miku-400 hover:text-[var(--accent)]"
                      >
                        {link.description}
                        <ExternalLink size={13} aria-hidden />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
          </ul>
          </ListTransition>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        ariaLabel="앨범 목록 페이지 이동"
      />
    </>
  );
}
