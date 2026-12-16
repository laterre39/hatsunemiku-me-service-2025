"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import type { VocaCommunity } from "@/services/communityService";

const INITIAL_VISIBLE_COUNT = 6;

/** 커뮤니티: 타입 강조 없이 이름·설명·화살표만 있는 구분선 리스트 */
export function VocaloidCommunity({
  communities,
}: {
  communities: VocaCommunity[];
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const visibleCount = isExpanded ? communities.length : INITIAL_VISIBLE_COUNT;
  const canToggle = communities.length > INITIAL_VISIBLE_COUNT;

  if (communities.length === 0) {
    return (
      <p className="rounded-2xl border-[1.5px] border-dashed border-neutral-300 px-4 py-16 text-center text-sm text-neutral-500 dark:border-[var(--line)] dark:text-neutral-400">
        등록된 커뮤니티가 없습니다.
      </p>
    );
  }

  return (
    <div>
      <ul className="grid grid-cols-1 gap-x-10 border-t border-neutral-300 dark:border-[var(--line)] md:grid-cols-2">
        {communities.slice(0, visibleCount).map((community) => (
          <li
            key={community.id}
            className="border-b border-neutral-300 dark:border-[var(--line)]"
          >
            <a
              href={community.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 py-4"
            >
              <span className="min-w-0 flex-1">
                <span className="block break-words font-bold text-neutral-900 transition-colors group-hover:text-miku-600 dark:text-neutral-50 dark:group-hover:text-miku-400">
                  {community.name}
                </span>
                <span className="mt-0.5 line-clamp-2 block break-words text-sm text-neutral-500 dark:text-neutral-400">
                  {community.description}
                </span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-neutral-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-miku-400 dark:text-neutral-600"
                aria-hidden
              />
            </a>
          </li>
        ))}
      </ul>

      {canToggle && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 transition-colors hover:border-miku-400 hover:text-miku-600 dark:border-[var(--line)] dark:text-neutral-200 dark:hover:text-miku-400"
          >
            {isExpanded ? '닫기' : '더보기'}
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
