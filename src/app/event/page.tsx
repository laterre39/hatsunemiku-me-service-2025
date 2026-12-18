import { EventPageClient } from '@/components/EventPageClient';
import type { Metadata } from "next";
import { createPageMetadata } from '@/lib/seo';
import { getVocaEvents } from "@/services/eventService";

export const metadata: Metadata = createPageMetadata({
  path: '/event',
  title: '보컬로이드 이벤트 일정',
  description:
    '하츠네 미쿠와 보컬로이드 관련 이벤트 일정을 확인하고 캘린더로 구독하세요.',
  keywords: ['보컬로이드 이벤트', '하츠네 미쿠 이벤트', '보컬로이드 행사', '보컬로이드 생일'],
});

export default async function EventPage() {
  const events = await getVocaEvents();
  return <EventPageClient initialEvents={events} />;
}
