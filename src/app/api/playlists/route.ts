import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidateTag, revalidatePath } from "next/cache";
import { isValidIds, normalizeYouTubePlaylistId } from "@/lib/validation";

// 목록 조회
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const playlists = await prisma.vocaPlaylist.findMany({
      orderBy: [
        { order: 'asc' },
        { id: 'desc' }
      ],
    });
    return NextResponse.json(playlists);
  } catch (error) {
    console.error("Error fetching playlists:", error);
    return NextResponse.json({ message: "Error fetching playlists" }, { status: 500 });
  }
}

// 플레이리스트 추가
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { playlistId, platform, name, description, creator, isSlider } = body;

    if (!playlistId || !platform || !name) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    // 스포티파이는 정책상 곡 조회가 막혀 신규 등록을 받지 않는다.
    if (platform !== "youtube") {
      return NextResponse.json({ message: "Only YouTube playlists are supported" }, { status: 400 });
    }

    const lastPlaylist = await prisma.vocaPlaylist.findFirst({
      orderBy: { order: 'desc' },
    });
    const nextOrder = (lastPlaylist?.order ?? 0) + 1;

    const normalizedId = normalizeYouTubePlaylistId(playlistId);
    if (!normalizedId) {
      return NextResponse.json({ message: "Invalid YouTube playlist ID" }, { status: 400 });
    }

    const newPlaylist = await prisma.vocaPlaylist.create({
      data: {
        playlist_id: normalizedId,
        platform,
        name,
        description,
        creator,
        is_slider: isSlider || false,
        order: nextOrder,
      },
    });

    revalidateTag("voca-playlists");
    revalidateTag("playlist-tracks");
    revalidatePath("/playlists");

    return NextResponse.json(newPlaylist);
  } catch (error) {
    console.error("Error creating playlist:", error);
    return NextResponse.json({ message: "Error creating playlist" }, { status: 500 });
  }
}

// 순서 일괄 변경 (PATCH)
export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { items } = body; // [{ id: 1, order: 0 }, { id: 2, order: 1 }, ...]

    if (!items || !Array.isArray(items)) {
      return NextResponse.json({ message: "Invalid data" }, { status: 400 });
    }

    // 트랜잭션으로 일괄 업데이트
    await prisma.$transaction(
      items.map((item: { id: number; order: number }) =>
        prisma.vocaPlaylist.update({
          where: { id: item.id },
          data: { order: item.order },
        })
      )
    );

    revalidateTag("voca-playlists");
    revalidateTag("playlist-tracks");
    revalidatePath("/playlists");

    return NextResponse.json({ message: "Order updated successfully" });
  } catch (error) {
    console.error("Error updating order:", error);
    return NextResponse.json({ message: "Error updating order" }, { status: 500 });
  }
}

// 다중 삭제
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { ids } = body;

    if (!isValidIds(ids, "int")) {
      return NextResponse.json({ message: "IDs array is required" }, { status: 400 });
    }

    await prisma.vocaPlaylist.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    revalidateTag("voca-playlists");
    revalidateTag("playlist-tracks");
    revalidatePath("/playlists");

    return NextResponse.json({ message: "Playlists deleted successfully" });
  } catch (error) {
    console.error("Error deleting playlists:", error);
    return NextResponse.json({ message: "Error deleting playlists" }, { status: 500 });
  }
}
