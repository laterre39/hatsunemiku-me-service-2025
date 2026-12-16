import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidateTag, revalidatePath } from "next/cache";
import { normalizeYouTubePlaylistId } from "@/lib/validation";

// 플레이리스트 수정
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { playlistId, platform, name, description, creator, isSlider } = body;

    // 기존 스포티파이 항목의 값 유지는 허용하되, 새로 스포티파이로 바꾸지는 못한다.
    if (platform !== "youtube") {
      const existing = await prisma.vocaPlaylist.findUnique({
        where: { id: Number(id) },
        select: { platform: true },
      });
      if (!existing || existing.platform !== platform) {
        return NextResponse.json({ message: "Only YouTube playlists are supported" }, { status: 400 });
      }
    }

    // 유튜브 항목은 URL/쿼리 꼬리가 붙은 ID를 정규화해 저장한다.
    // 기존 스포티파이 항목은 값을 그대로 유지한다.
    let normalizedId = playlistId;
    if (platform === "youtube") {
      const parsed = normalizeYouTubePlaylistId(playlistId);
      if (!parsed) {
        return NextResponse.json({ message: "Invalid YouTube playlist ID" }, { status: 400 });
      }
      normalizedId = parsed;
    }

    const updatedPlaylist = await prisma.vocaPlaylist.update({
      where: { id: Number(id) },
      data: {
        playlist_id: normalizedId,
        platform,
        name,
        description,
        creator,
        is_slider: isSlider,
      },
    });

    revalidateTag("voca-playlists");
    revalidateTag("playlist-tracks");
    revalidatePath("/playlists");

    return NextResponse.json(updatedPlaylist);
  } catch (error) {
    console.error("Error updating playlist:", error);
    return NextResponse.json({ message: "Error updating playlist" }, { status: 500 });
  }
}

// 단일 삭제
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const { id } = await params;

    await prisma.vocaPlaylist.delete({
      where: { id: Number(id) },
    });

    revalidateTag("voca-playlists");
    revalidateTag("playlist-tracks");
    revalidatePath("/playlists");

    return NextResponse.json({ message: "Playlist deleted successfully" });
  } catch (error) {
    console.error("Error deleting playlist:", error);
    return NextResponse.json({ message: "Error deleting playlist" }, { status: 500 });
  }
}
