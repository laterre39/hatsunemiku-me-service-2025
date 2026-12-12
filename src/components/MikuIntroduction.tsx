import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { getTodayInKST, getMikuBirthdayInJST } from '@/lib/dateUtils';

const PROFILE_ROWS = [
  { label: '이름', value: '하츠네 미쿠 (初音ミク)' },
  { label: '코드', value: 'CV01 · VIRTUAL SINGER' },
  { label: '데뷔', value: '2007.08.31' },
  { label: '제작', value: '크립톤 퓨처 미디어' },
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
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-neutral-200 bg-[#f6f7f7] dark:border-[#2c2c2c] dark:bg-[#1c1c1c] sm:aspect-[21/9]">
          <span
            aria-hidden
            className="outline-word absolute right-4 top-3 text-6xl font-black sm:text-7xl"
          >
            39
          </span>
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
            className="absolute bottom-4 left-4 flex h-14 w-14 -rotate-12 items-center justify-center rounded-full bg-[#39C5BB] text-lg font-black text-neutral-900 shadow-md"
          >
            39
          </span>
        </div>
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-neutral-200 py-3 dark:border-[#2c2c2c]">
          <span className="text-sm font-bold text-neutral-900 dark:text-neutral-50">
            하츠네 미쿠
            <span className="ml-2 font-medium tabular-nums text-neutral-400 dark:text-neutral-500">
              2007.08.31
            </span>
          </span>
          <a
            href="https://gall.dcinside.com/mgallery/board/view?id=mikuhatsune&no=381515"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 transition-colors hover:text-[#1f7a73] dark:text-neutral-400 dark:hover:text-[#39C5BB]"
          >
            Illustration by 자택관리인
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </figcaption>
      </figure>

      {/* 콘텐츠: 데스크톱 텍스트/프로필 2열, 모바일 1열 */}
      <div className="mt-8 grid items-start gap-10 md:mt-10 md:grid-cols-2 md:gap-12">
        <div>
          <p className="text-sm font-bold tracking-[0.2em] text-[#1f7a73] dark:text-[#39C5BB]">
            CV01 / VIRTUAL SINGER / 2007.08.31
          </p>
          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-4xl">
            하츠네 미쿠
            <span className="ml-3 align-middle text-base font-medium text-neutral-400 dark:text-neutral-500">
              Hatsune Miku
            </span>
          </h3>
          <p className="mt-4 text-[15px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            함께한 지{' '}
            <span className="text-2xl font-black tabular-nums text-[#FF7BAC]">
              {diffDays.toLocaleString()}
            </span>
            일째
          </p>

          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-base">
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

        <dl className="border-t border-neutral-200 dark:border-[#2c2c2c] md:mt-10">
          {PROFILE_ROWS.map((row) => (
            <div
              key={row.label}
              className="flex items-baseline gap-6 border-b border-neutral-200 py-3.5 dark:border-[#2c2c2c]"
            >
              <dt className="w-14 shrink-0 text-sm font-bold text-neutral-400 dark:text-neutral-500">
                {row.label}
              </dt>
              <dd className="break-words text-[15px] font-semibold text-neutral-800 dark:text-neutral-100">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
