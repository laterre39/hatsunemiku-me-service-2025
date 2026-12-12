"use client";

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ImageOff, Play, TriangleAlert } from 'lucide-react';

interface VocaDbPv {
  service: string;
  url: string;
  thumbUrl: string;
  author: string;
  pvType: string;
  disabled: boolean;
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
  lengthSeconds?: number;
  publishDate?: string;
}

interface RankingSong {
  rank: number;
  title: string;
  /** '프로듀서 feat. 보컬로이드' 형식. 데이터가 없으면 artistString으로 대체 */
  artistLine: string;
  thumbnailUrl: string;
  platformId: string;
  mainUrl: string;
  duration: string;
  publishDate?: string;
}

const getYouTubeId = (url: string): string | null => {
  const regex = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/ ]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

const formatDuration = (totalSeconds?: number): string => {
  if (!totalSeconds || Number.isNaN(totalSeconds) || totalSeconds <= 0) return 'N/A';
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

function formatPublishDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

/** 실제 VocaDB Artists 필드만으로 '프로듀서 feat. 보컬로이드' 줄을 만든다. */
function buildArtistLine(item: VocaDbSong): string {
  const artists = item.artists ?? [];
  const hasCategory = (artist: VocaDbArtistInfo, category: string) =>
    (artist.categories ?? '')
      .split(',')
      .map((c) => c.trim())
      .includes(category);

  const producers = artists
    .filter((artist) => hasCategory(artist, 'Producer'))
    .map((artist) => artist.name)
    .filter(Boolean);
  const vocalists = artists
    .filter((artist) => hasCategory(artist, 'Vocalist'))
    .map((artist) => artist.name)
    .filter(Boolean);

  if (producers.length > 0 && vocalists.length > 0) {
    return `${producers.join(', ')} feat. ${vocalists.join(', ')}`;
  }
  if (producers.length > 0) return producers.join(', ');
  return item.artistString;
}

const transformVocaDbData = (items: VocaDbSong[], limit: number): RankingSong[] => {
  const transformedSongs = items.map((item) => {
    const enabledPvs = (item.pvs ?? []).filter((pv) => !pv.disabled);
    const targetPv =
      enabledPvs.find(
        (pv) => pv.service === 'Youtube' && pv.pvType === 'Original' && !pv.author?.includes('Topic'),
      ) ??
      enabledPvs.find((pv) => pv.service === 'NicoNicoDouga' && pv.pvType === 'Original') ??
      enabledPvs.find((pv) => pv.service === 'Youtube' && !pv.author?.includes('Topic')) ??
      enabledPvs.find((pv) => pv.service === 'NicoNicoDouga') ??
      enabledPvs[0];

    if (!targetPv) return null;

    const youtubeId =
      targetPv.service === 'Youtube' && targetPv.url ? getYouTubeId(targetPv.url) : null;
    const thumbnailUrl = youtubeId
      ? `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`
      : targetPv.thumbUrl || '';

    const song: Omit<RankingSong, 'rank'> = {
      title: item.name || 'Untitled',
      artistLine: buildArtistLine(item),
      thumbnailUrl,
      platformId: youtubeId || '',
      mainUrl: targetPv.url,
      duration: formatDuration(item.lengthSeconds),
      publishDate: item.publishDate,
    };

    return song;
  });

  return transformedSongs
    .filter((song): song is Omit<RankingSong, 'rank'> => song !== null)
    .slice(0, limit)
    .map((song, index) => ({ ...song, rank: index + 1 }));
};

export type RankingPeriod = 'recent' | 'all';

interface VocaDbRankingProps {
  limit?: number;
  period?: RankingPeriod;
  onDark?: boolean;
}

function RankingCard({ song, onDark }: { song: RankingSong; onDark: boolean }) {
  const [imageUrl, setImageUrl] = useState(song.thumbnailUrl);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageUrl(song.thumbnailUrl);
    setImageError(false);
  }, [song.thumbnailUrl]);

  const handleImageError = () => {
    if (song.platformId && imageUrl.includes('mqdefault.jpg')) {
      setImageUrl(`https://i.ytimg.com/vi/${song.platformId}/hqdefault.jpg`);
    } else {
      setImageError(true);
    }
  };

  const publishDate = formatPublishDate(song.publishDate);
  const hasDuration = song.duration && song.duration !== 'N/A';

  return (
    <a
      href={song.mainUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group block"
      aria-label={`${song.rank}위 ${song.title} - ${song.artistLine} (새 창)`}
    >
      {/* 썸네일: 재생시간만 표시 */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-neutral-200 dark:bg-[#1c1c1c]">
        {!imageError && imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={handleImageError}
            unoptimized={imageUrl.includes('nicovideo') || imageUrl.includes('ytimg')}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-neutral-200 dark:bg-[#1c1c1c]">
            <ImageOff className="h-8 w-8 text-neutral-400" aria-hidden />
          </div>
        )}
        {hasDuration && (
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
            {song.duration}
          </span>
        )}
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/35 group-hover:opacity-100"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#39C5BB] text-neutral-900">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </span>
      </div>

      {/* 썸네일 아래: 왼쪽 고정 너비 열의 큰 평면 순위 숫자 + 곡 정보 */}
      <div className="flex gap-2.5 pt-3 sm:gap-3">
        <div className="w-9 shrink-0 sm:w-11">
          <span
            aria-hidden
            className={`block text-[32px] font-black leading-none tabular-nums sm:text-4xl ${
              song.rank === 1
                ? 'text-[#39C5BB]'
                : onDark
                  ? 'text-white'
                  : 'text-neutral-900 dark:text-neutral-50'
            }`}
          >
            {song.rank}
          </span>
          {/* 순위 변동 데이터가 없어 표시하지 않는다 */}
        </div>
        <div className="min-w-0 flex-1">
          <h3
            className={`line-clamp-2 break-words text-sm font-bold leading-snug sm:text-[15px] ${
              onDark ? 'text-white' : 'text-neutral-900 dark:text-neutral-50'
            }`}
            title={song.title}
          >
            {song.title}
          </h3>
          <p
            className={`mt-1 line-clamp-2 break-words text-[13px] leading-snug ${
              onDark ? 'text-teal-100/70' : 'text-neutral-500 dark:text-neutral-400'
            }`}
            title={song.artistLine}
          >
            {song.artistLine}
          </p>
          {publishDate && (
            <p
              className={`mt-1 text-xs tabular-nums ${
                onDark ? 'text-teal-100/50' : 'text-neutral-400 dark:text-neutral-500'
              }`}
            >
              {publishDate}
            </p>
          )}
        </div>
      </div>
    </a>
  );
}

export function VocaDbRanking({
  limit = 8,
  period = 'recent',
  onDark = false,
}: VocaDbRankingProps) {
  const [songs, setSongs] = useState<RankingSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchSongs = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const query = period === 'all' ? '?period=all' : '';
      const res = await fetch(`/api/vocadb-ranking${query}`);
      if (!res.ok) {
        throw new Error(`API call failed: ${res.statusText}`);
      }
      const data = await res.json();
      setSongs(transformVocaDbData(data.items ?? [], limit));
    } catch (err) {
      console.error('Failed to fetch VocaDB songs:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [limit, period]);

  useEffect(() => {
    fetchSongs();
  }, [fetchSongs]);

  if (loading) {
    return (
      <div
        className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4"
        role="status"
        aria-label="랭킹을 불러오는 중"
      >
        {Array.from({ length: limit }).map((_, i) => (
          <div key={i} aria-hidden>
            <div
              className={`aspect-video w-full animate-pulse rounded-xl ${
                onDark ? 'bg-white/10' : 'bg-neutral-200 dark:bg-[#1c1c1c]'
              }`}
            />
            <div className="flex gap-3 pt-3">
              <div
                className={`h-9 w-9 shrink-0 animate-pulse sm:w-11 ${
                  onDark ? 'bg-white/10' : 'bg-neutral-200 dark:bg-[#1c1c1c]'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div
                  className={`h-4 w-4/5 animate-pulse ${
                    onDark ? 'bg-white/10' : 'bg-neutral-200 dark:bg-[#1c1c1c]'
                  }`}
                />
                <div
                  className={`mt-1.5 h-3.5 w-1/2 animate-pulse ${
                    onDark ? 'bg-white/10' : 'bg-neutral-200 dark:bg-[#1c1c1c]'
                  }`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-10 text-center ${
          onDark
            ? 'border-white/25 text-teal-50'
            : 'border-neutral-300 text-neutral-700 dark:border-[#2c2c2c] dark:text-neutral-200'
        }`}
      >
        <TriangleAlert className="mb-2 h-7 w-7 text-[#FF7BAC]" aria-hidden />
        <p className="font-bold">랭킹을 불러오지 못했습니다</p>
        <p
          className={`mt-1 text-sm ${
            onDark ? 'text-teal-100/60' : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          VocaDB 응답이 지연되고 있어요. 잠시 후 다시 시도해주세요.
        </p>
        <button
          type="button"
          onClick={fetchSongs}
          className="mt-4 rounded-full border border-[#39C5BB] px-4 py-2 text-sm font-bold text-[#1f7a73] transition-colors hover:bg-[#39C5BB] hover:text-neutral-900 dark:text-[#39C5BB]"
        >
          다시 시도
        </button>
      </div>
    );
  }

  if (songs.length === 0) {
    return (
      <p
        className={`rounded-2xl border border-dashed px-4 py-16 text-center text-sm ${
          onDark
            ? 'border-white/25 text-teal-100/60'
            : 'border-neutral-300 text-neutral-500 dark:border-[#2c2c2c] dark:text-neutral-400'
        }`}
      >
        표시할 랭킹 곡이 없습니다.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
      {songs.map((song) => (
        <RankingCard key={`${period}-${song.rank}`} song={song} onDark={onDark} />
      ))}
    </div>
  );
}
