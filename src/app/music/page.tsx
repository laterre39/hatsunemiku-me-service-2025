"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { SongCard } from '@/components/SongCard';
import Pagination from '@/components/Pagination';
import { PageHeader } from '@/components/PageHeader';
import type { Song, Pv, WebLink } from '@/types/song';
import { buildArtistLine } from '@/lib/artistLine';
import { fetchRankingWithRetry } from '@/lib/rankingFetch';
import { ListTransition } from '@/components/motion';

interface VocaDbPv {
    id: number;
    service: string;
    url: string;
    thumbUrl: string;
    author: string;
    disabled: boolean;
    pvType: string;
}

interface VocaDbWebLink {
    description: string;
    disabled: boolean;
    url: string;
}

interface VocaDbArtistInfo {
    categories: string;
    name: string;
}

interface VocaDbSong {
    id: number;
    name: string;
    artistString: string;
    artists: VocaDbArtistInfo[];
    pvs: VocaDbPv[];
    webLinks: VocaDbWebLink[];
    lengthSeconds: number;
    publishDate?: string;
    rankChange?: number | null;
    isNewEntry?: boolean;
}

const MOBILE_PAGE_SIZE = 10;
const DEFAULT_PAGE_SIZE = 12;
const TOP_LIMIT = 50;

/**
 * 반응형 열 수 (CSS 미디어쿼리):
 * - 모바일(<640px): 1열
 * - 태블릿/터치(640–1400px, pointer:coarse): 2열
 * - 마우스 PC(1024px+, pointer:fine): 3열
 * - 1400px 초과 대형 화면: 3열
 * globals.css를 건드리지 않기 위해 페이지 전용 스타일로 둔다.
 */
const MUSIC_GRID_CSS = `
.music-song-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  column-gap: 1.5rem;
  row-gap: 1.5rem;
}
/* 카드 박스 없이 상단 구분선으로 곡을 나눈다. 첫 행은 제목 영역과 겹치지 않게 선을 뺀다. */
.music-song-grid > * {
  border-top: 1px solid var(--line);
  padding-top: 1.5rem;
}
.music-song-grid > *:first-child {
  border-top: 0;
  padding-top: 0;
}
@media (min-width: 640px) {
  .music-song-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .music-song-grid > *:nth-child(-n + 2) {
    border-top: 0;
    padding-top: 0;
  }
}
@media (min-width: 1024px) and (pointer: fine) {
  .music-song-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .music-song-grid > *:nth-child(-n + 3) {
    border-top: 0;
    padding-top: 0;
  }
}
@media (min-width: 1401px) {
  .music-song-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .music-song-grid > *:nth-child(-n + 3) {
    border-top: 0;
    padding-top: 0;
  }
}
`;

const getYouTubeId = (url: string): string | null => {
    const regex = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/ ]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
};

const formatDuration = (totalSeconds: number): string => {
    if (!totalSeconds || Number.isNaN(totalSeconds) || totalSeconds <= 0) return 'N/A';
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

const transformVocaDbData = (items: VocaDbSong[]): Song[] => {
    const transformedSongs = items.map((item) => {
        // 프로듀서 feat. 보컬로이드 형식으로 정규화·중복 제거한다.
        const artistName = buildArtistLine(item.artists, item.artistString);

        const enabledPvs = (item.pvs ?? []).filter(pv => !pv.disabled && pv.url);
        const enabledWebLinks = (item.webLinks ?? []).filter(link => !link.disabled && link.url);

        const youtubeOriginal = enabledPvs.find(pv => pv.service === 'Youtube' && pv.pvType === 'Original' && !pv.author?.includes('Topic'));
        const spotifyLink = enabledWebLinks.find(link => link.description === 'Spotify');
        const nicoOriginal = enabledPvs.find(pv => pv.service === 'NicoNicoDouga' && pv.pvType === 'Original');
        const bilibiliOriginal = enabledPvs.find(pv => pv.service === 'Bilibili' && pv.pvType === 'Original');

        let mainUrl = '';
        if (youtubeOriginal) mainUrl = youtubeOriginal.url;
        else if (spotifyLink) mainUrl = spotifyLink.url;
        else if (nicoOriginal) mainUrl = nicoOriginal.url;
        else if (bilibiliOriginal) mainUrl = bilibiliOriginal.url;
        else if (enabledPvs[0]) mainUrl = enabledPvs[0].url;

        if (!mainUrl) return null;

        const primaryPv = youtubeOriginal || nicoOriginal || bilibiliOriginal || enabledPvs[0];
        const youtubeId = primaryPv?.service === 'Youtube' ? getYouTubeId(primaryPv.url) : null;
        const thumbnailUrl = youtubeId
            ? `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`
            : primaryPv?.thumbUrl || '';

        // 플랫폼별 대표 링크 하나씩 (Original 우선)
        const pvByService = new Map<string, VocaDbPv>();
        for (const pv of enabledPvs) {
            const existing = pvByService.get(pv.service);
            if (!existing || (existing.pvType !== 'Original' && pv.pvType === 'Original')) {
                pvByService.set(pv.service, pv);
            }
        }
        const activePvs: Pv[] = Array.from(pvByService.values())
            .map(pv => ({ id: pv.id, service: pv.service, url: pv.url }));
        const activeWebLinks: WebLink[] = spotifyLink
            ? [{ description: spotifyLink.description, url: spotifyLink.url }]
            : [];

        const song: Omit<Song, 'rank'> = {
            title: item.name,
            artist: artistName,
            thumbnailUrl,
            platformId: youtubeId || '',
            mainUrl,
            duration: formatDuration(item.lengthSeconds),
            pvs: activePvs,
            webLinks: activeWebLinks,
            publishDate: item.publishDate,
            rankChange: item.rankChange ?? null,
            isNewEntry: item.isNewEntry ?? false,
        };
        return song;
    });

    return transformedSongs
        .filter((song): song is Omit<Song, 'rank'> => song !== null)
        .slice(0, TOP_LIMIT)
        .map((song, index) => ({ ...song, rank: index + 1 }));
};

function MusicSkeleton({ count }: { count: number }) {
    return (
        <div
            className="music-song-grid"
            role="status"
            aria-label="랭킹을 불러오는 중"
        >
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} aria-hidden>
                    <div className="aspect-video w-full animate-pulse rounded-xl bg-[var(--surface)]" />
                    <div className="flex gap-3 pt-3">
                        <div className="h-[34px] w-12 shrink-0 animate-pulse rounded bg-[var(--surface)] sm:h-10 sm:w-[52px]" />
                        <div className="min-w-0 flex-1">
                            <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--surface)]" />
                            <div className="mt-2 h-3.5 w-1/2 animate-pulse rounded bg-[var(--surface)]" />
                            <div className="mt-1 flex min-h-8 items-center justify-between gap-2 pt-1">
                                <div className="h-3 w-16 animate-pulse rounded bg-[var(--surface)]" />
                                <div className="flex shrink-0 gap-2">
                                    <div className="h-8 w-8 animate-pulse rounded-full bg-[var(--surface)]" />
                                    <div className="h-8 w-8 animate-pulse rounded-full bg-[var(--surface)]" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function MusicPage() {
    const [songs, setSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
    const mainRef = useRef<HTMLElement>(null);
    const pageSizeRef = useRef(DEFAULT_PAGE_SIZE);
    const currentPageRef = useRef(1);

    const fetchSongs = useCallback(async () => {
        setLoading(true);
        setError(false);
        try {
            const data = await fetchRankingWithRetry();
            setSongs(transformVocaDbData(data.items ?? []));
        } catch (err) {
            console.error('Failed to fetch VocaDB songs:', err);
            setError(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSongs();
    }, [fetchSongs]);

    // 페이지 크기: 모바일(<640px) 10곡, 그 외 12곡.
    // 640 경계를 넘으면 현재 페이지 첫 곡(앵커)이 포함되는 페이지로 재계산한다.
    useEffect(() => {
        const media = window.matchMedia('(max-width: 639px)');
        const applyPageSize = (isMobile: boolean, isInitial: boolean) => {
            const nextSize = isMobile ? MOBILE_PAGE_SIZE : DEFAULT_PAGE_SIZE;
            const prevSize = pageSizeRef.current;
            if (nextSize === prevSize) return;
            pageSizeRef.current = nextSize;
            setPageSize(nextSize);
            if (!isInitial) {
                const anchorIndex = (currentPageRef.current - 1) * prevSize;
                const nextPage = Math.floor(anchorIndex / nextSize) + 1;
                currentPageRef.current = nextPage;
                setCurrentPage(nextPage);
            }
        };
        applyPageSize(media.matches, true);
        const handleChange = (event: MediaQueryListEvent) => {
            applyPageSize(event.matches, false);
        };
        media.addEventListener('change', handleChange);
        return () => media.removeEventListener('change', handleChange);
    }, []);

    const totalPages = Math.max(1, Math.ceil(songs.length / pageSize));

    // 데이터/페이지 크기 변화로 현재 페이지가 범위를 벗어나면 보정한다.
    useEffect(() => {
        if (currentPage > totalPages) {
            currentPageRef.current = totalPages;
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const paginatedSongs = songs.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );

    const handlePageChange = (page: number) => {
        const nextPage = Math.min(Math.max(page, 1), totalPages);
        currentPageRef.current = nextPage;
        setCurrentPage(nextPage);
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        mainRef.current?.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start',
        });
    };

    return (
        <main ref={mainRef} className="scroll-mt-24">
            <style>{MUSIC_GRID_CSS}</style>

            <PageHeader
                word="MUSIC"
                title="보컬로이드 음악 랭킹"
                description="최근 발표된 보컬로이드 곡들을 대상으로, 영상 인기도를 정밀 분석하여 엄선한 인기 랭킹을 제공합니다."
            />

            {loading ? (
                <MusicSkeleton count={pageSize} />
            ) : error ? (
                <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border-[1.5px] border-dashed border-[var(--line)] px-4 py-10 text-center">
                    <TriangleAlert className="mb-2 h-7 w-7 text-miku-pink" aria-hidden />
                    <p className="font-bold text-[var(--ink)]">랭킹을 불러오지 못했습니다</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                        VocaDB 응답이 지연되고 있어요. 잠시 후 다시 시도해주세요.
                    </p>
                    <button
                        type="button"
                        onClick={fetchSongs}
                        className="mt-4 min-h-11 rounded-full border-[1.5px] border-miku-400 px-5 py-2 text-sm font-bold text-miku-600 transition-colors hover:bg-miku-400 hover:text-neutral-900 dark:text-miku-400"
                    >
                        다시 시도
                    </button>
                </div>
            ) : songs.length === 0 ? (
                <p className="rounded-2xl border-[1.5px] border-dashed border-[var(--line)] px-4 py-16 text-center text-sm text-[var(--muted)]">
                    표시할 랭킹 곡이 없습니다.
                </p>
            ) : (
                <>
                    <ListTransition transitionKey={currentPage} className="music-song-grid">
                        {paginatedSongs.map((song) => (
                            <SongCard key={song.rank} song={song} />
                        ))}
                    </ListTransition>
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                        ariaLabel="음악 랭킹 페이지 이동"
                    />
                </>
            )}
        </main>
    );
}
