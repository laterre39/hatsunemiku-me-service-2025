"use client";

import { useEffect, useRef, useState } from "react";
import Pagination from "@/components/Pagination";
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

interface EventPageClientProps {
  initialEvents: VocaEvent[];
}

export function EventPageClient({ initialEvents }: EventPageClientProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<NormalizedEvent | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  const today = getTodayInKST();
  const currentYear = new Date().getFullYear();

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
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-4xl">
          보컬로이드 이벤트
        </h1>
        <p className="mt-2 text-[15px] text-neutral-500 dark:text-neutral-400">
          {currentYear}년도에 주최되는 보컬로이드 관련 전체 이벤트 목록입니다.
        </p>
      </div>

      {displayedEvents.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 px-4 py-16 text-center text-sm text-neutral-500 dark:border-[#2c2c2c] dark:text-neutral-400">
          등록된 이벤트가 없습니다.
        </p>
      ) : (
        <ul className="space-y-4">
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
