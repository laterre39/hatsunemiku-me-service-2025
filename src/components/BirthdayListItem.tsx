import React from 'react';

export interface VocaloidBirthday {
  name: string;
  month: number;
  day: number;
  year: number;
  color: string;
  dDayText: string;
  isHighlight: boolean;
  sortKey: number;
  anniversary: number;
}

export const BirthdayListItem = ({
  vocaloid,
}: {
  vocaloid: VocaloidBirthday;
}) => (
  <li
    className={`grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-2.5 border-b border-[#d3dada] py-2 text-sm last:border-b-0 dark:border-[#3a3a3a] ${
      vocaloid.isHighlight ? 'bg-miku-pink/10' : ''
    }`}
  >
    <>
      <span className="text-[13px] tabular-nums text-neutral-500 dark:text-neutral-400">
        {String(vocaloid.month).padStart(2, '0')}.
        {String(vocaloid.day).padStart(2, '0')}
      </span>
      <span className="flex min-w-0 items-center gap-2 font-semibold leading-snug text-[#111] dark:text-[#f1f1f1]">
        <span aria-hidden className="h-[7px] w-[7px] shrink-0 rounded-full ring-[1.5px] ring-black/15 dark:ring-white/50" style={{ backgroundColor: vocaloid.color }} />
        <span className="min-w-0 [overflow-wrap:anywhere]">{vocaloid.name}</span>
      </span>
    </>
    <span
      className={`shrink-0 text-xs font-bold tabular-nums ${
        vocaloid.isHighlight
          ? 'text-miku-pink'
          : vocaloid.sortKey <= 7
            ? 'text-miku-600 dark:text-miku-400'
            : 'text-[#526161] dark:text-[#b3b3b3]'
      }`}
    >
      {vocaloid.isHighlight ? `${vocaloid.anniversary}주년` : vocaloid.dDayText}
    </span>
  </li>
);
