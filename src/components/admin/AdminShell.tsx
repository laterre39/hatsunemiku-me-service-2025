"use client";

/**
 * 어드민 셸 — 목업 구조 이식:
 * 왼쪽 사이드바(그룹·개수 배지·유저 칩) + 상단바(사이트 보기·테마).
 * 모바일(820px 이하)에서는 사이드바가 상단 알약 메뉴로 접힌다.
 * preview 모드에서는 링크 대신 onNavigate 콜백으로 섹션을 전환한다.
 */

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cake,
  Calendar,
  Disc3,
  ExternalLink,
  LayoutGrid,
  ListMusic,
  Globe,
  Newspaper,
  PlayCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { LogoMark } from "@/components/LogoMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import LogoutButton from "@/components/LogoutButton";

export interface AdminNavItem {
  id: string;
  label: string;
  href: string;
  icon: typeof LayoutGrid;
  group: string;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { id: "dashboard", label: "대시보드", href: "/admin", icon: LayoutGrid, group: "메뉴" },
  { id: "albums", label: "앨범", href: "/admin/albums", icon: Disc3, group: "콘텐츠" },
  { id: "playlists", label: "플레이리스트", href: "/admin/playlists", icon: ListMusic, group: "콘텐츠" },
  { id: "events", label: "이벤트", href: "/admin/events", icon: Calendar, group: "콘텐츠" },
  { id: "news", label: "뉴스", href: "/admin/news", icon: Newspaper, group: "콘텐츠" },
  { id: "picks", label: "추천곡", href: "/admin/picks", icon: PlayCircle, group: "콘텐츠" },
  { id: "birthdays", label: "생일", href: "/admin/birthdays", icon: Cake, group: "콘텐츠" },
  { id: "communities", label: "커뮤니티", href: "/admin/communities", icon: Users, group: "링크" },
  { id: "sites", label: "사이트", href: "/admin/sites", icon: Globe, group: "링크" },
  { id: "users", label: "유저", href: "/admin/users", icon: ShieldCheck, group: "관리" },
];

export interface AdminShellUser {
  name: string;
  roleLabel: string;
  providerLabel?: string;
}

export function AdminShell({
  user,
  counts,
  children,
  previewSection,
  onPreviewNavigate,
  showLogout = true,
}: {
  user: AdminShellUser;
  counts?: Partial<Record<string, number>>;
  children: ReactNode;
  /** 미리보기 모드: 현재 섹션 id */
  previewSection?: string;
  onPreviewNavigate?: (id: string) => void;
  showLogout?: boolean;
}) {
  const pathname = usePathname();
  const isPreview = previewSection !== undefined;

  const isActive = (item: AdminNavItem) => {
    if (isPreview) return previewSection === item.id;
    if (item.href === "/admin") return pathname === "/admin";
    return pathname.startsWith(item.href);
  };

  let lastGroup = "";

  return (
    <div className="grid min-h-dvh bg-[var(--surface)] min-[821px]:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-1 border-b-[1.5px] border-[var(--line)] bg-[var(--card)] px-4 pb-3 pt-4 min-[821px]:sticky min-[821px]:top-0 min-[821px]:h-dvh min-[821px]:border-b-0 min-[821px]:border-r-[1.5px] min-[821px]:px-3.5 min-[821px]:py-5">
        <div className="flex items-center gap-2.5 px-2 pb-3 min-[821px]:pb-[18px]">
          <LogoMark className="h-9 w-9 flex-none" />
          <div>
            <b className="block text-base leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              Hatsunemiku.me
            </b>
            <span className="text-xs text-[var(--muted)]">관리자</span>
          </div>
        </div>

        <nav aria-label="어드민 메뉴" className="flex flex-wrap gap-1.5 min-[821px]:flex-col min-[821px]:flex-nowrap min-[821px]:gap-1">
          {ADMIN_NAV.map((item) => {
            const showGroup = item.group !== lastGroup;
            lastGroup = item.group;
            const active = isActive(item);
            const count = counts?.[item.id];
            const className = `flex min-h-10 items-center gap-2.5 rounded-full border-[1.5px] px-[13px] py-2 text-left text-[13.5px] transition-colors min-[821px]:w-full min-[821px]:rounded-[10px] min-[821px]:border-transparent min-[821px]:px-2.5 min-[821px]:text-[14.5px] ${
              active
                ? "border-miku-400 bg-[var(--mint-chip)] font-bold text-[var(--ink)] min-[821px]:border-transparent"
                : "border-[var(--line)] font-medium text-[var(--muted)] hover:bg-[var(--hover-surface)] hover:text-[var(--ink)] min-[821px]:border-transparent"
            }`;
            const inner = (
              <>
                <item.icon
                  className={`h-[18px] w-[18px] flex-none ${active ? "text-[var(--accent)]" : ""}`}
                  aria-hidden
                />
                {item.label}
                {count !== undefined && (
                  <span
                    className={`ml-auto hidden rounded-full px-2 py-px text-[11.5px] font-bold min-[821px]:inline ${
                      active
                        ? "bg-[var(--card)] text-[var(--accent)]"
                        : "bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </>
            );
            return (
              <span key={item.id} className="contents">
                {showGroup && (
                  <span className="hidden px-2.5 pb-1.5 pt-3 text-[11px] font-bold tracking-[0.08em] text-[var(--muted)] min-[821px]:block">
                    {item.group}
                  </span>
                )}
                {isPreview ? (
                  <button
                    type="button"
                    onClick={() => onPreviewNavigate?.(item.id)}
                    className={className}
                    aria-current={active ? "page" : undefined}
                  >
                    {inner}
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    className={className}
                    aria-current={active ? "page" : undefined}
                  >
                    {inner}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>

        <div className="mt-auto hidden border-t border-[var(--line)] pt-3.5 min-[821px]:block">
          <div className="flex items-center gap-2.5 px-2 py-1">
            <span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full bg-miku-400 text-sm font-extrabold text-miku-ink">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <b className="block truncate text-[13.5px] leading-[1.25] text-[var(--ink)]">
                {user.name}
              </b>
              <span className="text-xs text-[var(--muted)]">
                {user.roleLabel}
                {user.providerLabel ? ` · ${user.providerLabel}` : ""}
              </span>
            </div>
            {showLogout && (
              <LogoutButton
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-[var(--muted)] transition-colors hover:bg-red-500/10 hover:text-red-700 dark:hover:text-red-400"
                iconSize={14}
              >
                로그아웃
              </LogoutButton>
            )}
          </div>
        </div>
      </aside>

      <main className="mx-auto w-full min-w-0 max-w-[1180px] px-4 pb-14 pt-5 min-[821px]:px-8 min-[821px]:pb-16 min-[821px]:pt-[26px]">
        <div className="mb-[22px] flex items-center gap-3">
          {isPreview && (
            <span className="rounded-full bg-[var(--mint-chip)] px-[11px] py-[5px] text-xs font-bold text-[var(--accent)]">
              샘플 데이터 미리보기
            </span>
          )}
          <div className="flex-1" />
          <Link
            href="/"
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 text-[13.5px] font-semibold text-[var(--ink)] transition-colors hover:border-miku-400 sm:px-3.5"
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">사이트 보기</span>
          </Link>
          <span className="grid h-10 w-10 place-items-center rounded-[10px] border-[1.5px] border-[var(--line)] bg-[var(--card)]">
            <ThemeToggle />
          </span>
          {showLogout && (
            <span className="min-[821px]:hidden">
              <LogoutButton
                className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border-[1.5px] border-[var(--line)] bg-[var(--card)] px-3 text-[13.5px] font-semibold text-[var(--muted)]"
                iconSize={15}
              >
                로그아웃
              </LogoutButton>
            </span>
          )}
        </div>
        {children}
      </main>
    </div>
  );
}
