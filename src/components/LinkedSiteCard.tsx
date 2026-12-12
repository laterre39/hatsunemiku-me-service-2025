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
      className="group flex items-center gap-2.5 border border-neutral-200 px-3 py-2.5 transition-colors hover:border-miku-400 dark:border-[#2c2c2c]"
    >
      <Icon
        size={18}
        className="shrink-0 text-neutral-400 transition-colors group-hover:text-miku-500 dark:group-hover:text-miku-400"
      />
      <span className="truncate text-sm font-semibold text-neutral-700 transition-colors group-hover:text-neutral-900 dark:text-neutral-200 dark:group-hover:text-white">
        {site.name}
      </span>
    </a>
  );
};
