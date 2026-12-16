"use client";

import { useEffect, useRef, useState } from "react";
import Pagination from "@/components/Pagination";
import { CalendarPlus, Check, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { PageHeader } from "@/components/PageHeader";
import { getTodayInKST } from "@/lib/dateUtils";
import { VocaEvent } from "@/types/event";
import {
  EventModal,
  EventTicket,
  eventDateDisplay,
  eventStatus,
  eventWeekday,
  normalizeEvent,
  type NormalizedEvent,
} from "@/components/EventSchedule";

const ITEMS_PER_PAGE = 10;

type EventFilter = "all" | "upcoming" | "ongoing" | "past";

const FILTERS: { key: EventFilter; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "upcoming", label: "예정" },
  { key: "ongoing", label: "진행 중" },
  { key: "past", label: "종료" },
];

function matchesFilter(event: NormalizedEvent, today: Date, filter: EventFilter) {
  const { isOngoing, isPast } = eventStatus(event, today);
  switch (filter) {
    case "upcoming":
      return !isPast && !isOngoing;
    case "ongoing":
      return isOngoing;
    case "past":
      return isPast;
    default:
      return true;
  }
}

/** D-day 칩 색상: 진행 중/오늘 핑크, 7일 이내 솔리드 민트, 그 외 민트 틴트 */
function ddayChipClass(event: NormalizedEvent, today: Date) {
  const { status, isOngoing, isPast } = eventStatus(event, today);
  if (isPast) {
    return "border-[1.5px] border-dashed border-neutral-400 text-neutral-500 dark:border-neutral-500";
  }
  if (isOngoing || status === "D-DAY") {
    return "bg-[#FF7BAC] text-[#2b0a18]";
  }
  const diffDays = Math.ceil(
    (event.startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
  return diffDays <= 7
    ? "bg-[#39C5BB] text-[#04211e]"
    : "bg-[var(--mint-band)] text-[#0b6e66] dark:text-[#39C5BB]";
}

/** 가장 가까운 이벤트 하이라이트: 티켓 형태를 유지하며 살짝 크게 */
function EventHighlight({
  event,
  today,
  onOpen,
}: {
  event: NormalizedEvent;
  today: Date;
  onOpen: (event: NormalizedEvent) => void;
}) {
  const { status } = eventStatus(event, today);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${event.name} 상세 보기`}
      onClick={() => onOpen(event)}
      className="group grid w-full grid-cols-[6.5rem_minmax(0,1fr)] overflow-hidden rounded-2xl border-[1.5px] border-[#111] bg-white text-left text-[#111] shadow-[6px_6px_0_#39C5BB] transition duration-200 hover:-translate-y-0.5 hover:shadow-[8px_9px_0_#FF7BAC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-400 dark:border-[#f1f1f1] dark:bg-[#1c1c1c] dark:text-[#f1f1f1] dark:shadow-[6px_6px_0_#177e75] dark:hover:shadow-[8px_9px_0_#a83a63] min-[480px]:grid-cols-[8.5rem_minmax(0,1fr)]"
    >
      <span className="relative flex flex-col justify-center self-stretch border-r-2 border-dashed border-[#04211e]/40 bg-[#39C5BB] px-3 py-6 text-center text-[#04211e] dark:border-white/40 dark:bg-[#177e75] dark:text-[#eafffb] min-[480px]:px-4">
        <span
          aria-hidden
          className="absolute -right-2 -top-2 z-[2] h-3.5 w-3.5 rounded-full border-[1.5px] border-[#111] bg-white dark:border-[#f1f1f1] dark:bg-[#0f0f0f]"
        />
        <span
          aria-hidden
          className="absolute -bottom-2 -right-2 z-[2] h-3.5 w-3.5 rounded-full border-[1.5px] border-[#111] bg-white dark:border-[#f1f1f1] dark:bg-[#0f0f0f]"
        />
        <span className="block text-[11px] font-extrabold tracking-[.08em] tabular-nums opacity-70">
          {format(event.startDate, "yyyy.MM")}
        </span>
        <span className="mt-0.5 block text-3xl font-black leading-none tracking-tight tabular-nums">
          {format(event.startDate, "dd")}
        </span>
        <span className="mt-1.5 block text-xs font-semibold opacity-75">
          {eventWeekday(event.startDate)}
        </span>
      </span>
      <span className="flex min-w-0 items-center gap-3 px-4 py-5 min-[480px]:px-6">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-extrabold tracking-wide tabular-nums ${ddayChipClass(event, today)}`}
            >
              {status}
            </span>
            <span className="text-xs font-bold text-[var(--muted)]">
              가장 가까운 이벤트
            </span>
          </span>
          <span className="mt-2 block text-lg font-extrabold leading-snug tracking-tight [word-break:keep-all] min-[480px]:text-xl">
            {event.name}
          </span>
          <span className="mt-1 block text-[13px] tabular-nums text-neutral-500 dark:text-neutral-400">
            {eventDateDisplay(event)}
          </span>
          {event.comment && (
            <span className="mt-2 line-clamp-1 block text-sm text-[var(--muted)] [word-break:keep-all]">
              {event.comment}
            </span>
          )}
        </span>
        <ChevronRight
          className="h-5 w-5 shrink-0 text-[var(--muted)] transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden
        />
      </span>
    </button>
  );
}

/** 이벤트·생일 캘린더 구독(iCal) 링크 복사 버튼 */
function CalendarSubscribeButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = `${window.location.origin}/api/calendar.ics`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 권한이 없으면 webcal 링크로 바로 구독을 시도한다.
      window.location.href = url.replace(/^https?:/, "webcal:");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[var(--line)] px-3.5 text-[13px] font-bold text-[var(--ink)] transition-colors hover:border-miku-400 hover:bg-[var(--mint-band)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-400"
      aria-label="이벤트와 생일 캘린더 구독 링크 복사"
    >
      {copied ? (
        <Check className="h-4 w-4 text-miku-600 dark:text-miku-400" aria-hidden />
      ) : (
        <CalendarPlus className="h-4 w-4 text-miku-600 dark:text-miku-400" aria-hidden />
      )}
      {copied ? "링크 복사됨" : "캘린더 구독"}
    </button>
  );
}

interface EventPageClientProps {
  initialEvents: VocaEvent[];
}

export function EventPageClient({ initialEvents }: EventPageClientProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState<EventFilter>("all");
  const [selected, setSelected] = useState<NormalizedEvent | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  const today = getTodayInKST();

  const events = initialEvents.map(normalizeEvent);

  // 예정/진행 중은 가까운 순, 종료는 최근 종료 순으로 뒤에 둔다.
  const sortedEvents = [...events].sort((a, b) => {
    const aIsPast = eventStatus(a, today).isPast;
    const bIsPast = eventStatus(b, today).isPast;
    if (aIsPast && !bIsPast) return 1;
    if (!aIsPast && bIsPast) return -1;
    return aIsPast
      ? b.startDate.getTime() - a.startDate.getTime()
      : a.startDate.getTime() - b.startDate.getTime();
  });

  const nearestEvent = sortedEvents.find(
    (event) => !eventStatus(event, today).isPast,
  );

  const filteredEvents = sortedEvents.filter((event) =>
    matchesFilter(event, today, filter),
  );

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
    } else if (mainRef.current) {
      mainRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage]);

  const totalPages = Math.ceil(filteredEvents.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const displayedEvents = filteredEvents.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  // 페이지 안에서 시작일 기준 월별로 그룹핑한다.
  const monthGroups: { label: string; events: NormalizedEvent[] }[] = [];
  for (const event of displayedEvents) {
    const label = format(event.startDate, "yyyy년 M월");
    const last = monthGroups[monthGroups.length - 1];
    if (last && last.label === label) {
      last.events.push(event);
    } else {
      monthGroups.push({ label, events: [event] });
    }
  }

  const showHighlight =
    nearestEvent && filter !== "past" && currentPage === 1;

  return (
    <div ref={mainRef} className="scroll-mt-20">
      <PageHeader
        word="EVENT"
        title="보컬로이드 이벤트"
        description="보컬로이드 관련 전체 이벤트 목록입니다. 예정된 이벤트부터 순서대로 안내합니다."
        aside={<CalendarSubscribeButton />}
      />

      {showHighlight && (
        <div className="mb-10">
          <EventHighlight event={nearestEvent} today={today} onOpen={setSelected} />
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="이벤트 상태 필터">
        {FILTERS.map(({ key, label }) => {
          const count = sortedEvents.filter((event) =>
            matchesFilter(event, today, key),
          ).length;
          const isActive = filter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setFilter(key);
                setCurrentPage(1);
              }}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border-[1.5px] px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-400 ${
                isActive
                  ? "border-[#39C5BB] bg-[#39C5BB] text-[#04211e]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-miku-400 hover:bg-[var(--mint-band)]"
              }`}
            >
              {label}
              <span
                className={`text-xs tabular-nums ${isActive ? "opacity-70" : "text-[var(--muted)]"}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {displayedEvents.length === 0 ? (
        <p className="mt-8 rounded-2xl border-[1.5px] border-dashed border-neutral-300 px-4 py-16 text-center text-sm text-neutral-500 dark:border-[#3a3a3a] dark:text-neutral-400">
          {filter === "all"
            ? "등록된 이벤트가 없습니다."
            : "해당 상태의 이벤트가 없습니다."}
        </p>
      ) : (
        monthGroups.map((group) => (
          <section key={group.label} aria-label={group.label}>
            <h2 className="mt-10 flex items-baseline gap-2.5 text-lg font-extrabold tracking-tight text-[var(--ink)]">
              {group.label}
              <span className="text-sm font-bold tabular-nums text-[var(--muted)]">
                {group.events.length}개
              </span>
            </h2>
            <ul>
              {group.events.map((event) => (
                <EventTicket
                  key={event.id}
                  event={event}
                  today={today}
                  onOpen={setSelected}
                  pageVariant
                />
              ))}
            </ul>
          </section>
        ))
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      {selected && (
        <EventModal event={selected} today={today} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
