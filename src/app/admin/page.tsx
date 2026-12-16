import type { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Disc3,
  Globe,
  Info,
  ListMusic,
  Newspaper,
  PlayCircle,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getTodayInKST } from "@/lib/dateUtils";
import { getAlbumDelegate } from "@/services/albumService";
import AccessDenied from "@/components/AccessDenied";
import { AdminBadge, AdminPageHead } from "@/components/admin/AdminUI";

const DAY_MS = 1000 * 60 * 60 * 24;

// Prisma 클라이언트 생성 전에도 타입 검사가 깨지지 않도록 행 타입을 명시한다
// (albumService의 delegate 캐스팅과 같은 이유).
interface EventRow {
  id: number;
  name: string;
  start_date: Date;
  end_date: Date;
}

interface BirthdayRow {
  id: number;
  name: string;
  date: Date;
  color: string;
}

interface NewsRow {
  id: number;
  category: string;
  date: Date;
  title_jp: string;
  title_kr: string;
}

/** 조회 실패 시 대시보드 전체가 깨지지 않도록 null로 떨어뜨린다. */
async function safe<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    console.error("대시보드 데이터 조회 실패:", error);
    return null;
  }
}

function formatDate(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(
    date.getUTCDate(),
  ).padStart(2, "0")}`;
}

function DashCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[14px] border-[1.5px] border-[var(--line)] bg-[var(--card)] p-5">
      <h2 className="flex items-center gap-2 text-base font-bold tracking-[-0.02em] text-[var(--ink)]">
        <span className="h-[7px] w-[7px] flex-none rounded-full bg-miku-400" aria-hidden />
        {title}
      </h2>
      <p className="mb-4 ml-[15px] mt-1 text-[13px] text-[var(--muted)]">{description}</p>
      {children}
    </section>
  );
}

function DashEmpty({ children }: { children: ReactNode }) {
  return <p className="py-3 text-sm text-[var(--muted)]">{children}</p>;
}

const rowClass =
  "flex items-center gap-3 border-b border-[var(--line)] py-[11px] last:border-b-0 last:pb-0.5 first:pt-0";

const NEWS_CATEGORY_LABEL: Record<string, string> = {
  hatsuneMiku: "하츠네 미쿠",
  vocaloid: "보컬로이드",
};

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin?callbackUrl=/admin");
  }

  // ADMIN 또는 STAFF 권한 체크
  if (!["ADMIN", "STAFF"].includes(session.user.role)) {
    return <AccessDenied />;
  }

  const today = getTodayInKST();

  const [
    albums,
    playlistCount,
    playlistSliderCount,
    upcomingEventCount,
    newsCount,
    pickCount,
    communityCount,
    siteCount,
    siteShownCount,
    userCount,
    adminCount,
    upcomingEvents,
    birthdays,
    recentNews,
  ] = await Promise.all([
    safe(async () => {
      const delegate = getAlbumDelegate();
      if (!delegate) return null;
      return delegate.findMany({ orderBy: [{ order: "asc" }, { id: "desc" }] });
    }),
    safe<number>(() => prisma.vocaPlaylist.count()),
    safe<number>(() => prisma.vocaPlaylist.count({ where: { is_slider: true } })),
    safe<number>(() => prisma.vocaEvent.count({ where: { end_date: { gte: today } } })),
    safe<number>(() => prisma.vocaNews.count()),
    safe<number>(() => prisma.vocaPick.count()),
    safe<number>(() => prisma.vocaCommunity.count()),
    safe<number>(() => prisma.vocaSite.count()),
    safe<number>(() => prisma.vocaSite.count({ where: { show: true } })),
    safe<number>(() => prisma.user.count()),
    safe<number>(() => prisma.user.count({ where: { role: "ADMIN" } })),
    safe<EventRow[]>(() =>
      prisma.vocaEvent.findMany({
        where: { end_date: { gte: today } },
        orderBy: { start_date: "asc" },
        take: 3,
      }),
    ),
    safe<BirthdayRow[]>(() => prisma.vocaBirthday.findMany()),
    safe<NewsRow[]>(() =>
      prisma.vocaNews.findMany({
        orderBy: { date: "desc" },
        take: 4,
        select: { id: true, category: true, date: true, title_jp: true, title_kr: true },
      }),
    ),
  ]);

  // 가까운 생일: 올해 생일이 지났으면 내년 기준으로 D-day 계산
  const upcomingBirthdays = (birthdays ?? [])
    .map((birthday) => {
      const month = birthday.date.getUTCMonth();
      const day = birthday.date.getUTCDate();
      let next = new Date(Date.UTC(today.getUTCFullYear(), month, day));
      if (next.getTime() < today.getTime()) {
        next = new Date(Date.UTC(today.getUTCFullYear() + 1, month, day));
      }
      return {
        ...birthday,
        next,
        dDay: Math.round((next.getTime() - today.getTime()) / DAY_MS),
        anniversary: next.getUTCFullYear() - birthday.date.getUTCFullYear(),
      };
    })
    .sort((a, b) => a.dDay - b.dDay);

  const nearestBirthday = upcomingBirthdays[0];
  const showBirthdayNotice = nearestBirthday !== undefined && nearestBirthday.dDay <= 30;

  const todayLabel = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());

  const stats: Array<{
    href: string | null;
    icon: typeof Disc3;
    label: string;
    value: number | null;
    unit: string;
    description: string;
  }> = [
    {
      href: "/admin/albums",
      icon: Disc3,
      label: "앨범",
      value: albums ? albums.length : null,
      unit: "장",
      description: albums
        ? `추천 노출 ${albums.filter((album) => album.is_featured).length}장`
        : "조회 실패",
    },
    {
      href: "/admin/playlists",
      icon: ListMusic,
      label: "플레이리스트",
      value: playlistCount,
      unit: "개",
      description:
        playlistSliderCount !== null ? `슬라이더 노출 ${playlistSliderCount}개` : "조회 실패",
    },
    {
      href: "/admin/events",
      icon: Calendar,
      label: "다가오는 이벤트",
      value: upcomingEventCount,
      unit: "개",
      description: "메인 최대 5개 표시",
    },
    {
      href: "/admin/news",
      icon: Newspaper,
      label: "뉴스",
      value: newsCount,
      unit: "건",
      description:
        recentNews && recentNews.length > 0
          ? `최근 ${formatDate(recentNews[0].date)}`
          : "수집된 소식",
    },
    {
      href: "/admin/picks",
      icon: PlayCircle,
      label: "추천곡",
      value: pickCount,
      unit: "곡",
      description: "슬라이드 노출 중",
    },
    {
      href: "/admin/communities",
      icon: Users,
      label: "커뮤니티",
      value: communityCount,
      unit: "곳",
      description: "링크 관리",
    },
    {
      href: "/admin/sites",
      icon: Globe,
      label: "사이트",
      value: siteCount,
      unit: "곳",
      description: siteShownCount !== null ? `푸터 표시 ${siteShownCount}곳` : "푸터 위젯",
    },
    {
      // 유저 관리는 ADMIN 전용이라 STAFF에게는 링크 없이 수치만 보여준다.
      href: session.user.role === "ADMIN" ? "/admin/users" : null,
      icon: ShieldCheck,
      label: "유저",
      value: userCount,
      unit: "명",
      description: adminCount !== null ? `관리자 ${adminCount}명` : "조회 실패",
    },
  ];

  const quickLinks = [
    { href: "/admin/albums", label: "앨범 등록" },
    { href: "/admin/events", label: "이벤트 등록" },
    { href: "/admin/picks", label: "추천곡 등록" },
    { href: "/admin/playlists", label: "플레이리스트 등록" },
  ];

  return (
    <div>
      <AdminPageHead
        title="대시보드"
        description={`${todayLabel} · 사이트 현황을 한눈에 확인하세요.`}
      />

      {showBirthdayNotice && (
        <div className="mb-3 flex gap-[11px] rounded-xl bg-[var(--mint-chip)] px-4 py-3.5 text-[13.5px] leading-[1.55] text-[var(--ink)]">
          <Info className="mt-px h-[18px] w-[18px] flex-none text-[var(--accent)]" aria-hidden />
          <div>
            {nearestBirthday.dDay === 0 ? (
              <>
                오늘은 <b>
                  {nearestBirthday.name} {nearestBirthday.anniversary}주년
                </b>
                입니다. 생일 팝업과 폭죽 효과가 오늘 자동으로 표시됩니다.
              </>
            ) : (
              <>
                <b>
                  {nearestBirthday.name} {nearestBirthday.anniversary}주년
                </b>
                이 {nearestBirthday.next.getUTCMonth() + 1}월 {nearestBirthday.next.getUTCDate()}일
                입니다. 생일 팝업과 폭죽 효과가 당일 자동으로 표시됩니다.
              </>
            )}
          </div>
        </div>
      )}

      <div className="mb-[26px] grid grid-cols-2 gap-[9px] sm:gap-3 min-[1021px]:grid-cols-4">
        {stats.map((stat) => {
          const inner = (
            <>
              <span className="flex items-center gap-[7px] text-[13px] font-bold text-[var(--muted)]">
                <stat.icon className="h-4 w-4 text-[var(--accent)]" aria-hidden />
                {stat.label}
              </span>
              <span className="mt-2 block text-[25px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)] sm:text-[30px]">
                {stat.value ?? "—"}
                <small className="ml-0.5 text-sm font-semibold text-[var(--muted)]">
                  {stat.unit}
                </small>
              </span>
              <span className="mt-[7px] block text-[12.5px] text-[var(--muted)]">
                {stat.description}
              </span>
            </>
          );
          const className =
            "rounded-[14px] border-[1.5px] border-[var(--line)] bg-[var(--card)] p-[15px] text-left transition-colors sm:p-[18px]";
          return stat.href ? (
            <Link
              key={stat.label}
              href={stat.href}
              className={`${className} hover:border-miku-400`}
            >
              {inner}
            </Link>
          ) : (
            <div key={stat.label} className={className}>
              {inner}
            </div>
          );
        })}
      </div>

      <div className="grid items-start gap-3 min-[1021px]:grid-cols-[1.55fr_1fr]">
        <div className="grid gap-3">
          <DashCard title="빠른 등록" description="자주 쓰는 등록 화면으로 바로 이동">
            <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-[9px] rounded-[11px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3.5 py-3 text-[13.5px] font-bold text-[var(--ink)] transition-colors hover:border-miku-400 hover:bg-[var(--hover-surface)]"
                >
                  <Plus className="h-[17px] w-[17px] flex-none text-[var(--accent)]" aria-hidden />
                  {link.label}
                </Link>
              ))}
            </div>
          </DashCard>

          <DashCard title="최근 뉴스" description="수집된 최신 소식">
            {recentNews && recentNews.length > 0 ? (
              recentNews.map((news) => (
                <div key={news.id} className={rowClass}>
                  <div className="min-w-0 flex-1">
                    <div className="break-words text-sm font-bold text-[var(--ink)]">
                      {news.title_kr || news.title_jp}
                    </div>
                    <div className="mt-px text-[12.5px] text-[var(--muted)]">
                      {formatDate(news.date)}
                    </div>
                  </div>
                  <AdminBadge tone="mint">
                    {NEWS_CATEGORY_LABEL[news.category] ?? news.category}
                  </AdminBadge>
                </div>
              ))
            ) : (
              <DashEmpty>
                {recentNews === null ? "뉴스를 불러오지 못했습니다." : "등록된 뉴스가 없습니다."}
              </DashEmpty>
            )}
          </DashCard>
        </div>

        <div className="grid gap-3">
          <DashCard title="다가오는 이벤트" description="시작일 순">
            {upcomingEvents && upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => {
                const dDay = Math.round((event.start_date.getTime() - today.getTime()) / DAY_MS);
                return (
                  <div key={event.id} className={rowClass}>
                    <div className="min-w-0 flex-1">
                      <div className="break-words text-sm font-bold text-[var(--ink)]">
                        {event.name}
                      </div>
                      <div className="mt-px text-[12.5px] text-[var(--muted)]">
                        {formatDate(event.start_date)}
                        {event.end_date.getTime() !== event.start_date.getTime() &&
                          ` – ${formatDate(event.end_date)}`}
                      </div>
                    </div>
                    <AdminBadge tone="pink">{dDay <= 0 ? "진행 중" : `D-${dDay}`}</AdminBadge>
                  </div>
                );
              })
            ) : (
              <DashEmpty>
                {upcomingEvents === null
                  ? "이벤트를 불러오지 못했습니다."
                  : "다가오는 이벤트가 없습니다."}
              </DashEmpty>
            )}
          </DashCard>

          <DashCard title="가까운 생일" description="푸터 생일 카드에 표시됩니다">
            {upcomingBirthdays.length > 0 ? (
              upcomingBirthdays.slice(0, 3).map((birthday) => (
                <div key={birthday.id} className={rowClass}>
                  <span
                    className="h-2.5 w-2.5 flex-none rounded-full"
                    style={{ background: birthday.color }}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="break-words text-sm font-bold text-[var(--ink)]">
                      {birthday.name}
                    </div>
                    <div className="mt-px text-[12.5px] text-[var(--muted)]">
                      {formatDate(birthday.next)} · {birthday.anniversary}주년
                    </div>
                  </div>
                  <AdminBadge>{birthday.dDay === 0 ? "오늘" : `D-${birthday.dDay}`}</AdminBadge>
                </div>
              ))
            ) : (
              <DashEmpty>
                {birthdays === null
                  ? "생일 정보를 불러오지 못했습니다."
                  : "등록된 생일이 없습니다."}
              </DashEmpty>
            )}
          </DashCard>
        </div>
      </div>
    </div>
  );
}
