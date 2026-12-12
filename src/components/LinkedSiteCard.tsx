import React from 'react';
import { AudioLines, ExternalLink, PenTool, BookOpen } from 'lucide-react';
import {
  FaCompactDisc,
  FaFacebook,
  FaSquareInstagram,
  FaSquareXTwitter,
} from 'react-icons/fa6';

interface IconProps {
  size?: number;
  className?: string;
}

const iconMap: { [key: string]: React.ComponentType<IconProps> } = {
  'Official Blog': AudioLines,
  'Official X': FaSquareXTwitter,
  'Official Facebook': FaFacebook,
  'Official Instagram': FaSquareInstagram,
  'KARENT Music': FaCompactDisc,
  'K!!te': FaCompactDisc,
  Piapro: PenTool,
  '보카로 가사 위키': BookOpen,
};

export const LinkedSiteCard = ({
  site,
}: {
  site: { name: string; url: string };
}) => {
  const Icon = iconMap[site.name] || ExternalLink;
  return (
    <a
      href={site.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex min-h-10 items-center gap-1.5 truncate border-b border-[#e4e8e8] text-[13px] font-semibold text-[#333] transition-colors hover:text-[#0b6e66] hover:underline dark:border-[#2c2c2c] dark:text-[#e5e5e5] dark:hover:text-[#39C5BB]"
    >
      <Icon
        size={14}
        className="shrink-0 text-neutral-400 transition-colors group-hover:text-miku-500 dark:group-hover:text-miku-400"
      />
      <span className="truncate">
        {site.name}
      </span>
    </a>
  );
};
