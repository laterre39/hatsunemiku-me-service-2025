import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { getTodayInKST, getMikuBirthdayInJST } from '@/lib/dateUtils';

const PROFILE_ROWS = [
  { label: '데뷔일', value: '2007.08.31' },
  { label: '코드', value: 'CV01' },
  { label: '상징 숫자', value: '39' },
];

/**
 * 홈 소개: (섹션 타이틀) → 전체 폭 일러스트 영역 → 텍스트/프로필 2열 콘텐츠.
 * CV01 표기는 이 소개 영역에만 둔다.
 */
export function MikuIntroduction() {
  const diffDays =
    differenceInDays(getTodayInKST(), getMikuBirthdayInJST()) + 1;

  return (
    <div>
      {/* 일러스트 영역: 전체 폭, object-contain이라 어떤 비율로 교체해도 잘리지 않는다 */}
      <figure>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[#d8e0e0] bg-[#e9eded] dark:border-[#2c2c2c] dark:bg-[#1c1c1c] md:aspect-[21/9]">
          <Image
            src="/gallery/cherrypop.png"
            alt="하츠네 미쿠 일러스트"
            fill
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="object-contain"
          />
          {/* 39 스티커 */}
          <span
            aria-hidden
            className="absolute left-3 top-3 flex h-12 w-12 -rotate-10 items-center justify-center rounded-full border-2 border-white bg-[#39C5BB] text-lg font-black text-[#04211e] shadow-md dark:border-[#0f0f0f] sm:left-4 sm:top-4 sm:h-14 sm:w-14"
          >
            39
          </span>
        </div>
        <figcaption className="mt-3.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="whitespace-nowrap text-sm font-extrabold text-neutral-900 dark:text-neutral-50">하츠네 미쿠</span>
            <span className="whitespace-nowrap text-[13px] tabular-nums text-neutral-500 dark:text-neutral-400">2007.08.31</span>
          </div>
          <a
            href="https://gall.dcinside.com/mgallery/board/view?id=mikuhatsune&no=381515"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0b6e66] hover:underline dark:text-[#39C5BB]"
          >
            Illustration by 자택관리인
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </figcaption>
      </figure>

      {/* 콘텐츠: 데스크톱 텍스트/프로필 2열, 모바일 1열 */}
      <div className="mt-8 grid items-start gap-6 min-[900px]:grid-cols-[minmax(0,7fr)_minmax(15rem,5fr)] min-[900px]:gap-12">
        <div>
          <div className="space-y-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-base">
            <p>
              <strong className="font-bold text-neutral-900 dark:text-white">
                하츠네 미쿠
              </strong>
              는 2007년 8월 31일, 크립톤 퓨처 미디어가 세상에 내놓은{' '}
              <span className="font-semibold text-[#1f7a73] dark:text-[#39C5BB]">
                음성 합성 소프트웨어
              </span>
              이자 영원한 16세의{' '}
              <span className="font-semibold text-[#FF7BAC]">버추얼 싱어</span>
              입니다.
            </p>
            <p>
              누구나 노래하게 할 수 있다는 가능성은 수많은 크리에이터들에게
              영감을 주었고, 음악·일러스트·영상 등 장르를 불문한 창작의 물결을
              일으키며 인터넷 문화의 상징이 되었습니다.
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              지금 이 순간에도 미쿠는 전 세계 팬들과 함께 끊임없이 새로운
              노래를 부르며, 음악과 기술의 경계를 허무는 무한한 가능성의
              아이콘으로 활약하고 있습니다.
            </p>
          </div>
        </div>

        <dl>
          {PROFILE_ROWS.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline justify-between gap-4 border-b border-[#d8e0e0] py-3 first:pt-1.5 dark:border-[#2c2c2c]"
            >
              <dt className="text-xs text-neutral-500 dark:text-neutral-400">{row.label}</dt>
              <dd className="text-right text-[15px] font-extrabold tabular-nums text-neutral-900 dark:text-neutral-50">{row.value}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4 border-b border-[#d8e0e0] py-3 dark:border-[#2c2c2c]">
            <dt className="text-xs text-neutral-500 dark:text-neutral-400">함께한 지</dt>
            <dd className="text-right text-[15px] font-extrabold tabular-nums text-[#0b6e66] dark:text-[#39C5BB]">{diffDays.toLocaleString()}일</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
