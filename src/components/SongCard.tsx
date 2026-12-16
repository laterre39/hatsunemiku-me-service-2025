"use client";

import React from 'react';
import { FaSpotify, FaYoutube } from 'react-icons/fa6';
import { SiBilibili, SiNiconico } from 'react-icons/si';
import type { Song } from '@/types/song';
import { SongList } from './SongList';

interface SongCardProps {
  song: Song;
}

interface PlatformLink {
  service: string;
  name: string;
  url: string;
  icon: React.ReactNode;
  hoverClassName: string;
}

const PLATFORM_ORDER = ['Youtube', 'NicoNicoDouga', 'Spotify', 'Bilibili'] as const;

const PLATFORM_META: Record<
  (typeof PLATFORM_ORDER)[number],
  { name: string; icon: React.ReactNode; hoverClassName: string }
> = {
  Youtube: {
    name: 'YouTube',
    icon: <FaYoutube className="h-5 w-5" aria-hidden />,
    hoverClassName: 'hover:text-brand-youtube focus-visible:text-brand-youtube',
  },
  NicoNicoDouga: {
    name: 'NicoNico',
    icon: <SiNiconico className="h-5 w-5" aria-hidden />,
    hoverClassName:
      'hover:text-black focus-visible:text-black dark:hover:text-white dark:focus-visible:text-white',
  },
  Spotify: {
    name: 'Spotify',
    icon: <FaSpotify className="h-5 w-5" aria-hidden />,
    hoverClassName: 'hover:text-brand-spotify focus-visible:text-brand-spotify',
  },
  Bilibili: {
    name: 'Bilibili',
    icon: <SiBilibili className="h-5 w-5" aria-hidden />,
    hoverClassName: 'hover:text-brand-bilibili focus-visible:text-brand-bilibili',
  },
};

/**
 * 음악 페이지 곡 카드.
 * 메인 랭킹 카드(SongList) 언어에 메타 줄 오른쪽 플랫폼 로고 아이콘 버튼을 더한다.
 * 링크는 실제 데이터(pvs · Spotify webLinks)에 있는 플랫폼만 표시한다.
 */
export function SongCard({ song }: SongCardProps) {
  const urlByService = new Map<string, string>();
  for (const pv of song.pvs) {
    if (pv.url && !urlByService.has(pv.service)) {
      urlByService.set(pv.service, pv.url);
    }
  }
  for (const link of song.webLinks) {
    if (link.url && !urlByService.has(link.description)) {
      urlByService.set(link.description, link.url);
    }
  }

  const links: PlatformLink[] = PLATFORM_ORDER.flatMap((service) => {
    const url = urlByService.get(service);
    if (!url) return [];
    return [{ service, url, ...PLATFORM_META[service] }];
  });

  return (
    <SongList
      song={song}
      metaTrailing={
        links.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {links.map((link) => (
              <a
                key={link.service}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                title={link.name}
                aria-label={`${link.name}에서 듣기 (새 창)`}
                className={`relative flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:bg-[var(--surface)] focus-visible:bg-[var(--surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-400 ${link.hoverClassName}`}
              >
                {link.icon}
              </a>
            ))}
          </div>
        ) : undefined
      }
    />
  );
}
