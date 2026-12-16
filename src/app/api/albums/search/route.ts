import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * 어드민 앨범 검색 프록시.
 * /api/albums/names는 이름 문자열만 반환해 ID를 알 수 없으므로,
 * ID·커버까지 주는 /api/albums?query= 검색을 사용한다.
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "STAFF"].includes(session.user.role)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  const q = request.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json([]);

  try {
    const url =
      `https://vocadb.net/api/albums?query=${encodeURIComponent(q)}` +
      `&maxResults=15&fields=MainPicture&nameMatchMode=Auto&preferAccurateMatches=true&lang=Default`;
    const res = await fetch(url);
    if (!res.ok) {
      return NextResponse.json(
        { message: "VocaDB 검색 실패" },
        { status: 502 },
      );
    }
    const data = (await res.json()) as {
      items?: Array<{
        id: number;
        name: string;
        artistString?: string;
        discType?: string;
        releaseDate?: { year?: number; isEmpty?: boolean } | null;
        mainPicture?: { urlThumb?: string } | null;
      }>;
    };
    return NextResponse.json(
      (data.items ?? []).map((album) => ({
        vocadbId: album.id,
        name: album.name,
        artistString: album.artistString ?? "",
        discType: album.discType ?? "Album",
        releaseYear:
          album.releaseDate && !album.releaseDate.isEmpty
            ? (album.releaseDate.year ?? null)
            : null,
        coverUrl: album.mainPicture?.urlThumb ?? null,
      })),
    );
  } catch (error) {
    console.error("VocaDB 앨범 검색 실패:", error);
    return NextResponse.json({ message: "VocaDB 검색 실패" }, { status: 502 });
  }
}
