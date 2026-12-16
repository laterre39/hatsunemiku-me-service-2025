import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import PlaylistManagementClient from "@/components/PlaylistManagementClient";
import AccessDenied from "@/components/AccessDenied";

export default async function PlaylistManagementPage() {
  const session = await getServerSession(authOptions);

  // ADMIN 또는 STAFF 권한 체크
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    if (!session) {
      redirect("/auth/signin?callbackUrl=/admin/playlists");
    }
    return <AccessDenied />;
  }

  const playlists = await prisma.vocaPlaylist.findMany({
    orderBy: [
      { order: 'asc' }, // 순서 기준 정렬
      { id: 'desc' }
    ],
  });

  return <PlaylistManagementClient initialPlaylists={playlists} />;
}
