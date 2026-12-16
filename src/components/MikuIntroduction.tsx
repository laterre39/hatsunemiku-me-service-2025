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
      <figure className="mt-6 md:mt-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border-[1.5px] border-[#d8e0e0] bg-[#e9eded] px-5 pt-5 [background-image:repeating-linear-gradient(90deg,rgba(11,110,102,.10)_0_1px,transparent_1px_56px),repeating-linear-gradient(0deg,rgba(11,110,102,.10)_0_1px,transparent_1px_28px)] dark:border-[#3a3a3a] dark:bg-[#1c1c1c] dark:[background-image:repeating-linear-gradient(90deg,rgba(57,197,187,.13)_0_1px,transparent_1px_56px),repeating-linear-gradient(0deg,rgba(57,197,187,.13)_0_1px,transparent_1px_28px)] md:aspect-[21/9]">
          <Image
            src="/gallery/cherrypop.png"
            alt="하츠네 미쿠 일러스트"
            fill
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="object-contain object-bottom"
          />
          {/* 39 스티커 */}
          <span
            aria-hidden
            className="absolute left-3 top-3 z-[2] flex h-12 w-12 -rotate-10 items-center justify-center rounded-full border-2 border-white bg-[#39C5BB] text-lg font-black text-[#04211e] shadow-[0_8px_18px_-8px_rgba(0,0,0,.4)] dark:border-[#161616] sm:left-4 sm:top-4 sm:h-14 sm:w-14 sm:text-[1.375rem]"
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
            className="mt-[0.1875rem] inline-flex items-center gap-1 text-xs font-semibold text-[#0b6e66] hover:underline dark:text-[#39C5BB]"
          >
            Illustration by 자택관리인
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </figcaption>
      </figure>

      {/* 콘텐츠: 데스크톱 텍스트/프로필 2열, 모바일 1열 */}
      <div className="mt-6 grid items-start gap-6 md:mt-8 min-[900px]:grid-cols-[minmax(0,7fr)_minmax(15rem,5fr)] min-[900px]:gap-12">
        <div>
          <div className="grid gap-3 text-[15px] leading-[1.8] text-[#333] [word-break:keep-all] dark:text-[#e5e5e5]">
            <p>
              <strong className="font-bold text-neutral-900 dark:text-white">
                하츠네 미쿠
              </strong>
              는 2007년 8월 31일, 크립톤 퓨처 미디어가 세상에 내놓은{' '}
              음성 합성 소프트웨어이자 영원한 16세의 버추얼 싱어
              입니다.
            </p>
            <p>
              누구나 노래하게 할 수 있다는 가능성은 수많은 크리에이터들에게
              영감을 주었고, 음악·일러스트·영상 등 장르를 불문한 창작의 물결을
              일으키며 인터넷 문화의 상징이 되었습니다.
            </p>
            <p>지금 이 순간에도 미쿠는 전 세계 팬들과 함께 새로운 노래를 부르며, 음악과 기술의 경계를 허무는 아이콘으로 활약하고 있습니다.</p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-8 min-[900px]:grid-cols-1 min-[900px]:gap-x-0">
          {PROFILE_ROWS.map((row) => (
            <div
              key={row.label}
              className="flex flex-col justify-center border-t border-[#d8e0e0] py-3 dark:border-[#3a3a3a] min-[900px]:flex-row min-[900px]:items-baseline min-[900px]:justify-between min-[900px]:gap-4 min-[900px]:border-b min-[900px]:border-t-0 min-[900px]:py-[0.8125rem] min-[900px]:first:pt-1.5"
            >
              <dt className="text-xs text-neutral-500 dark:text-neutral-400">{row.label}</dt>
              <dd className="mt-[0.1875rem] text-[15px] font-extrabold tabular-nums text-neutral-900 dark:text-neutral-50 min-[900px]:mt-0 min-[900px]:text-right">{row.value}</dd>
            </div>
          ))}
          <div className="flex flex-col justify-center border-b border-t border-[#d8e0e0] py-3 dark:border-[#3a3a3a] min-[900px]:flex-row min-[900px]:items-baseline min-[900px]:justify-between min-[900px]:gap-4 min-[900px]:border-t-0 min-[900px]:py-[0.8125rem]">
            <dt className="text-xs text-neutral-500 dark:text-neutral-400">함께한 지</dt>
            <dd className="mt-[0.1875rem] text-[15px] font-extrabold tabular-nums text-[#0b6e66] dark:text-[#39C5BB] min-[900px]:mt-0 min-[900px]:text-right">{diffDays.toLocaleString()}일</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
