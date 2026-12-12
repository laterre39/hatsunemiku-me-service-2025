'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowDownCircle, ChevronLeft, ChevronRight, ImageOff, TriangleAlert } from 'lucide-react';
import { characterColor } from './characterColors';
import {
  PLAYLIST_CARD_SHELL,
  PLAYLIST_PILL_OUTLINE,
  PLAYLIST_PILL_PRIMARY,
  PLAYLIST_SKELETON_BLOCK,
  usePlaylistTracks,
} from './playlistShared';

const AUTO_ADVANCE_MS = 4000;
const STAGGER_MS = 1300;

interface PlaylistCardFeaturedProps {
  playlistId: string;
  platform: 'youtube' | 'spotify';
  playlistTitle: string;
  description?: string;
  creator?: string;
  featuredTrackIndices?: number[];
  /** 추천 카드 순서 (자동 전환 시차 · 캐릭터 컬러 점) */
  index?: number;
  onMoveToPlaylist: (playlistId: string, platform: string) => void;
}

function FeaturedSkeleton() {
  return (
    <div
      className={`${PLAYLIST_CARD_SHELL} mx-auto flex h-full w-full max-w-[28rem] flex-col gap-4 p-4 sm:max-w-none sm:flex-row sm:p-5 lg:flex-col`}
      role="status"
      aria-label="추천 플레이리스트를 불러오는 중"
    >
      <div className="aspect-video w-full shrink-0 animate-pulse rounded-2xl bg-neutral-200 dark:bg-neutral-800 sm:w-[min(44%,19.5rem)] lg:w-full" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col" aria-hidden>
        <div className={`${PLAYLIST_SKELETON_BLOCK} h-6 w-3/4`} />
        <div className={`${PLAYLIST_SKELETON_BLOCK} mt-3 h-4 w-1/3`} />
        <div className={`${PLAYLIST_SKELETON_BLOCK} mt-5 h-16 w-full rounded-2xl`} />
        <div className={`${PLAYLIST_SKELETON_BLOCK} mt-5 h-11 w-full rounded-full`} />
      </div>
    </div>
  );
}

export default function PlaylistCardFeatured({
  playlistId,
  platform,
  playlistTitle,
  description,
  creator,
  featuredTrackIndices,
  index = 0,
  onMoveToPlaylist,
}: PlaylistCardFeaturedProps) {
  const { data, loading, error, retry, featuredTracks } = usePlaylistTracks(
    platform,
    playlistId,
    featuredTrackIndices,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const hasAdvancedRef = useRef(false);

  const trackCount = featuredTracks.length;
  const safeActiveIndex = trackCount > 0 ? activeIndex % trackCount : 0;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(media.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  // 카드별 독립 자동 전환: 4초 간격, 첫 전환만 카드 순서만큼 시차.
  // 호버/포커스 중인 카드만 멈추고, 수동 전환 시 타이머가 리셋된다.
  useEffect(() => {
    if (trackCount <= 1 || isPaused || prefersReducedMotion) return;
    const delay = hasAdvancedRef.current
      ? AUTO_ADVANCE_MS
      : AUTO_ADVANCE_MS + index * STAGGER_MS;
    const timer = setTimeout(() => {
      hasAdvancedRef.current = true;
      setActiveIndex((value) => (value + 1) % trackCount);
    }, delay);
    return () => clearTimeout(timer);
  }, [trackCount, isPaused, prefersReducedMotion, index, activeIndex, timerResetKey]);

  const moveSlide = (direction: 1 | -1) => {
    if (trackCount <= 1) return;
    hasAdvancedRef.current = true;
    setActiveIndex((value) => (value + direction + trackCount) % trackCount);
    setTimerResetKey((value) => value + 1);
  };

  if (loading) return <FeaturedSkeleton />;

  if (error || !data) {
    return (
      <div
        className={`${PLAYLIST_CARD_SHELL} mx-auto flex h-full w-full max-w-[28rem] flex-col items-center justify-center px-5 py-10 text-center sm:max-w-none`}
      >
        <TriangleAlert className="mb-2 h-7 w-7 text-miku-pink" aria-hidden />
        <p className="font-bold text-[var(--ink)]">{playlistTitle}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          플레이리스트를 불러오지 못했습니다.
        </p>
        <button
          type="button"
          onClick={retry}
          className={`${PLAYLIST_PILL_OUTLINE} mt-4`}
        >
          다시 시도
        </button>
      </div>
    );
  }

  const arrowClassName =
    'absolute top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] transition-transform duration-200 hover:scale-125 focus-visible:scale-125 motion-reduce:transition-none';

  return (
    <article
      className={`${PLAYLIST_CARD_SHELL} mx-auto flex h-full w-full max-w-[28rem] flex-col gap-4 p-4 sm:max-w-none sm:flex-row sm:p-5 lg:flex-col`}
      onMouseEnter={() => {
        if (window.matchMedia('(hover: hover)').matches) setIsPaused(true);
      }}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={(event) => {
        // 키보드 포커스일 때만 멈춘다 (마우스 클릭 후 자동 전환이 막히지 않게)
        if ((event.target as HTMLElement).matches(':focus-visible')) {
          setIsPaused(true);
        }
      }}
      onBlur={() => setIsPaused(false)}
    >
      {/* 대표 트랙 페이드 슬라이더 (16:9, 태블릿 가로 카드에서 폭 상한) */}
      <div
        className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-neutral-200 dark:bg-neutral-800 sm:w-[min(44%,19.5rem)] sm:self-center lg:w-full lg:self-auto"
        role="group"
        aria-roledescription="carousel"
        aria-label={`${playlistTitle} 대표 트랙`}
      >
        {featuredTracks.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageOff className="h-10 w-10 text-neutral-400" aria-hidden />
          </div>
        ) : (
          featuredTracks.map((item, slideIndex) => {
            const isActive = slideIndex === safeActiveIndex;
            return (
              <a
                key={`${item.id}-${slideIndex}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isActive ? 0 : -1}
                aria-hidden={!isActive}
                aria-label={`${slideIndex + 1} / ${trackCount}: ${item.title} - ${item.artist} (새 창)`}
                className={`absolute inset-0 block transition-opacity duration-700 motion-reduce:transition-none ${
                  isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                }`}
              >
                {item.thumbnail ? (
                  <Image
                    src={item.thumbnail}
                    alt=""
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 19.5rem, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center bg-neutral-800">
                    <ImageOff className="h-10 w-10 text-neutral-500" aria-hidden />
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-3 pt-10 text-white">
                  <span className="line-clamp-2 break-words text-sm font-bold leading-tight" title={item.title}>
                    {item.title}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-white/80" title={item.artist}>
                    {item.artist}
                  </span>
                </span>
              </a>
            );
          })
        )}

        {trackCount > 1 && (
          <>
            <span aria-hidden className="pointer-events-none absolute right-3 top-3 z-20 flex items-center gap-1.5">
              {featuredTracks.map((item, slideIndex) => (
                <span
                  key={`${item.id}-dot-${slideIndex}`}
                  className={`h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                    slideIndex === safeActiveIndex ? 'w-5 bg-miku-400' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </span>
            <button
              type="button"
              onClick={() => moveSlide(-1)}
              aria-label="이전 대표 트랙"
              className={`${arrowClassName} left-1`}
            >
              <ChevronLeft className="h-9 w-9" strokeWidth={2.5} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => moveSlide(1)}
              aria-label="다음 대표 트랙"
              className={`${arrowClassName} right-1`}
            >
              <ChevronRight className="h-9 w-9" strokeWidth={2.5} aria-hidden />
            </button>
          </>
        )}
      </div>

      {/* 정보 영역 */}
      <div className="flex min-w-0 flex-1 flex-col">
        <h3
          className="line-clamp-2 break-words text-lg font-bold leading-snug text-[var(--ink)]"
          title={playlistTitle}
        >
          {playlistTitle}
        </h3>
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
        {description && (
          <p className="mt-4 line-clamp-3 break-words text-sm leading-relaxed text-[var(--muted)]">
            {description}
          </p>
        )}

        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => onMoveToPlaylist(playlistId, platform)}
            className={`${PLAYLIST_PILL_PRIMARY} w-full`}
          >
            <ArrowDownCircle className="h-5 w-5" aria-hidden />
            플레이리스트 보기
          </button>
        </div>
      </div>
    </article>
  );
}
