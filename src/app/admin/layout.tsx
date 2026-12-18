import type { ReactNode } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

/**
 * 어드민 공통 레이아웃: 사이드바 셸 + 메뉴 개수 배지.
 * 권한 체크·리다이렉트는 각 페이지의 기존 로직을 그대로 유지하고,
 * 여기서는 세션이 어드민일 때만 셸을 씌운다.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return <>{children}</>;
  }

  const count = async (fn: () => Promise<number>) => {
    try {
      return await fn();
    } catch {
      return undefined;
    }
  };

  const [albums, playlists, events, news, picks, birthdays, promoPopups, communities, sites, users] =
    await Promise.all([
      count(() =>
        (
          prisma as unknown as {
            vocaAlbum: { count: () => Promise<number> };
          }
        ).vocaAlbum.count(),
      ),
      count(() => prisma.vocaPlaylist.count()),
      count(() => prisma.vocaEvent.count()),
      count(() => prisma.vocaNews.count()),
      count(() => prisma.vocaPick.count()),
      count(() => prisma.vocaBirthday.count()),
      count(() => prisma.vocaPromoPopup.count()),
      count(() => prisma.vocaCommunity.count()),
      count(() => prisma.vocaSite.count()),
      count(() => prisma.user.count()),
    ]);

  return (
    <AdminShell
      user={{
        name: session.user.name ?? "관리자",
        roleLabel: session.user.role === "ADMIN" ? "관리자" : "편집자",
      }}
      counts={{
        albums,
        playlists,
        events,
        news,
        picks,
        birthdays,
        promoPopups,
        communities,
        sites,
        users,
      }}
    >
      {children}
    </AdminShell>
  );
}
