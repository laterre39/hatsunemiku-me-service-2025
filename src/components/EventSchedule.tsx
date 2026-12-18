"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarX2, ChevronRight, ExternalLink, X } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { getTodayInKST } from "@/lib/dateUtils";
import type { VocaEvent } from "@/types/event";
import { useModalFocusTrap } from "@/hooks/useModalFocusTrap";
import { AnimatePresence } from "motion/react";
import { AnimatedOverlay } from "./motion";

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

const WEEKDAYS = ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'];
export const eventWeekday = (d: Date) => WEEKDAYS[d.getDay()];
export function eventDays(e: NormalizedEvent) {
  return Math.round((new Date(e.endDate).setHours(0,0,0,0) - new Date(e.startDate).setHours(0,0,0,0)) / 86400000) + 1;
}
function barcode(e: NormalizedEvent) {
  const digits = format(e.startDate,'yyyyMMdd') + format(e.endDate,'yyyyMMdd');
  const stops: string[] = []; let x = 0;
  for (let i=0;i<digits.length*2;i++){const d=Number(digits[i%digits.length]);const bar=1+(d%3),gap=1+((d+i)%3);
    stops.push(`currentColor ${x}px ${x+bar}px`); x+=bar; stops.push(`transparent ${x}px ${x+gap}px`); x+=gap;}
  return { background:`linear-gradient(90deg,${stops.join(',')})`, width:x, code:`${digits.slice(0,8)} · ${digits.slice(8)}` };
}

/**
 * 이벤트 티켓. 실제 필드(이름/날짜/URL/코멘트)만 사용한다.
 * 테두리는 전 방향 균일하게, 날짜는 고정 너비 열(모바일에서는 상단 스트립).
 */
export function EventTicket({
  event, today, onOpen, pageVariant = false,
}: {
  event: NormalizedEvent;
  index?: number;
  today: Date;
  onOpen: (event: NormalizedEvent) => void;
  /** 이벤트 페이지 전용 D-day 칩 색상 (메인 위젯은 기본값 유지) */
  pageVariant?: boolean;
}) {
  const { status, isOngoing, isPast } = eventStatus(event, today);
  const diffDays = Math.ceil(
    (event.startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
  const stampClass = isPast
    ? 'border-dashed border-neutral-400 bg-transparent text-neutral-500 dark:border-neutral-500'
    : pageVariant
      ? isOngoing || status === 'D-DAY'
        ? 'border-[var(--ink-strong)] bg-miku-pink text-miku-pink-ink'
        : diffDays <= 7
          ? 'border-[var(--ink-strong)] bg-miku-400 text-miku-ink'
          : 'border-miku-400 bg-[var(--mint-band)] text-[var(--accent)]'
      : isOngoing || status === 'D-DAY'
        ? 'border-[var(--ink-strong)] bg-miku-400 text-miku-ink'
        : 'border-[var(--ink-strong)] bg-miku-pink text-miku-pink-ink';
  return (
    <li onClick={() => onOpen(event)}
      className={`relative mt-5 flex min-h-[7.75rem] cursor-pointer min-[480px]:min-h-[9rem]  overflow-hidden rounded-[14px] border-[1.5px] border-[var(--ink-strong)] bg-[var(--card)] text-[var(--ink-strong)] transition duration-200 ${isPast ? 'opacity-60' : 'shadow-[6px_6px_0_var(--shadow-accent)] hover:-translate-y-0.5 hover:shadow-[8px_9px_0_var(--shadow-pink)]'}`}>
      <p className={`relative flex w-[5.5rem] shrink-0 flex-col justify-center self-stretch border-r-2 border-dashed border-miku-ink/40 px-2 py-5 dark:border-white/40 min-[480px]:w-[8.5rem] min-[480px]:px-4 min-[480px]:py-6 ${isPast ? 'bg-[var(--ticket-past-head)] text-neutral-500 dark:text-neutral-400' : 'bg-[var(--mint-head)] text-[var(--mint-head-ink)]'}`}>
        <span aria-hidden className="absolute -right-2 -top-2 z-[2] h-3.5 w-3.5 rounded-full border-[1.5px] border-[var(--ink-strong)] bg-[var(--bg)]" />
        <span aria-hidden className="absolute -bottom-2 -right-2 z-[2] h-3.5 w-3.5 rounded-full border-[1.5px] border-[var(--ink-strong)] bg-[var(--bg)]" />
        <span className="block text-[11px] font-extrabold tracking-[.08em] tabular-nums opacity-70">{format(event.startDate,'yyyy')}</span>
        <span className="mt-0.5 block whitespace-nowrap text-xl font-black leading-[1.15] tracking-tight tabular-nums min-[480px]:text-[1.625rem]">{format(event.startDate,'MM.dd')}</span>
        <span className="mt-1 block text-xs font-semibold opacity-75">{eventWeekday(event.startDate)} 시작</span>
      </p>
      <div className="flex min-w-0 flex-1 flex-col justify-center px-3 py-5 min-[480px]:px-5 min-[480px]:py-6">
        <p className={`flex flex-wrap items-center gap-2 text-base font-bold min-[480px]:text-[17px] leading-snug [word-break:keep-all] ${isPast?'text-neutral-500':''}`}>
          {event.name}
          <span className={`inline-block -rotate-4 rounded-[3px] border-[1.5px] px-2 py-0.5 text-[11px] font-extrabold tracking-wide tabular-nums ${stampClass}`}>{status}</span>
        </p>
        <p className="mt-1.5 text-[13px] tabular-nums text-neutral-500 dark:text-neutral-400">{eventDateDisplay(event)}</p>
      </div>
      <button type="button" aria-haspopup="dialog" aria-label={`${event.name} 상세 보기`}
        onClick={(e)=>{e.stopPropagation();onOpen(event);}}
        className="mr-2.5 flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full border-[1.5px] border-[var(--ink-strong)] bg-[var(--card)] text-[13px] font-extrabold transition hover:bg-miku-400 hover:text-miku-ink dark:hover:text-miku-ink min-[480px]:mr-4 min-[480px]:w-auto min-[480px]:px-3.5">
        <span className="hidden min-[480px]:inline">상세 보기</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
      </button>
    </li>
  );
}

/** 이벤트 모달: 목업 종이 티켓. 닫기는 X 하나만, 실제 필드만 표시한다. */
export function EventModal({
  event, today, onClose,
}: {
  event: NormalizedEvent;
  today: Date;
  onClose: () => void;
}) {
  const { status, isOngoing, isPast } = eventStatus(event, today);
  const bc = barcode(event);
  const trapRef = useModalFocusTrap<HTMLDivElement>();
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = prevOverflow; };
  }, [onClose]);
  const stampClass = isPast
    ? '-rotate-8 border-neutral-400 text-neutral-500 outline outline-[1.5px] outline-offset-2 outline-neutral-400'
    : isOngoing || status==='D-DAY'
      ? '-rotate-6 border-miku-ink bg-miku-pink text-miku-pink-ink'
      : '-rotate-6 border-miku-ink bg-miku-pink text-miku-pink-ink';
  return (
    <AnimatedOverlay
      backdropRef={trapRef}
      onBackdropClick={onClose}
      backdropClassName="fixed inset-0 z-50 flex items-end justify-center bg-black/55 sm:items-center sm:p-4"
      panelRole="dialog"
      panelAriaLabel={event.name}
      panelClassName={`max-h-[92vh] w-full max-w-[47rem] overflow-y-auto text-[var(--ink-strong)] drop-shadow-[10px_12px_0_var(--shadow-accent)] ${isPast?'saturate-[.3]':''}`}
    >
        <div className="grid grid-cols-1 sm:grid-cols-[10.5rem_minmax(0,1fr)]">
          <div className={`relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-[0.1875rem] [grid-template-areas:'eyebrow_stamp'_'bigdate_period'_'year_period'] sm:flex sm:flex-col sm:justify-center sm:gap-1.5 overflow-hidden border-[1.5px] border-[var(--ink-strong)] px-5 py-5 sm:rounded-tl-[18px] sm:[mask-image:radial-gradient(circle_12px_at_100%_0,transparent_11px,#000_12px),radial-gradient(circle_12px_at_100%_100%,transparent_11px,#000_12px),radial-gradient(circle_12px_at_0_100%,transparent_11px,#000_12px)] sm:[mask-composite:intersect] sm:border-b-2 sm:border-r-2 sm:border-dashed sm:px-[1.125rem] sm:py-[1.625rem] ${isPast?'bg-[var(--ticket-past-head)] text-neutral-500 dark:text-neutral-400':'bg-[var(--mint-head)] text-[var(--mint-head-ink)]'}`}>
            <p className="text-[11px] font-black tracking-[.22em] opacity-70 [grid-area:eyebrow]">EVENT TICKET</p>
            <p className="whitespace-nowrap [grid-area:bigdate] text-[clamp(2rem,10vw,2.625rem)] sm:text-[clamp(2.25rem,8vw,3rem)] font-black leading-none tracking-tight tabular-nums">
              {format(event.startDate,'MM')}<span className="text-miku-pink">.</span>{format(event.startDate,'dd')}
            </p>
            <p className="whitespace-nowrap text-sm font-extrabold tabular-nums [grid-area:year] opacity-80">{format(event.startDate,'yyyy')} · {eventWeekday(event.startDate)}</p>
            <p className="flex flex-col items-end gap-[0.125rem] text-right text-[clamp(11.5px,3.4vw,12.5px)] leading-[1.55] tabular-nums opacity-80 [grid-area:period] sm:items-start sm:text-left sm:text-[13px]">
              <span className="block whitespace-nowrap">{format(event.startDate,'yyyy.MM.dd')}</span>
              <span className="block whitespace-nowrap">~ {format(event.endDate,'yyyy.MM.dd')} · {eventDays(event)}일간</span>
            </p>
            <p className={`justify-self-end self-start whitespace-nowrap rounded border-2 px-3 py-1.5 [grid-area:stamp] sm:mt-3 sm:justify-self-auto text-sm font-black tracking-wide tabular-nums ${stampClass}`}>{status}</p>
          </div>
          <div className={`relative min-w-0 border-[1.5px] border-t-0 border-[var(--ink-strong)] px-5 py-[1.375rem] sm:px-7 sm:py-7 sm:pb-6 sm:rounded-tr-[18px] sm:[mask-image:radial-gradient(circle_12px_at_0_0,transparent_11px,#000_12px),radial-gradient(circle_12px_at_0_100%,transparent_11px,#000_12px),radial-gradient(circle_12px_at_100%_100%,transparent_11px,#000_12px)] sm:[mask-composite:intersect] sm:border-l-0 sm:border-t-[1.5px] sm:border-b-2 sm:border-dashed ${isPast?'bg-[var(--ticket-past)]':'bg-[var(--ticket-paper)]'}`}
            style={{backgroundImage:'repeating-linear-gradient(0deg,transparent 0 27px,rgba(127,127,127,.07) 27px 28px)'}}>
            <div className="flex items-start gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-black tracking-[.22em] text-[var(--accent)]">VOCALOID.ME EVENT</p>
                <h3 className="mt-2 text-[1.375rem] font-black leading-snug tracking-tight [word-break:keep-all] sm:text-[1.625rem]">{event.name}</h3>
              </div>
              <button type="button" onClick={onClose} aria-label="이벤트 티켓 닫기"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[var(--ink-strong)] transition hover:bg-miku-400 hover:text-miku-ink">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {event.comment && <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.8] text-[var(--ink-body)] [word-break:keep-all]">{event.comment}</p>}
            <dl className="mt-[1.375rem]">
              <div className="flex items-baseline gap-4 border-t-[1.5px] border-dotted border-[var(--line-soft)] py-2.5">
                <dt className="w-14 shrink-0 text-xs font-black tracking-[0.1em] text-[var(--muted-strong)]">기간</dt>
                <dd className="text-[14.5px] font-extrabold tabular-nums [word-break:keep-all]">{eventDateDisplay(event)}</dd>
              </div>
              <div className="flex items-baseline gap-4 border-t-[1.5px] border-dotted border-[var(--line-soft)] py-2.5">
                <dt className="w-14 shrink-0 text-xs font-black tracking-[0.1em] text-[var(--muted-strong)]">상태</dt>
                <dd className="text-[14.5px] font-extrabold tabular-nums">{status}{!isPast && !isOngoing ? ` · ${format(event.startDate,'yyyy.MM.dd')} 시작` : ''}</dd>
              </div>
            </dl>
          </div>
        </div>
        <div className={`flex flex-wrap items-center gap-x-6 gap-y-4 border-[1.5px] border-t-0 border-[var(--ink-strong)] px-5 py-5 sm:px-7 sm:rounded-b-[18px] sm:[mask-image:radial-gradient(circle_12px_at_0_0,transparent_11px,#000_12px),radial-gradient(circle_12px_at_100%_0,transparent_11px,#000_12px)] sm:[mask-composite:intersect] ${isPast?'bg-[var(--ticket-past)]':'bg-[var(--ticket-foot)]'}`}>
          <div aria-hidden className="shrink-0">
            <div className="h-[42px]" style={{width:bc.width,background:bc.background}} />
            <p className="mt-1.5 whitespace-nowrap text-[11.5px] font-bold tracking-[.24em] tabular-nums text-[var(--muted-strong)]">{bc.code}</p>
          </div>
          {event.url && (
            <a href={event.url} target="_blank" rel="noopener noreferrer"
              className={`ml-auto inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-black transition sm:flex-none ${isPast?'border-[1.5px] border-[var(--ink-strong)] bg-transparent hover:bg-[var(--hover-surface)]':'bg-miku-400 text-miku-ink hover:bg-miku-hover'}`}>
              공식 사이트 보기<ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
        </div>
    </AnimatedOverlay>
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
      <div className="rounded-2xl border-[1.5px] border-dashed border-neutral-300 px-4 py-16 text-center dark:border-[var(--line)]">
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
      <ul>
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
          className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-800 transition-colors hover:border-miku-400 hover:text-miku-600 dark:border-[var(--line)] dark:text-neutral-100 dark:hover:text-miku-400"
        >
          전체 이벤트 보기
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <AnimatePresence>
        {selected && (
          <EventModal
            key="event-modal"
            event={selected}
            today={today}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
