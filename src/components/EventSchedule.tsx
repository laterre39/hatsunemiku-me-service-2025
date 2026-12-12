"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarX2, ExternalLink, X } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { getTodayInKST } from "@/lib/dateUtils";
import type { VocaEvent } from "@/types/event";
import { characterColor } from "./characterColors";

export interface NormalizedEvent {
  id: number;
  name: string;
  startDate: Date;
  endDate: Date;
  url: string;
  comment: string | null;
}

export function normalizeEvent(event: VocaEvent): NormalizedEvent {
  return {
    ...event,
    startDate: new Date(event.startDate),
    endDate: new Date(event.endDate),
  };
}

export function eventStatus(event: NormalizedEvent, today: Date) {
  const effectiveEnd = new Date(event.endDate);
  effectiveEnd.setHours(23, 59, 59, 999);
  const isOngoing = today >= event.startDate && today <= effectiveEnd;
  const isPast = effectiveEnd < today;
  const diffDays = Math.ceil(
    (event.startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
  const status = isOngoing
    ? '진행 중'
    : isPast
      ? '종료'
      : diffDays <= 0
        ? 'D-DAY'
        : `D-${diffDays}`;
  return { status, isOngoing, isPast };
}

export function eventDateDisplay(event: NormalizedEvent): string {
  const startLabel = format(event.startDate, 'yyyy.MM.dd');
  const endLabel = format(event.endDate, 'yyyy.MM.dd');
  return startLabel === endLabel ? startLabel : `${startLabel} ~ ${endLabel}`;
}

/**
 * 이벤트 티켓. 실제 필드(이름/날짜/URL/코멘트)만 사용한다.
 * 테두리는 전 방향 균일하게, 날짜는 고정 너비 열(모바일에서는 상단 스트립).
 */
export function EventTicket({
  event,
  index,
  today,
  onOpen,
}: {
  event: NormalizedEvent;
  index: number;
  today: Date;
  onOpen: (event: NormalizedEvent) => void;
}) {
  const { status, isOngoing, isPast } = eventStatus(event, today);
  const statusClass = isPast
    ? 'text-neutral-400 dark:text-neutral-500'
    : isOngoing || status === 'D-DAY'
      ? 'text-[#e14b7f] dark:text-[#FF7BAC]'
      : 'text-[#1f7a73] dark:text-[#39C5BB]';

  return (
    <li
      className={`flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-900 dark:border-[#2c2c2c] dark:bg-[#1c1c1c] dark:text-neutral-50 sm:flex-row ${
        isPast ? 'opacity-60' : ''
      }`}
    >
      {/* 날짜 열: 모바일 상단 스트립 / 데스크톱 고정 너비 열 */}
      <div className="flex shrink-0 flex-row flex-wrap items-center gap-x-3 gap-y-1 border-b border-dashed border-neutral-200 px-5 py-3.5 dark:border-[#2c2c2c] sm:w-48 sm:flex-col sm:flex-nowrap sm:items-start sm:justify-center sm:gap-1 sm:border-b-0 sm:border-r sm:py-4">
        <span
          aria-hidden
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: characterColor(index) }}
        />
        <span className="text-lg font-black tabular-nums leading-tight">
          {format(event.startDate, 'MM.dd')}
        </span>
        <span className="whitespace-nowrap text-[11px] font-semibold tabular-nums text-neutral-400 dark:text-neutral-500">
          {eventDateDisplay(event)}
        </span>
        <span className={`ml-auto text-sm font-black tracking-wide sm:ml-0 ${statusClass}`}>
          {status}
        </span>
      </div>

      {/* 본문 */}
      <div className="flex flex-1 flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-x-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold leading-snug sm:text-lg">
            <button
              type="button"
              onClick={() => onOpen(event)}
              className="break-words text-left transition-colors hover:text-[#1f7a73] dark:hover:text-[#39C5BB]"
            >
              {event.name}
            </button>
          </h3>
          {event.comment && (
            <p className="mt-0.5 line-clamp-2 break-words text-sm text-neutral-500 dark:text-neutral-400">
              {event.comment}
            </p>
          )}
        </div>
        {event.url && (
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-neutral-300 px-3.5 py-1.5 text-xs font-bold text-neutral-700 transition-colors hover:border-[#39C5BB] hover:text-[#1f7a73] dark:border-[#2c2c2c] dark:text-neutral-200 dark:hover:text-[#39C5BB] sm:self-center"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            공식 사이트
          </a>
        )}
      </div>
    </li>
  );
}

/** 이벤트 모달. 닫기는 X 하나만, 실제 필드만 표시한다. */
export function EventModal({
  event,
  today,
  onClose,
}: {
  event: NormalizedEvent;
  today: Date;
  onClose: () => void;
}) {
  const { status } = eventStatus(event, today);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={event.name}
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-neutral-200 bg-white text-neutral-900 dark:border-[#2c2c2c] dark:bg-[#1c1c1c] dark:text-neutral-50 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        <div className="flex flex-col overflow-y-auto sm:flex-row">
          {/* 날짜 열: 모바일 상단 스트립 / 데스크톱 고정 너비 열 */}
          <div className="flex shrink-0 flex-row flex-wrap items-center gap-x-3 gap-y-1 border-b border-dashed border-neutral-200 px-5 py-4 pr-14 dark:border-[#2c2c2c] sm:w-44 sm:flex-col sm:flex-nowrap sm:items-start sm:justify-center sm:gap-1 sm:border-b-0 sm:border-r sm:pr-5">
            <span className="text-2xl font-black tabular-nums leading-tight">
              {format(event.startDate, 'MM.dd')}
            </span>
            <span className="whitespace-nowrap text-[11px] font-semibold tabular-nums text-neutral-400 dark:text-neutral-500">
              {eventDateDisplay(event)}
            </span>
            <span className="ml-auto text-sm font-black tracking-wide text-[#1f7a73] dark:text-[#39C5BB] sm:ml-0">
              {status}
            </span>
          </div>

          <div className="min-w-0 flex-1 px-5 py-5">
            <h3 className="break-words pr-8 text-lg font-extrabold leading-snug sm:pr-10">
              {event.name}
            </h3>
            {event.comment && (
              <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                {event.comment}
              </p>
            )}
            {event.url && (
              <a
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#39C5BB] px-4 py-2 text-sm font-bold text-neutral-900 transition-opacity hover:opacity-85"
              >
                <ExternalLink className="h-4 w-4" aria-hidden />
                공식 사이트
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface EventScheduleProps {
  events: VocaEvent[];
}

/** 홈 이벤트 티켓 리스트 (전체 너비 섹션) */
export function EventSchedule({ events: initialEvents }: EventScheduleProps) {
  const today = getTodayInKST();
  const [selected, setSelected] = useState<NormalizedEvent | null>(null);

  const upcomingEvents = initialEvents
    .map(normalizeEvent)
    .filter((event) => !eventStatus(event, today).isPast)
    .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    .slice(0, 5);

  if (upcomingEvents.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 px-4 py-16 text-center dark:border-[#2c2c2c]">
        <CalendarX2 className="mx-auto mb-3 h-8 w-8 text-neutral-400" aria-hidden />
        <p className="font-bold text-neutral-900 dark:text-neutral-50">
          예정된 이벤트가 없습니다
        </p>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          새 이벤트가 등록되면 이곳에 안내됩니다.
        </p>
      </div>
    );
  }

  return (
    <div>
      <ul className="space-y-4">
        {upcomingEvents.map((event, index) => (
          <EventTicket
            key={event.id}
            event={event}
            index={index}
            today={today}
            onOpen={setSelected}
          />
        ))}
      </ul>

      <div className="mt-8 flex justify-end">
        <Link
          href="/event"
          className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:border-[#39C5BB] hover:text-[#1f7a73] dark:border-[#2c2c2c] dark:text-neutral-100 dark:hover:text-[#39C5BB]"
        >
          전체 이벤트 보기
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      {selected && (
        <EventModal event={selected} today={today} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
