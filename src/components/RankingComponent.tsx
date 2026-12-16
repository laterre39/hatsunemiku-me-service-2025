"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VocaDbRanking, type RankingPeriod } from "@/components/VocaDbRanking";

interface RankingComponentProps {
  period?: RankingPeriod;
  showMoreLink?: boolean;
}

export function RankingComponent({
  period = 'recent',
  showMoreLink = false,
}: RankingComponentProps) {
  return (
    <div>
      <VocaDbRanking limit={8} period={period} />
      {showMoreLink && (
        <div className="mt-8 flex justify-end">
          <Link
            href="/music"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:border-miku-400 hover:text-miku-600 dark:border-[var(--line)] dark:text-neutral-100 dark:hover:text-miku-400"
          >
            신곡 랭킹 보기
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
