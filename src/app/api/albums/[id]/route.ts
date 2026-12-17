import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidateTag, revalidatePath } from "next/cache";
import { getAlbumDelegate } from "@/services/albumService";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session && ["ADMIN", "STAFF"].includes(session.user.role);
}

function revalidateAlbums() {
  revalidateTag("voca-albums");
  revalidatePath("/");
  revalidatePath("/albums");
}

// 앨범 큐레이션 수정
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }
  const delegate = getAlbumDelegate();
  if (!delegate) {
    return NextResponse.json(
      { message: "앨범 테이블이 없습니다. 마이그레이션을 적용해 주세요." },
      { status: 500 },
    );
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const vocadbId = Number(body.vocadbId);
    if (!Number.isInteger(vocadbId) || vocadbId <= 0) {
      return NextResponse.json(
        { message: "vocadbId는 양의 정수여야 합니다" },
        { status: 400 },
      );
    }
    // order를 보내지 않으면 기존 순서를 유지한다. 0으로 덮으면
    // 순서가 중복돼 목록 정렬이 흔들린다.
    const order =
      body.order === undefined || body.order === null
        ? undefined
        : Number(body.order);
    if (order !== undefined && !Number.isInteger(order)) {
      return NextResponse.json(
        { message: "order는 정수여야 합니다" },
        { status: 400 },
      );
    }
    const album = await delegate.update({
      where: { id: Number(id) },
      data: {
        vocadb_id: vocadbId,
        comment:
          typeof body.comment === "string" && body.comment.trim()
            ? body.comment.trim()
            : null,
        is_featured: Boolean(body.isFeatured),
        ...(order !== undefined ? { order } : {}),
      },
    });
    revalidateAlbums();
    return NextResponse.json(album);
  } catch (error) {
    console.error("앨범 수정 실패:", error);
    return NextResponse.json(
      { message: "Error updating album" },
      { status: 500 },
    );
  }
}

// 앨범 큐레이션 삭제
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }
  const delegate = getAlbumDelegate();
  if (!delegate) {
    return NextResponse.json(
      { message: "앨범 테이블이 없습니다. 마이그레이션을 적용해 주세요." },
      { status: 500 },
    );
  }
  try {
    const { id } = await params;
    await delegate.delete({ where: { id: Number(id) } });
    revalidateAlbums();
    return NextResponse.json({ message: "Album deleted successfully" });
  } catch (error) {
    console.error("앨범 삭제 실패:", error);
    return NextResponse.json(
      { message: "Error deleting album" },
      { status: 500 },
    );
  }
}
