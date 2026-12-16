"use client";

/**
 * ⚠️ 임시 어드민 미리보기 클라이언트 (브랜치 프리뷰 전용, 점검 후 폴더째 삭제)
 * 실제 관리 컴포넌트에 샘플 데이터를 넣고, /api/* 호출은 가로채서
 * 성공 응답으로 대체한다. 호출 내역은 상단 로그에 표시된다.
 */

import { useEffect, useState } from "react";
import AlbumManagementClient from "@/components/AlbumManagementClient";
import BirthdayManagementClient from "@/components/BirthdayManagementClient";
import CommunityManagementClient from "@/components/CommunityManagementClient";
import EventManagementClient from "@/components/EventManagementClient";
import NewsManagementClient from "@/components/NewsManagementClient";
import PickManagementClient from "@/components/PickManagementClient";
import PlaylistManagementClient from "@/components/PlaylistManagementClient";
import SiteManagementClient from "@/components/SiteManagementClient";
import UserManagementClient from "@/components/UserManagementClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminPageHead } from "@/components/admin/AdminUI";

const SECTIONS = [
  { id: "dashboard", label: "대시보드" },
  { id: "picks", label: "추천곡" },
  { id: "albums", label: "앨범" },
  { id: "playlists", label: "플레이리스트" },
  { id: "events", label: "이벤트" },
  { id: "news", label: "뉴스" },
  { id: "birthdays", label: "생일" },
  { id: "communities", label: "커뮤니티" },
  { id: "sites", label: "사이트" },
  { id: "users", label: "유저" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const SAMPLE_COUNTS: Record<string, number> = {
  albums: 2,
  playlists: 2,
  events: 1,
  news: 1,
  picks: 3,
  birthdays: 2,
  communities: 1,
  sites: 1,
  users: 2,
};

// 샘플은 모듈 상수로 고정한다. 인라인 배열이면 로그 setState 등 재렌더마다
// 새 참조가 돼 관리 컴포넌트의 initial 동기화 effect가 삭제 상태를 되돌린다.
const SAMPLE_PICKS = [
  { id: 1, video_id: "dQw4w9WgXcQ", comment: "샘플 추천곡 1" },
  { id: 2, video_id: "aqz-KE-bpKQ", comment: "샘플 추천곡 2" },
  { id: 3, video_id: "e-ORhEE9VVg", comment: null },
];
const SAMPLE_ALBUMS = [
  { id: 1, vocadb_id: 79, comment: "샘플 코멘트", is_featured: true, order: 1 },
  { id: 2, vocadb_id: 6213, comment: null, is_featured: false, order: 2 },
];
const SAMPLE_PLAYLISTS = [
  {
    id: 1,
    playlist_id: "PLsample1234567890",
    platform: "youtube",
    name: "샘플 플레이리스트",
    description: "설명",
    creator: "큐레이터",
    is_slider: true,
    order: 1,
  },
  {
    id: 2,
    playlist_id: "PLsample0987654321",
    platform: "spotify",
    name: "스포티파이 샘플",
    description: null,
    creator: null,
    is_slider: false,
    order: 2,
  },
];
const SAMPLE_EVENTS = [
  {
    id: 1,
    name: "샘플 이벤트",
    start_date: "2027-01-01",
    end_date: "2027-01-02",
    url: "https://example.com",
    comment: "코멘트",
  },
];
const SAMPLE_NEWS = [
  {
    id: 1,
    category: "sample",
    date: "2026-12-16",
    url: "https://example.com",
    title_jp: "サンプルニュース",
    title_kr: "샘플 뉴스",
  },
];
const SAMPLE_BIRTHDAYS = [
  { id: 1, name: "하츠네 미쿠", date: new Date("2007-08-31"), color: "#39C5BB" },
  { id: 2, name: "카가미네 린", date: new Date("2007-12-27"), color: "#F2C94C" },
];
const SAMPLE_COMMUNITIES = [
  { id: 1, name: "샘플 커뮤니티", description: "설명", url: "https://example.com", order: 1 },
];
const SAMPLE_SITES = [
  { id: 1, name: "샘플 사이트", url: "https://example.com", show: true, order: 1 },
];
const SAMPLE_USERS = [
  { id: "user1", name: "샘플 관리자", email: "admin@example.com", image: null, role: "ADMIN" },
  { id: "user2", name: "샘플 편집자", email: "staff@example.com", image: null, role: "STAFF" },
];
const SAMPLE_WHITELIST = [{ id: 1, email: "invite@example.com", memo: "초대 예정" }];

export default function AdminPreviewClient() {
  const [section, setSection] = useState<SectionId>("dashboard");
  const [log, setLog] = useState<string[]>([]);

  // 실제 API 호출 차단: /api/* 는 샘플 성공 응답으로 대체하고 로그에 남긴다.
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (input, init) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      if (url.includes("/api/")) {
        const method = init?.method ?? "GET";
        setLog((prev) =>
          [`${method} ${url} ${init?.body ? String(init.body) : ""}`.trim(), ...prev].slice(0, 5),
        );
        return new Response(JSON.stringify({ message: "preview mock ok", items: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return originalFetch(input, init);
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return (
    <AdminShell
      user={{ name: "샘플 관리자", roleLabel: "관리자", providerLabel: "Google" }}
      counts={SAMPLE_COUNTS}
      previewSection={section}
      onPreviewNavigate={(id) => setSection(id as SectionId)}
      showLogout={false}
    >
      <div className="mb-6 rounded-2xl border-[1.5px] border-dashed border-miku-400 bg-[var(--mint-band)] p-4">
        <p className="font-bold text-[var(--ink)]">임시 어드민 미리보기 (샘플 데이터)</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          실제 관리 컴포넌트를 그대로 렌더링합니다. API 호출은 가로채져 DB에 영향이 없습니다.
        </p>
        {log.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-bold text-[var(--muted)]">
              API 호출 로그 (최근 {log.length}건)
            </summary>
            <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto font-mono text-xs text-[var(--ink)]">
              {log.map((line, i) => (
                <li key={i} className="truncate">{line}</li>
              ))}
            </ul>
          </details>
        )}
      </div>

      {section === "dashboard" && (
        <div>
          <AdminPageHead
            title="대시보드"
            description="샘플 데이터 미리보기 · 카드를 누르면 해당 관리 화면으로 이동합니다."
          />
          <div className="grid grid-cols-2 gap-[9px] sm:gap-3 min-[1021px]:grid-cols-4">
            {SECTIONS.filter((s) => s.id !== "dashboard").map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSection(s.id)}
                className="rounded-[14px] border-[1.5px] border-[var(--line)] bg-[var(--card)] p-[15px] text-left transition-colors hover:border-miku-400 sm:p-[18px]"
              >
                <span className="text-[13px] font-bold text-[var(--muted)]">{s.label}</span>
                <span className="mt-2 block text-[25px] font-extrabold leading-none tracking-[-0.03em] text-[var(--ink)] sm:text-[30px]">
                  {SAMPLE_COUNTS[s.id] ?? 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      {section === "picks" && (
        <PickManagementClient
          initialPicks={SAMPLE_PICKS}
        />
      )}
      {section === "albums" && (
        <AlbumManagementClient
          initialAlbums={SAMPLE_ALBUMS}
        />
      )}
      {section === "playlists" && (
        <PlaylistManagementClient
          initialPlaylists={SAMPLE_PLAYLISTS}
        />
      )}
      {section === "events" && (
        <EventManagementClient
          initialEvents={SAMPLE_EVENTS}
        />
      )}
      {section === "news" && (
        <NewsManagementClient
          initialNews={SAMPLE_NEWS}
        />
      )}
      {section === "birthdays" && (
        <BirthdayManagementClient
          initialBirthdays={SAMPLE_BIRTHDAYS}
        />
      )}
      {section === "communities" && (
        <CommunityManagementClient
          initialCommunities={SAMPLE_COMMUNITIES}
        />
      )}
      {section === "sites" && (
        <SiteManagementClient
          initialSites={SAMPLE_SITES}
        />
      )}
      {section === "users" && (
        <UserManagementClient
          initialUsers={SAMPLE_USERS}
          initialWhitelist={SAMPLE_WHITELIST}
        />
      )}
    </AdminShell>
  );
}
