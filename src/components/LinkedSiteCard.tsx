import React from 'react';
import {
  AudioLines, BookOpen, Database, ExternalLink, Globe, Music2, PenTool, Rss, Tv,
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

export const LinkedSiteCard = ({ site }: { site: { name: string; url: string } }) => {
  const Icon = siteIcon(site.name, site.url);
  return (
    <a href={site.url} target="_blank" rel="noopener noreferrer"
      className="group flex min-h-11 items-center gap-2.5 rounded-lg border border-[#e4e8e8] bg-[#f7f9f9] px-2.5 py-2 text-[13px] font-semibold text-[#333] transition hover:-translate-y-px hover:border-[#39C5BB] hover:bg-white hover:text-[#0b6e66] dark:border-[#2c2c2c] dark:bg-[#161616] dark:text-[#e5e5e5] dark:hover:border-[#39C5BB] dark:hover:bg-[#1c1c1c] dark:hover:text-[#39C5BB]">
      <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#39C5BB] text-[#04211e] transition-colors group-hover:bg-[#FF7BAC] group-hover:text-[#2b0a18] dark:bg-[#177e75] dark:text-[#eafffb]">
        <Icon size={15} className="shrink-0" />
      </span>
      <span className="min-w-0 leading-snug [overflow-wrap:anywhere]">{site.name}</span>
      <ExternalLink size={11} aria-hidden className="ml-auto shrink-0 text-neutral-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-neutral-600" />
    </a>
  );
};
