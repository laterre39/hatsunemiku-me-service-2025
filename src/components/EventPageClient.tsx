"use client";

import { useEffect, useRef, useState } from "react";
import Pagination from "@/components/Pagination";
import { CalendarPlus, Check } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getTodayInKST } from "@/lib/dateUtils";
import { VocaEvent } from "@/types/event";
import {
  EventModal,
  EventTicket,
  eventStatus,
  normalizeEvent,
  type NormalizedEvent,
} from "@/components/EventSchedule";

const ITEMS_PER_PAGE = 10;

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
  const [selected, setSelected] = useState<NormalizedEvent | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  const today = getTodayInKST();

  const events = initialEvents.map(normalizeEvent);

  const sortedEvents = [...events].sort((a, b) => {
    const aIsPast = eventStatus(a, today).isPast;
    const bIsPast = eventStatus(b, today).isPast;
    if (aIsPast && !bIsPast) return 1;
    if (!aIsPast && bIsPast) return -1;
    return a.startDate.getTime() - b.startDate.getTime();
  });

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
    } else if (mainRef.current) {
      mainRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage]);

  const totalPages = Math.ceil(sortedEvents.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const displayedEvents = sortedEvents.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <div ref={mainRef} className="scroll-mt-20">
      <PageHeader
        word="EVENT"
        title="보컬로이드 이벤트"
        description="보컬로이드 관련 전체 이벤트 목록입니다. 예정된 이벤트부터 순서대로 안내합니다."
        aside={<CalendarSubscribeButton />}
      />

      {displayedEvents.length === 0 ? (
        <p className="rounded-2xl border-[1.5px] border-dashed border-neutral-300 px-4 py-16 text-center text-sm text-neutral-500 dark:border-[#3a3a3a] dark:text-neutral-400">
          등록된 이벤트가 없습니다.
        </p>
      ) : (
        <ul>
          {displayedEvents.map((event, index) => (
            <EventTicket
              key={event.id}
              event={event}
              index={startIndex + index}
              today={today}
              onOpen={setSelected}
            />
          ))}
        </ul>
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
