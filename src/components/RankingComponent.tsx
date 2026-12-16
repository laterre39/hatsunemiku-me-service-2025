"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VocaDbRanking, type RankingPeriod } from "@/components/VocaDbRanking";

interface RankingComponentProps {
  period?: RankingPeriod;
  onDark?: boolean;
  showMoreLink?: boolean;
}

export function RankingComponent({
  period = 'recent',
  onDark = false,
  showMoreLink = false,
}: RankingComponentProps) {
  return (
    <div>
      <VocaDbRanking limit={8} period={period} onDark={onDark} />
      {showMoreLink && (
        <div className="mt-8 flex justify-end">
          <Link
            href="/music"
            className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-5 py-2.5 text-sm font-bold transition-colors ${
              onDark
                ? 'border-white/40 text-white hover:border-miku-400 hover:text-miku-300'
                : 'border-neutral-300 text-neutral-800 hover:border-miku-400 hover:text-miku-600 dark:border-[#3a3a3a] dark:text-neutral-100 dark:hover:text-miku-400'
            }`}
          >
            신곡 랭킹 보기
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
