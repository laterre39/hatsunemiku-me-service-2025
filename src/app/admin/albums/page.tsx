import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getAlbumDelegate, getVocaAlbums } from "@/services/albumService";
import AlbumManagementClient, {
  type AlbumRow,
} from "@/components/AlbumManagementClient";
import AccessDenied from "@/components/AccessDenied";

// 순서 조정 화면의 앨범명·커버를 VocaDB에서 가져오므로 서울 리전 고정 (앨범 페이지와 동일).
export const preferredRegion = "icn1";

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

  // 순서 조정 화면에 앨범명·커버를 보여주기 위해 메타데이터를 합친다.
  // VocaDB 조회에 실패한 앨범은 이름 없이 ID로 표시된다.
  if (albums.length > 0) {
    const metaById = new Map(
      (await getVocaAlbums()).map((album) => [album.id, album]),
    );
    albums = albums.map((album) => {
      const meta = metaById.get(album.id);
      return meta
        ? {
            ...album,
            name: meta.name,
            artistString: meta.artistString,
            coverUrl: meta.coverUrl,
          }
        : album;
    });
  }

  return <AlbumManagementClient initialAlbums={albums} />;
}
