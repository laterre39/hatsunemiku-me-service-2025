import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getAlbumDelegate } from "@/services/albumService";
import AlbumManagementClient, {
  type AlbumRow,
} from "@/components/AlbumManagementClient";
import { Disc3, ArrowLeft, LayoutDashboard, ChevronRight } from "lucide-react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import AccessDenied from "@/components/AccessDenied";

export default async function AlbumManagementPage() {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/albums");
    }
    return <AccessDenied />;
  }

  // 마이그레이션 미적용 환경에서는 빈 목록으로 표시한다.
  let albums: AlbumRow[] = [];
  const delegate = getAlbumDelegate();
  if (delegate) {
    try {
      albums = await delegate.findMany({
        orderBy: [{ order: "asc" }, { id: "desc" }],
      });
    } catch (error) {
      console.error("앨범 목록 조회 실패:", error);
    }
  }

  return (
    <div>
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-sm text-[var(--muted)]">
              <Link
                href="/admin"
                className="flex items-center gap-1 transition-colors hover:text-[var(--ink)]"
              >
                <LayoutDashboard size={14} />
                관리자 대시보드
              </Link>
              <ChevronRight size={14} />
              <span className="text-[#0b6e66] dark:text-[#39C5BB]">앨범 관리</span>
            </div>
            <h1 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              <Disc3 className="text-teal-700 dark:text-teal-400" />
              앨범 관리
            </h1>
            <p className="mt-2 text-[var(--muted)]">
              VocaDB 앨범 큐레이션 (코멘트·추천 노출)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="group inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[#39C5BB] hover:bg-[var(--mint-band)]"
            >
              <ArrowLeft
                size={16}
                className="transition-transform group-hover:-translate-x-0.5"
              />
              뒤로가기
            </Link>
            <LogoutButton
              className="group inline-flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-700 dark:text-red-400 transition-all hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-300"
              iconSize={16}
            />
          </div>
        </header>

        <AlbumManagementClient initialAlbums={albums} />
      </div>
    </div>
  );
}
