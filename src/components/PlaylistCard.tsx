'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ImageOff,
  ListMusic,
  MessageSquareQuote,
  Music,
  Star,
  TriangleAlert,
} from 'lucide-react';
import { FaSpotify, FaYoutube } from 'react-icons/fa';
import { characterColor } from './characterColors';
import {
  PLAYLIST_BADGE,
  PLAYLIST_CARD_SHELL,
  PLAYLIST_PILL_OUTLINE,
  PLAYLIST_PILL_PRIMARY,
  PLAYLIST_SKELETON_BLOCK,
  usePlaylistTracks,
} from './playlistShared';

interface PlaylistCardProps {
  playlistId: string;
  platform: 'youtube' | 'spotify';
  playlistTitle: string;
  description?: string;
  creator?: string;
  featuredTrackIndices?: number[];
  /** 목록 순서 (캐릭터 컬러 점) */
  index?: number;
}

function PlaylistCardSkeleton({ id }: { id: string }) {
  return (
    <div
      id={id}
      className={`${PLAYLIST_CARD_SHELL} scroll-mt-24 p-4 sm:p-6`}
      role="status"
      aria-label="플레이리스트를 불러오는 중"
    >
      <div className="flex items-start justify-between gap-4" aria-hidden>
        <div className={`${PLAYLIST_SKELETON_BLOCK} h-7 w-3/5`} />
        <div className={`${PLAYLIST_SKELETON_BLOCK} h-8 w-24 shrink-0 rounded-full`} />
      </div>
      <div className={`${PLAYLIST_SKELETON_BLOCK} mt-3 h-4 w-1/4`} aria-hidden />
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5" aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`aspect-video w-full animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800 ${i === 4 ? 'hidden md:block' : ''}`}
          />
        ))}
      </div>
      <div className={`${PLAYLIST_SKELETON_BLOCK} mt-6 h-24 w-full rounded-2xl`} aria-hidden />
      <div className="mt-6 flex flex-col gap-3 sm:flex-row" aria-hidden>
        <div className={`${PLAYLIST_SKELETON_BLOCK} h-11 flex-1 rounded-full`} />
        <div className={`${PLAYLIST_SKELETON_BLOCK} h-11 flex-1 rounded-full`} />
      </div>
    </div>
  );
}

export default function PlaylistCard({
  playlistId,
  platform,
  playlistTitle,
  description,
  creator,
  featuredTrackIndices,
  index = 0,
}: PlaylistCardProps) {
  const { data, loading, error, retry, allTracks, featuredTracks, totalResults } =
    usePlaylistTracks(platform, playlistId, featuredTrackIndices);
  const [isExpanded, setIsExpanded] = useState(false);

  if (loading) {
    return <PlaylistCardSkeleton id={`playlist-${platform}-${playlistId}`} />;
  }

  if (error || !data) {
    return (
      <div
        id={`playlist-${platform}-${playlistId}`}
        className={`${PLAYLIST_CARD_SHELL} scroll-mt-24 px-5 py-10 text-center`}
      >
        <TriangleAlert className="mx-auto mb-2 h-7 w-7 text-miku-pink" aria-hidden />
        <p className="font-bold text-[var(--ink)]">{playlistTitle}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          플레이리스트를 불러오지 못했습니다.
        </p>
        <button
          type="button"
          onClick={retry}
          className={`${PLAYLIST_PILL_OUTLINE} mx-auto mt-4`}
        >
          다시 시도
        </button>
      </div>
    );
  }

  const PlatformIcon = platform === 'youtube' ? FaYoutube : FaSpotify;
  const platformName = platform === 'youtube' ? 'YouTube' : 'Spotify';
  const iconColor = platform === 'youtube' ? 'text-[#ff0033]' : 'text-[#1db954]';
  const playlistUrl =
    platform === 'youtube'
      ? `https://www.youtube.com/playlist?list=${playlistId}`
      : `https://open.spotify.com/playlist/${playlistId}`;
  const trackListId = `playlist-tracks-${platform}-${playlistId}`;

  return (
    <article
      id={`playlist-${platform}-${playlistId}`}
      className={`${PLAYLIST_CARD_SHELL} scroll-mt-24 p-4 transition-shadow duration-300 sm:p-6`}
    >
      {/* 제목 · Tracks 배지 */}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <h3
          className="min-w-0 flex-1 break-words text-xl font-bold leading-snug text-[var(--ink)]"
          title={playlistTitle}
        >
          {playlistTitle}
        </h3>
        <span className={PLAYLIST_BADGE}>
          <Music className="h-3.5 w-3.5" aria-hidden />
          {totalResults} Tracks
        </span>
      </div>
      {creator && (
        <p className="mt-2 flex items-center gap-2 text-sm text-[var(--muted)]">
          <span
            aria-hidden
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: characterColor(index) }}
          />
          <span className="min-w-0 break-words">
            Curated by <span className="font-semibold text-[var(--ink)]">{creator}</span>
          </span>
        </p>
      )}

      {/* 대표 트랙 썸네일 (상단) */}
      <div className="mt-6 flex items-center gap-2">
        <Star className="h-5 w-5 shrink-0 text-miku-500 dark:text-miku-400" aria-hidden />
        <h4 className="text-base font-bold text-[var(--ink)]">Curator&#39;s Pick</h4>
      </div>
      <p className="ml-7 mt-0.5 text-sm text-[var(--muted)]">큐레이터가 엄선한 트랙</p>

      {featuredTracks.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
          {featuredTracks.map((item, trackIndex) => (
            <a
              key={`${item.id}-${trackIndex}`}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`group/item relative block aspect-video overflow-hidden rounded-xl bg-neutral-200 dark:bg-neutral-800 ${trackIndex === 4 ? 'hidden md:block' : ''}`}
              aria-label={`${item.title} - ${item.artist} (새 창)`}
            >
              {item.thumbnail ? (
                <Image
                  src={item.thumbnail}
                  alt=""
                  fill
                  sizes="(max-width: 767px) 50vw, 20vw"
                  className="object-cover transition-transform duration-300 group-hover/item:scale-105"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center">
                  <ImageOff className="h-8 w-8 text-neutral-400" aria-hidden />
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 pb-2 pt-8 text-white">
                <span className="line-clamp-2 break-words text-[13px] font-semibold leading-tight" title={item.title}>
                  {item.title}
                </span>
                <span className="block truncate text-[11px] text-white/80" title={item.artist}>
                  {item.artist}
                </span>
              </span>
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
          표시할 트랙이 없습니다.
        </p>
      )}

      {/* Curator's Note (썸네일 아래) */}
      {description && (
        <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 sm:p-5">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-miku-600 dark:text-miku-400">
            <MessageSquareQuote className="h-4 w-4" aria-hidden />
            Curator&#39;s Note
          </p>
          <p className="mt-2 break-words text-sm leading-relaxed text-[var(--ink)]">
            {description}
          </p>
        </div>
      )}

      {/* 플랫폼 이동 · 모든 트랙 보기 */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={playlistUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${PLAYLIST_PILL_PRIMARY} flex-1`}
        >
          <PlatformIcon className={`h-5 w-5 ${iconColor}`} aria-hidden />
          {platformName}에서 보기
          <ExternalLink className="h-4 w-4 opacity-70" aria-hidden />
        </a>
        <button
          type="button"
          onClick={() => setIsExpanded((value) => !value)}
          aria-expanded={isExpanded}
          aria-controls={trackListId}
          className={`${PLAYLIST_PILL_OUTLINE} flex-1`}
        >
          <ListMusic className="h-5 w-5 text-miku-600 dark:text-miku-400" aria-hidden />
          {isExpanded ? '트랙 리스트 숨기기' : '모든 트랙 보기'}
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-[var(--muted)]" aria-hidden />
          ) : (
            <ChevronDown className="h-4 w-4 text-[var(--muted)]" aria-hidden />
          )}
        </button>
      </div>

      {/* 전체 트랙 목록 펼침 */}
      <div
        id={trackListId}
        className={`grid transition-[grid-template-rows] duration-500 ease-in-out motion-reduce:transition-none ${
          isExpanded ? '[grid-template-rows:1fr]' : '[grid-template-rows:0fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="mt-5 max-h-[600px] overflow-y-auto border-t border-[var(--line)] pt-3 pr-1">
            <ul className="space-y-1 pb-2">
              {allTracks.map((item, trackIndex) => (
                <li key={`${item.id}-${trackIndex}`}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/track flex min-h-11 items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-[var(--bg)]"
                  >
                    <span className="w-8 shrink-0 text-center text-sm font-bold tabular-nums text-[var(--muted)] group-hover/track:text-miku-600 dark:group-hover/track:text-miku-400">
                      {trackIndex + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[var(--ink)]" title={item.title}>
                        {item.title}
                      </span>
                      <span className="block truncate text-xs text-[var(--muted)]" title={item.artist}>
                        {item.artist}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}
