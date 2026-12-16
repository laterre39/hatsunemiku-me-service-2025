'use client';

import { useCallback, useEffect, useState } from 'react';

export interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  thumbnail: string;
  url: string;
}

interface PlaylistData {
  items: PlaylistTrack[];
  totalResults: number;
}

/** 추천/보카로 카드 공통 셸: 중립 서피스 · 얇은 테두리 · 둥근 모서리 · 부드러운 그림자 */
export const PLAYLIST_CARD_SHELL =
  'rounded-[1.25rem] border-[1.5px] border-[var(--line)] bg-[var(--surface)] shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)]';

/** 알약 버튼 (주요) */
export const PLAYLIST_PILL_PRIMARY =
  'flex min-h-11 items-center justify-center gap-2 rounded-full bg-miku-400 px-5 py-3 text-sm font-bold text-neutral-900 transition-colors hover:bg-miku-300';

/** 알약 버튼 (보조) */
export const PLAYLIST_PILL_OUTLINE =
  'flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-[var(--line)] bg-[var(--bg)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-miku-400';

/** 중립 배지 */
export const PLAYLIST_BADGE =
  'inline-flex shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]';

/** 스켈레톤 블록 */
export const PLAYLIST_SKELETON_BLOCK =
  'animate-pulse rounded-md bg-neutral-200 dark:bg-neutral-800';

/**
 * /api/playlist 조회 공통 훅.
 * 대표 트랙은 featuredTrackIndices가 있으면 그 곡들, 없으면 앞 5곡.
 */
export function usePlaylistTracks(
  platform: 'youtube',
  playlistId: string,
  featuredTrackIndices?: number[],
) {
  const [data, setData] = useState<PlaylistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function fetchPlaylist() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `/api/playlist?platform=${platform}&playlistId=${encodeURIComponent(playlistId)}`,
        );
        if (!response.ok) throw new Error('Failed to fetch playlist');
        const json = (await response.json()) as PlaylistData;
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'An unknown error occurred');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchPlaylist();
    return () => {
      cancelled = true;
    };
  }, [platform, playlistId, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  const allTracks = data?.items ?? [];
  const featuredTracks =
    featuredTrackIndices && featuredTrackIndices.length > 0
      ? featuredTrackIndices.map((index) => allTracks[index]).filter(Boolean)
      : allTracks.slice(0, 5);

  return {
    data,
    loading,
    error,
    retry,
    allTracks,
    featuredTracks,
    totalResults: data?.totalResults ?? 0,
  };
}
