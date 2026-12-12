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
    icon: <FaYoutube className="h-6 w-6" aria-hidden />,
    hoverClassName: 'hover:text-[#ff0033] focus-visible:text-[#ff0033]',
  },
  NicoNicoDouga: {
    name: 'NicoNico',
    icon: <SiNiconico className="h-6 w-6" aria-hidden />,
    hoverClassName:
      'hover:text-black focus-visible:text-black dark:hover:text-white dark:focus-visible:text-white',
  },
  Spotify: {
    name: 'Spotify',
    icon: <FaSpotify className="h-6 w-6" aria-hidden />,
    hoverClassName: 'hover:text-[#1db954] focus-visible:text-[#1db954]',
  },
  Bilibili: {
    name: 'Bilibili',
    icon: <SiBilibili className="h-6 w-6" aria-hidden />,
    hoverClassName: 'hover:text-[#00a1d6] focus-visible:text-[#00a1d6]',
  },
};

/**
 * 음악 페이지 곡 카드.
 * 메인 랭킹 카드(SongList) 언어에 플랫폼 로고 아이콘 버튼 한 줄을 더한다.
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
      footer={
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
                className={`flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-miku-400 ${link.hoverClassName}`}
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
