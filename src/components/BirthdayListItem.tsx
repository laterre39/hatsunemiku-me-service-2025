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
    className={`col-span-2 flex items-center justify-between px-2 py-2 ${
      vocaloid.isHighlight ? 'bg-miku-pink/10' : ''
    }`}
  >
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span className="w-10 shrink-0 text-center text-xs font-semibold tabular-nums text-neutral-400 dark:text-neutral-500">
        {String(vocaloid.month).padStart(2, '0')}.
        {String(vocaloid.day).padStart(2, '0')}
      </span>
      <span
        aria-hidden
        className="h-2 w-2 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/50"
        style={{ backgroundColor: vocaloid.color }}
      />
      <span className="truncate text-sm font-bold text-neutral-800 dark:text-neutral-100">
        {vocaloid.name}
      </span>
    </div>
    <span
      className={`shrink-0 text-xs font-bold tabular-nums ${
        vocaloid.isHighlight
          ? 'text-miku-pink'
          : vocaloid.sortKey <= 7
            ? 'text-miku-600 dark:text-miku-400'
            : 'text-neutral-400 dark:text-neutral-500'
      }`}
    >
      {vocaloid.isHighlight ? `${vocaloid.anniversary}주년` : vocaloid.dDayText}
    </span>
  </li>
);
