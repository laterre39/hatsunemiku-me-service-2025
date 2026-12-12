import React from 'react';
import {
  AudioLines, BookOpen, Database, Globe, Music2, PenTool, Rss, Tv,
} from 'lucide-react';
import {
  FaCompactDisc, FaFacebook, FaSquareInstagram, FaSquareXTwitter, FaYoutube,
} from 'react-icons/fa6';

interface IconProps { size?: number; className?: string }
type SiteIcon = React.ComponentType<IconProps>;

/** 이름·URL 키워드로 사이트 성격에 맞는 아이콘을 고른다. */
function siteIcon(name: string, url: string): SiteIcon {
  const s = `${name} ${url}`.toLowerCase();
  if (s.includes('youtube') || s.includes('youtu.be')) return FaYoutube;
  if (s.includes('twitter') || s.includes('x.com') || /(^|\s)x(\s|$)/.test(s)) return FaSquareXTwitter;
  if (s.includes('instagram')) return FaSquareInstagram;
  if (s.includes('facebook')) return FaFacebook;
  if (s.includes('piapro')) return PenTool;
  if (s.includes('vocadb') || s.includes('database') || s.includes('데이터')) return Database;
  if (s.includes('karent') || s.includes('k!!te') || s.includes('music') || s.includes('음악')) return FaCompactDisc;
  if (s.includes('nicovideo') || s.includes('niconico') || s.includes('니코')) return Tv;
  if (s.includes('wiki') || s.includes('위키') || s.includes('가사')) return BookOpen;
  if (s.includes('blog') || s.includes('블로그') || s.includes('news') || s.includes('뉴스')) return Rss;
  if (s.includes('official') || s.includes('공식')) return AudioLines;
  if (s.includes('miku') || s.includes('미쿠') || s.includes('vocaloid') || s.includes('보카로')) return Music2;
  return Globe;
}

/**
 * 목업 .site-list a 그대로: 2열 구분선 리스트 행(카드 아님).
 * min-height 40px, 13px/600, 하단 1px 구분선, 호버 시 청록+밑줄.
 * 아이콘만 사이트 성격에 맞게 14px로 앞에 두고, 호버 시 아이콘도 청록으로 맞춘다.
 */
export const LinkedSiteCard = ({ site }: { site: { name: string; url: string } }) => {
  const Icon = siteIcon(site.name, site.url);
  return (
    <a href={site.url} target="_blank" rel="noopener noreferrer"
      className="group flex min-h-10 items-center gap-1.5 overflow-hidden whitespace-nowrap border-b border-[#e4e8e8] text-[13px] font-semibold text-[#333] hover:text-[#0b6e66] hover:underline dark:border-[#2c2c2c] dark:text-[#e5e5e5] dark:hover:text-[#39C5BB]">
      <Icon size={14} aria-hidden className="shrink-0 text-[#8a9a9a] transition-colors group-hover:text-[#0b6e66] dark:text-[#7a7a7a] dark:group-hover:text-[#39C5BB]" />
      <span className="min-w-0 truncate">{site.name}</span>
    </a>
  );
};
