"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import { PlayBadge } from './PlayBadge';
import { RankChange } from './RankChange';
import type { Song } from '@/types/song';
import { isYouTubePlaceholderThumb, youTubeHqThumbUrl } from '@/lib/youtubeThumbnail';

interface SongListProps {
  song: Song;
  /** 메타 줄 오른쪽 영역 (음악 페이지의 플랫폼 버튼 등) */
  metaTrailing?: React.ReactNode;
}

function formatPublishDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

/**
 * 랭킹 카드 공통 언어 (홈 랭킹 · 음악 페이지 공용).
 * 썸네일 아래 왼쪽 고정 너비 열에 큰 평면 순위 숫자(1위만 청록),
 * 오른쪽에 제목(최대 2줄) · 아티스트(최대 2줄) · 메타 한 줄.
 * 제목·아티스트 영역은 최소 높이를 2줄로 고정해 카드 높이를 일정하게 유지한다.
 */
export function SongList({ song, metaTrailing }: SongListProps) {
  const [imageUrl, setImageUrl] = useState(song.thumbnailUrl);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageUrl(song.thumbnailUrl);
    setImageError(false);
  }, [song.thumbnailUrl]);

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    // 회색 플레이스홀더(120px)면 hqdefault로 교체한다.
    if (
      song.platformId &&
      isYouTubePlaceholderThumb(event.currentTarget) &&
      !imageUrl.includes('hqdefault.jpg')
    ) {
      setImageUrl(youTubeHqThumbUrl(song.platformId));
    }
  };

  const handleImageError = () => {
    if (song.platformId && imageUrl.includes('mqdefault.jpg')) {
      setImageUrl(`https://i.ytimg.com/vi/${song.platformId}/hqdefault.jpg`);
    } else {
      setImageError(true);
    }
  };

  const publishDate = formatPublishDate(song.publishDate);
  const hasDuration =
    Boolean(song.duration) && song.duration !== 'N/A' && song.duration !== '0:00';

  const titleColor = 'text-neutral-900 dark:text-neutral-50';
  const mutedColor = 'text-neutral-500 dark:text-neutral-400';
  const rankColor =
    song.rank === 1 ? 'text-miku-600 dark:text-miku-400' : titleColor;

  return (
    <article className="group flex h-full flex-col">
      <a
        href={song.mainUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block aspect-video w-full overflow-hidden rounded-xl bg-neutral-200 dark:bg-[var(--surface)]"
        aria-label={`${song.rank}위 ${song.title} - ${song.artist} (새 창)`}
      >
        {!imageError && imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={handleImageError}
            onLoad={handleImageLoad}
            unoptimized={imageUrl.includes('nicovideo') || imageUrl.includes('ytimg')}
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-neutral-200 dark:bg-[var(--surface)]">
            <ImageOff className="h-8 w-8 text-neutral-400" aria-hidden />
          </span>
        )}

        {hasDuration && (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
            {song.duration}
          </span>
        )}

        {/* 호버 재생 아이콘 */}
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/35 group-hover:opacity-100"
        >
          <PlayBadge size="md" className="group-hover:scale-105" />
        </span>
      </a>

      <div className="flex flex-1 gap-3 pt-3">
        {/* 순위: 고정 너비 열, 큰 평면 숫자 */}
        <span className="w-12 shrink-0 sm:w-[52px]">
          <span
            aria-hidden
            className={`block text-[34px] font-extrabold leading-none tabular-nums sm:text-[40px] ${rankColor}`}
          >
            {song.rank}
          </span>
          <RankChange rankChange={song.rankChange} isNewEntry={song.isNewEntry} />
        </span>

        <div className="flex min-w-0 flex-1 flex-col">
          <a
            href={song.mainUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <h3
              className={`line-clamp-2 min-h-[2.75em] break-words text-[15px] font-bold leading-snug transition-colors group-hover:text-miku-600 dark:group-hover:text-miku-400 ${titleColor}`}
              title={song.title}
            >
              {song.title}
            </h3>
          </a>
          {/* 아티스트: 최대 2줄, 넘치면 말줄임 (전체는 title 속성) */}
          <p
            className={`mt-1 line-clamp-2 min-h-[2.75em] break-words text-[13px] leading-snug ${mutedColor}`}
            title={song.artist}
          >
            {song.artist}
          </p>
          {(publishDate || metaTrailing) && (
            <div
              className={
                metaTrailing
                  ? 'mt-auto flex min-h-8 items-center gap-2 pt-1'
                  : 'mt-1.5'
              }
            >
              {publishDate && (
                <p
                  className={`min-w-0 truncate text-xs tabular-nums ${mutedColor}`}
                >
                  {publishDate}
                </p>
              )}
              {metaTrailing && (
                <div className="ml-auto shrink-0">{metaTrailing}</div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
