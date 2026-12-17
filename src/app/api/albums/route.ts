import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidateTag, revalidatePath } from "next/cache";
import { getAlbumDelegate } from "@/services/albumService";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session && ["ADMIN", "STAFF"].includes(session.user.role);
}

function parseAlbumBody(body: Record<string, unknown>) {
  const vocadbId = Number(body.vocadbId);
  if (!Number.isInteger(vocadbId) || vocadbId <= 0) return null;
  const comment =
    typeof body.comment === "string" && body.comment.trim()
      ? body.comment.trim()
      : null;
  const order =
    body.order === undefined || body.order === null
      ? undefined
      : Number(body.order);
  if (order !== undefined && !Number.isInteger(order)) return null;
  return { vocadbId, comment, isFeatured: Boolean(body.isFeatured), order };
}

function revalidateAlbums() {
  revalidateTag("voca-albums");
  revalidatePath("/");
  revalidatePath("/albums");
}

// 목록 조회 (어드민)
export async function GET() {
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
    const albums = await delegate.findMany({
      orderBy: [{ order: "asc" }, { id: "desc" }],
    });
    return NextResponse.json(albums);
  } catch (error) {
    console.error("앨범 목록 조회 실패:", error);
    return NextResponse.json(
      { message: "Error fetching albums" },
      { status: 500 },
    );
  }
}

// 앨범 큐레이션 추가
export async function POST(request: NextRequest) {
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
    const parsed = parseAlbumBody(await request.json());
    if (!parsed) {
      return NextResponse.json(
        { message: "vocadbId는 양의 정수여야 합니다" },
        { status: 400 },
      );
    }
    let order = parsed.order;
    if (order === undefined) {
      const last = await delegate.findFirst({ orderBy: { order: "desc" } });
      order = (last?.order ?? 0) + 1;
    }
    const album = await delegate.create({
      data: {
        vocadb_id: parsed.vocadbId,
        comment: parsed.comment,
        is_featured: parsed.isFeatured,
        order,
      },
    });
    revalidateAlbums();
    return NextResponse.json(album);
  } catch (error) {
    console.error("앨범 추가 실패:", error);
    return NextResponse.json(
      { message: "Error creating album (이미 등록된 앨범일 수 있습니다)" },
      { status: 500 },
    );
  }
}

// 추천 앨범 순서 일괄 변경 (PATCH)
// 전체 앨범 목록은 등록순으로 표시하므로, 순서는 추천 노출 앨범끼리만 조정한다.
export async function PATCH(request: NextRequest) {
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
    const body = await request.json();
    const items = body?.items;
    if (
      !Array.isArray(items) ||
      items.some(
        (item) =>
          !item ||
          !Number.isInteger(item.id) ||
          item.id <= 0 ||
          !Number.isInteger(item.order) ||
          item.order < 0,
      )
    ) {
      return NextResponse.json({ message: "Invalid data" }, { status: 400 });
    }

    // 추천 노출 앨범 전체와 정확히 일치할 때만 저장한다.
    // 조정 중에 추천 노출이 바뀌면 부분 순서가 섞이는 것을 막는다.
    const rows = await delegate.findMany({
      orderBy: [{ order: "asc" }, { id: "desc" }],
    });
    const featuredIds = new Set(
      rows.filter((row) => row.is_featured).map((row) => row.id),
    );
    const itemIds = items.map((item: { id: number }) => item.id);
    if (
      itemIds.length !== featuredIds.size ||
      new Set(itemIds).size !== itemIds.length ||
      itemIds.some((id: number) => !featuredIds.has(id))
    ) {
      return NextResponse.json(
        {
          message:
            "추천 앨범 목록이 바뀌었습니다. 새로고침 후 다시 시도해 주세요.",
        },
        { status: 400 },
      );
    }

    for (const item of items as Array<{ id: number; order: number }>) {
      await delegate.update({
        where: { id: item.id },
        data: { order: item.order },
      });
    }

    revalidateAlbums();
    return NextResponse.json({ message: "Order updated successfully" });
  } catch (error) {
    console.error("앨범 순서 저장 실패:", error);
    return NextResponse.json(
      { message: "Error updating album order" },
      { status: 500 },
    );
  }
}
