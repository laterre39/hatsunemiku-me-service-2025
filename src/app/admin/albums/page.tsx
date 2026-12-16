import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getAlbumDelegate } from "@/services/albumService";
import AlbumManagementClient, {
  type AlbumRow,
} from "@/components/AlbumManagementClient";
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

  return <AlbumManagementClient initialAlbums={albums} />;
}
