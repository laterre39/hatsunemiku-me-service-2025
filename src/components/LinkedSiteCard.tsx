import React from 'react';
import {
  ArrowUpRight, AudioLines, BookOpen, Database, Globe, Music2, PenTool, Rss, Tv,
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
 * 행 리스트: 카드 박스 없이 작은 민트 틴트 아이콘 배지 + 이름 + 외부링크 화살표.
 * 행 사이 얇은 구분선(마지막 행은 호출 쪽에서 border-b-0으로 제외),
 * 호버 시 배경만 옅은 민트 틴트, 그림자·그라데이션 없음.
 */
export const LinkedSiteCard = ({ site, className = '' }: {
  site: { name: string; url: string }; className?: string;
}) => {
  const Icon = siteIcon(site.name, site.url);
  return (
    <a href={site.url} target="_blank" rel="noopener noreferrer"
      className={`group flex h-full min-h-[2.75rem] items-center gap-2 rounded-md border-b border-[#e4e8e8] px-1.5 py-1.5 transition-colors hover:bg-[#e9f7f5]/70 dark:border-[#2c2c2c] dark:hover:bg-[#12332f]/60 ${className}`}>
      <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#e9f7f5] text-[#0b6e66] dark:bg-[#12332f] dark:text-[#39C5BB]">
        <Icon size={15} />
      </span>
      <span className="min-w-0 flex-1 text-[13px] font-bold leading-snug text-[#111] [overflow-wrap:anywhere] dark:text-[#f1f1f1]">{site.name}</span>
      <ArrowUpRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-all group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-[#0b6e66] dark:text-neutral-500 dark:group-hover:text-[#39C5BB]" />
    </a>
  );
};
