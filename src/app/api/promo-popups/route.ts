import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidateTag, revalidatePath } from "next/cache";
import { isValidIds } from "@/lib/validation";
import { parsePromoPopupInput } from "@/lib/promoPopup";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session && ["ADMIN", "STAFF"].includes(session.user.role);
}

function revalidatePromoPopups() {
  revalidateTag("voca-promo-popups");
  revalidatePath("/", "layout");
}

// 목록 조회 (어드민)
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const popups = await prisma.vocaPromoPopup.findMany({
      orderBy: [{ priority: "desc" }, { id: "desc" }],
    });
    return NextResponse.json(popups);
  } catch (error) {
    console.error("Error fetching promo popups:", error);
    return NextResponse.json(
      { message: "Error fetching promo popups" },
      { status: 500 },
    );
  }
}

// 팝업 추가
export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = parsePromoPopupInput(body);
    if ("error" in parsed) {
      return NextResponse.json({ message: parsed.error }, { status: 400 });
    }

    const newPopup = await prisma.vocaPromoPopup.create({ data: parsed.data });
    revalidatePromoPopups();
    return NextResponse.json(newPopup);
  } catch (error) {
    console.error("Error creating promo popup:", error);
    return NextResponse.json(
      { message: "Error creating promo popup" },
      { status: 500 },
    );
  }
}

// 다중 삭제
export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { ids } = body;

    if (!isValidIds(ids, "int")) {
      return NextResponse.json({ message: "IDs array is required" }, { status: 400 });
    }

    await prisma.vocaPromoPopup.deleteMany({
      where: { id: { in: ids } },
    });

    revalidatePromoPopups();
    return NextResponse.json({ message: "Promo popups deleted successfully" });
  } catch (error) {
    console.error("Error deleting promo popups:", error);
    return NextResponse.json(
      { message: "Error deleting promo popups" },
      { status: 500 },
    );
  }
}
