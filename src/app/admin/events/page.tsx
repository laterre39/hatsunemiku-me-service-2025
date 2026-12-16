import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import EventManagementClient from "@/components/EventManagementClient";
import { Calendar, ArrowLeft, LayoutDashboard, ChevronRight } from "lucide-react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import AccessDenied from "@/components/AccessDenied";

export default async function EventManagementPage() {
  const session = await getServerSession(authOptions);

  // ADMIN 또는 STAFF 권한 체크
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/events");
    }
    return <AccessDenied />;
  }

  const events = await prisma.vocaEvent.findMany({
    orderBy: { start_date: 'desc' },
  });

  // Date 객체를 string으로 변환하여 클라이언트 컴포넌트에 전달
  const serializedEvents = events.map(event => ({
    ...event,
    start_date: event.start_date.toISOString(),
    end_date: event.end_date.toISOString(),
  }));

  return (
    <div>
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-[var(--muted)] mb-1">
              <Link href="/admin" className="hover:text-[var(--ink)] transition-colors flex items-center gap-1">
                <LayoutDashboard size={14} />
                관리자 대시보드
              </Link>
              <ChevronRight size={14} />
              <span className="text-[#0b6e66] dark:text-[#39C5BB]">이벤트 관리</span>
            </div>
            <h1 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              <Calendar className="text-cyan-700 dark:text-cyan-400" />
              이벤트 관리
            </h1>
            <p className="mt-2 text-[var(--muted)]">공식/비공식 행사 일정 관리</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/admin" className="group inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[#39C5BB] hover:bg-[var(--mint-band)]">
              <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
              뒤로가기
            </Link>
            <LogoutButton className="group inline-flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-700 dark:text-red-400 transition-all hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-300" iconSize={16} />
          </div>
        </header>

        <EventManagementClient initialEvents={serializedEvents} />
      </div>
    </div>
  );
}
